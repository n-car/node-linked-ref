# node-linked-ref

Immutable reference wrapper for domain entities stored elsewhere (Mongo, SQL, ERP, external APIs).  
It keeps only a `type`, a `key` (plus optional metadata) and lets you plug custom resolvers that fetch the actual object or JSON snapshot on demand.

## Install

```bash
npm install node-linked-ref
```

## Why
- Store lightweight references inside documents without duplicating data.
- Maintain backwards compatibility with legacy payloads that used `id` or `uuid`.
- Resolve to rich domain objects only when/where you actually need them.

## Usage

```js
const LinkedRef = require('node-linked-ref');

LinkedRef.registerResolver('order', {
  async fetchJson(key) {
    return await orderRepo.getOrder(key);
  }
});

const ref = new LinkedRef('order', 'ORD-123', { status: 'READY' });
const json = await ref.resolveJson();
```

### API Highlights
- `new LinkedRef(type, key, metadata?)` — throws if type/key missing.
- `LinkedRef.from(value)` / `LinkedRef.isLinkedRef(value)` — handle legacy JSON payloads.
- `LinkedRef.registerResolver(type, { fetchJson, fetchObject, fromJson })`
- `ref.resolveJson(context)` / `ref.resolve(context)` — uses the registered resolver.
- `LinkedRef.listTypes()` & `LinkedRef.unregisterResolver(type)` for diagnostics/cleanup.

## License

MIT © Nicola Carpanese
