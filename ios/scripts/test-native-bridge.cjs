// Exercises the actual injected bridge (not a rewritten implementation) in Node.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const swift = fs.readFileSync(path.join(__dirname, '../KittyArcade/NativeWebScripts.swift'), 'utf8');
const js = swift.match(/static let bridge = """\n([\s\S]*?)\n\s*"""/)[1].replace(/\\\\/g, '\\');
const messages = [], listeners = new Map(), contexts = [];
class AudioContext {
  constructor() { this.state = 'running'; contexts.push(this); }
  suspend() { this.state = 'suspended'; return Promise.resolve(); }
  resume() { this.state = 'running'; return Promise.resolve(); }
}
const document = {
  readyState: 'loading', hidden: false,
  addEventListener(type, fn) {
    if (!listeners.has(type)) listeners.set(type, []);
    listeners.get(type).push(fn);
  },
  querySelectorAll() { return []; }
};
const context = {
  document, AudioContext, location: { pathname: '/color-kitty/index.html' },
  webkit: { messageHandlers: { kittyNative: { postMessage: value => messages.push(value) } } },
  localStorage: { getItem: () => null },
  addEventListener() {}, setTimeout() {}
};
context.window = context;
vm.createContext(context);
vm.runInContext(js, context);
function click(href, filename) {
  const anchor = {
    getAttribute: key => ({ href, download: filename })[key] ?? null,
    closest: selector => (
      selector === 'a[href]' || (selector === 'a[download]' && filename !== undefined)
        ? anchor : null
    )
  };
  let canceled = false;
  const event = { target: anchor, preventDefault: () => { canceled = true; }, stopPropagation() {} };
  for (const fn of listeners.get('click')) fn(event);
  return canceled;
}
const PREFIX = 'data:image/png;base64,';
for (const filename of [
  'my-color-kitty-mango.png', 'my-dress-up-kitty.png', 'kitty-bakery-cupcake.png',
  'my-kitty-bakery-gift.png', 'kitty-car-wash-car.png', 'my-kitty-car.png'
]) {
  assert.equal(click(PREFIX + 'YWJj', filename), true);
  const message = messages.at(-1);
  assert.equal(message.type, 'exportPNG');
  assert.equal(message.filename, filename);
  assert.equal(message.data, 'YWJj');
}
const before = messages.length;
assert.equal(click('https://example.invalid/image.png', 'picture.png'), false);
assert.equal(click('data:text/plain;base64,YWJj', 'picture.txt'), false);
assert.equal(click(PREFIX + 'YWJj'), false);
assert.equal(messages.length, before);
assert.equal(click('../parents/index.html'), true);
assert.equal(messages.at(-1).type, 'openParents');
const audio = new context.AudioContext();
context.__kittyArcadeSetAudioSuspended(true);
context.__kittyArcadeSetAudioSuspended(true);
assert.equal(audio.state, 'suspended');
context.__kittyArcadeSetAudioSuspended(false);
assert.equal(audio.state, 'running');
console.log('Native bridge: six PNG export paths, non-export links, Parents routing, repeated audio pause passed.');
