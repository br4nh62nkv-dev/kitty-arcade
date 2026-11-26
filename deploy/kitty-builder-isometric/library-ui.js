/* Pictured extra copies; the existing primary save and recovery remain independent. */
(function () {
  'use strict';
  const L = BuilderGardens, M = IsoBuilder;
  class Album {
    constructor(options) {
      this.options = options;
      this.dialog = document.getElementById('gardenAlbum');
      this.cards = document.getElementById('gardenCards');
      this.notice = document.getElementById('albumNotice');
      this.pending = null;
      document.getElementById('gardens').onclick = () => this.open();
      document.getElementById('closeAlbum').onclick = () => this.dialog.close();
      document.getElementById('cancelKeep').onclick = () => this.cancel();
      document.getElementById('confirmKeep').onclick = () => this.commit();
      this.dialog.addEventListener('close', () => this.cancel());
      this.cards.addEventListener('click', e => {
        const button = e.target.closest('button[data-slot]');
        if (!button) return;
        const index = Number(button.dataset.slot), entry = this.data.value.slots[index];
        if (button.dataset.action === 'keep' || (button.dataset.action === 'picture' && !entry)) this.prepare(index);
        else {
          const raw = button.dataset.action === 'previous' ? entry?.previous : entry?.garden;
          const garden = L.layout(raw);
          if (garden && this.options.load(garden.objects, L.NAMES[index])) this.dialog.close();
        }
      });
    }
    sync(disabled) { document.getElementById('gardens').disabled = disabled; }
    read() {
      try { return L.read(localStorage.getItem(L.KEY)); }
      catch (e) { return { status: 'protected', value: L.fresh() }; }
    }
    open() {
      this.options.beforeOpen();
      this.cancel();
      this.dialog.showModal();
      this.render();
    }
    cancel() {
      this.pending = null;
      document.getElementById('keepQuestion').hidden = true;
    }
    message(text) { this.notice.textContent = text; }
    thumbnail(canvas, raw) {
      const parsed = L.layout(raw);
      if (!parsed) return;
      const renderer = new IsoArt.Renderer(canvas);
      renderer.resize();
      renderer.frameGarden(parsed.objects);
      renderer.draw(parsed.objects, null, { allFloors: true, level: 0, reduced: true, valid: true });
    }
    render(message = '') {
      this.data = this.read();
      const protectedData = !['empty', 'loaded'].includes(this.data.status);
      this.cards.replaceChildren();
      this.data.value.slots.forEach((entry, index) => {
        const article = document.createElement('article');
        article.className = 'garden-card garden-card-' + index;
        const heading = document.createElement('h3'); heading.textContent = L.NAMES[index];
        const picture = document.createElement('canvas'); picture.className = 'garden-picture';
        picture.setAttribute('aria-hidden', 'true');
        const pictureButton = document.createElement('button'); pictureButton.type = 'button';
        pictureButton.className = 'garden-picture-button'; pictureButton.disabled = protectedData;
        pictureButton.dataset.slot = index; pictureButton.dataset.action = 'picture';
        pictureButton.setAttribute('aria-label', (entry ? 'Open ' : 'Save current garden in ') + L.NAMES[index]);
        pictureButton.append(picture);
        const note = document.createElement('p');
        note.textContent = protectedData ? 'Kept safe' : entry ? 'A little world you made' : 'Ready for your ideas';
        const actions = document.createElement('div'); actions.className = 'garden-card-actions';
        const button = (label, action, disabled) => {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
          b.dataset.slot = index; b.dataset.action = action; b.disabled = disabled;
          b.setAttribute('aria-label', (action === 'keep' ? 'Save current garden in ' : action === 'previous' ? 'Open earlier copy of ' : 'Open ') + L.NAMES[index]);
          actions.append(b); return b;
        };
        button('Open garden', 'open', !entry).className = 'primary';
        button('Save here', 'keep', protectedData);
        if (entry?.previous) button('Open earlier copy', 'previous', false).className = 'earlier-copy';
        article.append(heading, pictureButton, note, actions); this.cards.append(article);
      });
      this.message(message || (protectedData ? 'Your saved garden album is kept safe. You can still build and use Save garden.' : 'Save here keeps an extra copy. Opening a copy is undoable.'));
      requestAnimationFrame(() => {
        if (!this.dialog.open) return;
        this.thumbnail(document.getElementById('workingPicture'), JSON.stringify(this.options.snapshot()));
        this.cards.querySelectorAll('canvas').forEach((canvas, i) => {
          const entry = this.data.value.slots[i];
          if (entry) this.thumbnail(canvas, entry.garden);
          else {
            const c = canvas.getContext('2d'); canvas.width = 300; canvas.height = 180;
            c.fillStyle = ['#f8edc9', '#f5e4eb', '#eae4f7'][i]; c.fillRect(0, 0, 300, 180);
            c.strokeStyle = '#a99baf'; c.lineWidth = 3; c.setLineDash([7, 7]);
            c.beginPath(); c.moveTo(150, 36); c.lineTo(236, 89); c.lineTo(150, 144); c.lineTo(64, 89); c.closePath(); c.stroke();
            c.setLineDash([]); c.beginPath(); c.moveTo(150, 72); c.lineTo(150, 108); c.moveTo(132, 90); c.lineTo(168, 90); c.stroke();
          }
        });
      });
    }
    prepare(index) {
      const entry = this.data.value.slots[index];
      this.pending = { index, expected: JSON.stringify(entry), garden: JSON.stringify(this.options.snapshot()) };
      if (!entry) { this.commit(); return; }
      document.getElementById('keepName').textContent = 'Save this garden in ' + L.NAMES[index] + '?';
      document.getElementById('keepQuestion').hidden = false;
      document.getElementById('confirmKeep').focus({ preventScroll: true });
      document.getElementById('keepQuestion').scrollIntoView({ block: 'nearest' });
    }
    commit() {
      if (!this.pending) return;
      const pending = this.pending; this.cancel();
      try {
        const raw = localStorage.getItem(L.KEY), result = L.keep(raw, pending.index, pending.expected, pending.garden);
        if (result.status === 'conflict') { this.render('That picture changed in another tab. Have a look, then choose Save here again.'); return; }
        if (!['saved', 'same'].includes(result.status)) { this.render('Your album stays protected. You can still build and use Save garden.'); return; }
        if (result.status === 'saved') localStorage.setItem(L.KEY, result.text);
        this.options.saved(L.NAMES[pending.index]);
        this.render('Saved in ' + L.NAMES[pending.index] + '. Your everyday saved garden is unchanged.');
      } catch (e) { this.message('This browser could not save the album. Your garden and earlier copies are still here.'); }
    }
  }
  window.BuilderGardenAlbum = Album;
})();
