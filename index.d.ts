declare class LinkedRef {
  readonly type: string;
  readonly key: string;
  readonly uuid: string;
  readonly metadata?: object;

  constructor(type: string, key: string | number | bigint, metadata?: object);

  toJSON(): LinkedRef.LinkedRefJSON;
  resolveJson(context?: unknown): Promise<unknown>;
  resolve(context?: unknown): Promise<unknown>;

  static isLinkedRef(value: unknown): boolean;
  static from(value: LinkedRef | LinkedRef.LinkedRefInput): LinkedRef;
  static registerResolver(
    type: string,
    handlers: LinkedRef.LinkedRefResolver
  ): void;
  static unregisterResolver(type: string): void;
  static listTypes(): string[];
}

declare namespace LinkedRef {
  export { LinkedRef };

  export interface LinkedRefResolver {
    fetchJson?: (
      key: string,
      context?: unknown,
      metadata?: object
    ) => Promise<unknown>;
    fetchObject?: (
      key: string,
      context?: unknown,
      metadata?: object
    ) => Promise<unknown>;
    fromJson?: (json: unknown, context?: unknown) => unknown;
  }

  export interface LinkedRefJSON {
    __linkedRef: true;
    type: string;
    key: string;
    uuid: string;
    id: string;
    metadata?: object;
  }

  export interface LinkedRefInput {
    __linkedRef?: true;
    type: string;
    key?: string | number | bigint;
    uuid?: string | number | bigint;
    id?: string | number | bigint;
    metadata?: object;
  }
}

export = LinkedRef;
