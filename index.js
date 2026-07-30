"use strict";

/**
 * Lightweight reference to an entity stored elsewhere (Mongo, SQL, etc.).
 * Keeps only the type identifier and a generic primary key (uuid, id, etc.),
 * letting callers resolve the full document on demand via registered resolvers.
 */
class LinkedRef {

    static #resolvers = new Map();

    /**
     * @param {string} type - Logical entity type (e.g. 'campaign', 'order').
     * @param {string|number|bigint} key - UUID or primary key value.
     * @param {object} [metadata] - Optional shallow metadata (timestamps, hints).
     */
    constructor(type, key, metadata = undefined) {
        if (!type || typeof type !== 'string') {
            throw new TypeError('LinkedRef requires a non-empty string "type".');
        }
        const normalizedKey = LinkedRef.#normalizeId(key);
        if (!normalizedKey) {
            throw new TypeError('LinkedRef requires a non-empty string "key".');
        }
        this.type = type.trim();
        this.key = normalizedKey;
        this.uuid = normalizedKey; // Backwards compatibility for callers still reading `.uuid`
        this.metadata = (metadata && typeof metadata === 'object')
            ? Object.freeze({ ...metadata })
            : undefined;
        Object.freeze(this);
    }

    /**
     * Returns the serialized representation used inside Mongo documents.
     *
     * The legacy JSON payload exposed an `id` property; newer payloads exposed `uuid`.
     * We standardise on `key` while keeping both historical aliases so UI widgets or
     * stored documents that still expect `id`/`uuid` continue to work without changes.
     *
     * @returns {{ __linkedRef: true, type: string, key: string, uuid: string, id: string, metadata?: object }}
     */
    toJSON() {
        const payload = { __linkedRef: true, type: this.type, key: this.key };
        // Backwards compatibility: expose historical aliases.
        payload.uuid = this.key;
        payload.id = this.key;
        if (this.metadata) payload.metadata = this.metadata;
        return payload;
    }

    /**
     * Resolve the reference to its JSON payload using the registered resolver.
     * @param {any} [context] - Optional context forwarded to the resolver.
     * @returns {Promise<any>}
     */
    async resolveJson(context) {
        const resolver = LinkedRef.#resolvers.get(this.type);
        if (!resolver || typeof resolver.fetchJson !== 'function') {
            throw new Error(`No JSON resolver registered for LinkedRef type "${this.type}".`);
        }
        return resolver.fetchJson(this.uuid, context, this.metadata);
    }

    /**
     * Resolve the reference to a domain object instance.
     * @param {any} [context] - Optional context forwarded to the resolver.
     * @returns {Promise<any>}
     */
    async resolve(context) {
        const resolver = LinkedRef.#resolvers.get(this.type);
        if (!resolver) {
            throw new Error(`No resolver registered for LinkedRef type "${this.type}".`);
        }
        if (typeof resolver.fetchObject === 'function') {
            return resolver.fetchObject(this.uuid, context, this.metadata);
        }
        if (typeof resolver.fetchJson === 'function' && typeof resolver.fromJson === 'function') {
            const json = await resolver.fetchJson(this.uuid, context, this.metadata);
            return resolver.fromJson(json, context);
        }
        throw new Error(`Resolver for LinkedRef type "${this.type}" does not expose fetchObject/fromJson.`);
    }

    /**
     * Returns true if the provided value is already a LinkedRef or a plain JSON representation.
     * @param {any} value
     * @returns {boolean}
     */
    static isLinkedRef(value) {
        if (value instanceof LinkedRef) return true;
        if (!value || typeof value !== 'object') return false;
        if (value.__linkedRef !== true || typeof value.type !== 'string' || value.type.trim() === '') return false;
        const key = LinkedRef.#normalizeId(value.key);
        const uuid = LinkedRef.#normalizeId(value.uuid);
        const id = LinkedRef.#normalizeId(value.id);
        return Boolean(key || uuid || id);
    }

    /**
     * Create a LinkedRef from an existing instance or plain JSON object.
     * Accepts `key` as the canonical identifier plus the historical `uuid` and `id` aliases.
     * @param {LinkedRef|{ type: string, key?: string|number|bigint, uuid?: string|number|bigint, id?: string|number|bigint, metadata?: object }} value
     * @returns {LinkedRef}
     */
    static from(value) {
        if (value instanceof LinkedRef) return value;
        if (LinkedRef.isLinkedRef(value)) {
            const key = LinkedRef.#normalizeId(value.key);
            const uuid = LinkedRef.#normalizeId(value.uuid);
            const legacyId = LinkedRef.#normalizeId(value.id);
            const normalized = key || uuid || legacyId;
            return new LinkedRef(value.type, normalized, value.metadata);
        }
        throw new TypeError('Value cannot be converted to LinkedRef.');
    }

    /**
     * Normalize legacy identifiers to trimmed strings.
     * @param {string|number|bigint|undefined|null} value
     * @returns {string}
     */
    static #normalizeId(value) {
        if (value === null || value === undefined) return '';
        if (typeof value === 'string') return value.trim();
        if (typeof value === 'number' || typeof value === 'bigint') return String(value).trim();
        return '';
    }

    /**
     * Register resolver callbacks for a LinkedRef type.
     * @param {string} type
     * @param {{ fetchJson?: function(string, any, object):Promise<any>, fetchObject?: function(string, any, object):Promise<any>, fromJson?: function(any, any):any }} handlers
     */
    static registerResolver(type, handlers) {
        if (!type || typeof type !== 'string') {
            throw new TypeError('LinkedRef.registerResolver expects a non-empty string "type".');
        }
        if (!handlers || typeof handlers !== 'object') {
            throw new TypeError('LinkedRef.registerResolver expects an object with handler functions.');
        }
        LinkedRef.#resolvers.set(type.trim(), {
            fetchJson: handlers.fetchJson,
            fetchObject: handlers.fetchObject,
            fromJson: handlers.fromJson
        });
    }

    /**
     * Remove a resolver for the given type.
     * @param {string} type
     */
    static unregisterResolver(type) {
        if (!type || typeof type !== 'string') return;
        LinkedRef.#resolvers.delete(type.trim());
    }

    /**
     * List registered resolver types (useful for diagnostics).
     * @returns {string[]}
     */
    static listTypes() {
        return Array.from(LinkedRef.#resolvers.keys());
    }

}

module.exports = LinkedRef;
module.exports.LinkedRef = LinkedRef;
module.exports.isLinkedRef = LinkedRef.isLinkedRef;
module.exports.from = LinkedRef.from;
module.exports.registerResolver = LinkedRef.registerResolver;
module.exports.unregisterResolver = LinkedRef.unregisterResolver;
module.exports.listTypes = LinkedRef.listTypes;
