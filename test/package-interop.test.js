'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');

test('package entrypoint supports CommonJS and ESM named imports', async () => {
  const LinkedRef = require('node-linked-ref');
  const esm = await import('node-linked-ref');

  assert.equal(esm.default, LinkedRef);
  assert.equal(esm.LinkedRef, LinkedRef);
  assert.equal(esm.from, LinkedRef.from);
  assert.equal(esm.listTypes, LinkedRef.listTypes);
});
