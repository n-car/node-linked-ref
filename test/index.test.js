"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const LinkedRef = require("..");

test("creates immutable reference and serializes legacy aliases", () => {
  const ref = new LinkedRef("order", "ORD-1", { status: "OPEN" });
  const json = ref.toJSON();

  assert.equal(json.__linkedRef, true);
  assert.equal(json.type, "order");
  assert.equal(json.key, "ORD-1");
  assert.equal(json.uuid, "ORD-1");
  assert.equal(json.id, "ORD-1");
  assert.equal(json.metadata.status, "OPEN");

  assert.ok(LinkedRef.isLinkedRef(json));
  const clone = LinkedRef.from(json);
  assert.equal(clone.key, "ORD-1");
});

test("registerResolver enables resolve/resolveJson workflows", async () => {
  LinkedRef.registerResolver("ticket", {
    async fetchJson(key, context, meta) {
      return { key, ctx: context, meta };
    },
    async fetchObject(key) {
      return { key, rich: true };
    },
  });

  const ref = new LinkedRef("ticket", 42, { prio: "high" });
  const json = await ref.resolveJson({ locale: "en" });
  assert.deepEqual(json, { key: "42", ctx: { locale: "en" }, meta: { prio: "high" } });

  const obj = await ref.resolve();
  assert.equal(obj.rich, true);

  LinkedRef.unregisterResolver("ticket");
});

test("resolve throws when resolver missing", async () => {
  const ref = new LinkedRef("unknown", "U-1");
  await assert.rejects(ref.resolve(), /No resolver registered/);
});
