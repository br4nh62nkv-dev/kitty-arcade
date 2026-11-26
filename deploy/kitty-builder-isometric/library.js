/* Independent garden album. Layout strings retain their exact original bytes. */
(function (root, factory) {
  const model = typeof module === 'object' && module.exports ? require('./model.js') : root.IsoBuilder;
  const api = factory(model);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BuilderGardens = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (M) {
  'use strict';
  const KEY = 'kittyarcade-kitty-builder-gardens-v1', LIMIT = 120000;
  const NAMES = ['Sunshine garden', 'Blossom garden', 'Starlight garden'];
  const fresh = () => ({ version: 1, slots: [null, null, null] });
  const copy = value => JSON.parse(JSON.stringify(value));
  function layout(raw) {
    const parsed = M.read(raw);
    return typeof raw === 'string' && parsed.status === 'loaded' ? parsed : null;
  }
  function read(raw) {
    const empty = fresh();
    if (raw === null) return { status: 'empty', value: empty };
    if (typeof raw !== 'string' || raw.length > LIMIT) return { status: 'protected', value: empty };
    try {
      const p = JSON.parse(raw);
      if (Number.isInteger(p?.version) && p.version > 1) return { status: 'future', value: empty };
      if (p?.version !== 1 || !Array.isArray(p.slots) || p.slots.length !== 3) throw Error();
      const slots = p.slots.map(entry => {
        if (entry === null) return null;
        if (!entry || typeof entry !== 'object' || !layout(entry.garden) ||
            !(entry.previous === null || layout(entry.previous))) throw Error();
        return { garden: entry.garden, previous: entry.previous };
      });
      return { status: 'loaded', value: { version: 1, slots } };
    } catch (e) { return { status: 'protected', value: empty }; }
  }
  function keep(raw, index, expected, garden) {
    const parsed = read(raw);
    if (!['empty', 'loaded'].includes(parsed.status)) return { status: 'protected' };
    if (!Number.isInteger(index) || index < 0 || index >= 3 || !layout(garden)) return { status: 'invalid' };
    const current = parsed.value.slots[index];
    if (JSON.stringify(current) !== expected) return { status: 'conflict' };
    if (current?.garden === garden) return { status: 'same', value: parsed.value };
    const value = copy(parsed.value);
    value.slots[index] = { garden, previous: current?.garden ?? null };
    const text = JSON.stringify(value);
    if (text.length > LIMIT) return { status: 'protected' };
    return { status: 'saved', value, text };
  }
  function starter(id) {
    if (id === 'playground') return M.playgroundExample();
    if (id === 'bridge') return M.legacyExample().map(p => ({ ...p, z: 0 }));
    if (id === 'flowers') return [
      { id: 'i1', type: 'flowers', x: 2, y: 5, rot: 0, z: 0 },
      { id: 'i2', type: 'flowers', x: 4, y: 5, rot: 0, z: 0 },
      { id: 'i3', type: 'flowers', x: 6, y: 4, rot: 0, z: 0 },
      { id: 'i4', type: 'tree', x: 7, y: 3, rot: 0, z: 0 },
      { id: 'i5', type: 'yarn', x: 3, y: 4, rot: 0, z: 0 },
      { id: 'i6', type: 'yarn', x: 6, y: 6, rot: 0, z: 0 }
    ];
    return null;
  }
  return { KEY, LIMIT, NAMES, fresh, read, layout, keep, starter };
});
