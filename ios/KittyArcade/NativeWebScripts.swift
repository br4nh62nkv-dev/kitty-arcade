import Foundation

enum NativeWebScripts {
    static let bridge = """
    (function () {
      if (window.__kittyArcadeNativeBridge) return;
      window.__kittyArcadeNativeBridge = true;

      function post(payload) {
        try {
          window.webkit.messageHandlers.kittyNative.postMessage(payload);
        } catch (e) {}
      }

      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      var trackedContexts = [];
      var suspendedByNative = [];
      if (AudioCtx && !AudioCtx.__kittyArcadeWrapped) {
        var Wrapped = function () {
          var ctx = new AudioCtx();
          trackedContexts.push(ctx);
          return ctx;
        };
        Wrapped.prototype = AudioCtx.prototype;
        Wrapped.__kittyArcadeWrapped = true;
        try {
          window.AudioContext = Wrapped;
          window.webkitAudioContext = Wrapped;
        } catch (e) {}
      }

      window.__kittyArcadeSetAudioSuspended = function (suspended) {
        try {
          if (suspended) {
            trackedContexts.forEach(function (ctx) {
              if (ctx && ctx.state === 'running') {
                if (suspendedByNative.indexOf(ctx) === -1) suspendedByNative.push(ctx);
                if (ctx.suspend) ctx.suspend();
              }
            });
            document.querySelectorAll('audio,video').forEach(function (media) {
              if (!media.paused) {
                media.dataset.kittyArcadeNativePaused = '1';
                media.pause();
              }
            });
          } else {
            suspendedByNative.forEach(function (ctx) {
              if (ctx && ctx.resume) ctx.resume().catch(function () {});
            });
            suspendedByNative = [];
            document.querySelectorAll('audio,video').forEach(function (media) {
              if (media.dataset.kittyArcadeNativePaused === '1') {
                delete media.dataset.kittyArcadeNativePaused;
                var playPromise = media.play();
                if (playPromise && playPromise.catch) playPromise.catch(function () {});
              }
            });
          }
        } catch (e) {}
      };

      // Existing creative games generate a PNG and click a temporary download
      // anchor. In WKWebView, route the generated image to the native Files
      // picker rather than navigating to a data URL or silently dropping it.
      document.addEventListener('click', function (event) {
        var link = event.target && event.target.closest && event.target.closest('a[download]');
        if (!link) return;
        var href = link.getAttribute('href') || '';
        var prefix = 'data:image/png;base64,';
        if (href.indexOf(prefix) !== 0) return;
        event.preventDefault();
        post({
          type: 'exportPNG',
          filename: link.getAttribute('download') || 'kitty-art.png',
          data: href.slice(prefix.length)
        });
      }, true);

      function readRecent() {
        try {
          var raw = JSON.parse(localStorage.getItem('kittyarcade-recent-games-v1') || 'null');
          if (raw && raw.version === 1 && Array.isArray(raw.ids)) return raw.ids.filter(function (id) { return typeof id === 'string'; });
        } catch (e) {}
        return [];
      }

      function readFavorites() {
        try {
          var raw = JSON.parse(localStorage.getItem('kittyarcade-favorites') || '[]');
          return Array.isArray(raw) ? raw.filter(function (id) { return typeof id === 'string'; }) : [];
        } catch (e) {
          return [];
        }
      }

      window.__kittyArcadeReportLibrary = function () {
        var games = [];
        try {
          var source = (window.KittyGames && KittyGames.all && KittyGames.all()) || window.KITTY_GAMES || [];
          games = source.map(function (game) {
            return { id: game.id, name: game.name, path: game.url || game.href || '' };
          });
        } catch (e) {}
        var muted = null;
        try { muted = localStorage.getItem('kittyArcadeMuted'); } catch (e) {}
        post({
          type: 'library',
          recent: readRecent(),
          favorites: readFavorites(),
          games: games,
          muted: muted,
          path: location.pathname || '/'
        });
      };

      function hapticFor(target) {
        if (!target || !target.closest) return;
        if (target.closest('.game a, .recent-pick, #choosePlay, a[data-game-id]')) {
          post({ type: 'haptic', kind: 'impact', style: 'light' });
          return;
        }
        if (target.closest('.heart')) {
          post({ type: 'haptic', kind: 'notification', style: 'success' });
          return;
        }
        if (target.closest('[data-sfx-toggle], [data-area], .chip, [data-filter], [data-topic]')) {
          post({ type: 'haptic', kind: 'selection' });
          return;
        }
        if (target.closest('button, .ka-btn, .ka-home, #pause, #help, #surprise, #chooseGame, #clearRecent, #backToTop')) {
          post({ type: 'haptic', kind: 'impact', style: 'light' });
        }
      }

      document.addEventListener('click', function (event) {
        hapticFor(event.target);
        window.setTimeout(window.__kittyArcadeReportLibrary, 50);
      }, true);

      document.addEventListener('click', function (event) {
        var link = event.target && event.target.closest && event.target.closest('a[href]');
        if (!link) return;
        var href = link.getAttribute('href') || '';
        if (/(^|\\/)parents\\/(index\\.html)?([?#]|$)/.test(href) || href === 'parents/' || href === '../parents/' || href === '../parents/index.html' || href === 'parents/index.html') {
          event.preventDefault();
          event.stopPropagation();
          post({ type: 'openParents' });
        }
      }, true);

      window.addEventListener('load', window.__kittyArcadeReportLibrary);
      window.addEventListener('pageshow', window.__kittyArcadeReportLibrary);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) window.__kittyArcadeReportLibrary();
      });
      if (document.readyState === 'complete' || document.readyState === 'interactive') {
        window.__kittyArcadeReportLibrary();
      } else {
        document.addEventListener('DOMContentLoaded', window.__kittyArcadeReportLibrary);
      }
    })();
    """
}
