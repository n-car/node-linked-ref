export interface LinkedRefResolver {
  fetchJson?: (key: string, context?: any, metadata?: object) => Promise<any>;
  fetchObject?: (key: string, context?: any, metadata?: object) => Promise<any>;
  fromJson?: (json: any, context?: any) => any;
}

export interface LinkedRefJSON {
  __linkedRef: true;
  type: string;
  key: string;
  uuid?: string;
  id?: string;
  metadata?: object;
}

export default class LinkedRef {
  readonly type: string;
  readonly key: string;
  readonly uuid: string;
  readonly metadata?: object;

  constructor(type: string, key: string | number | bigint, metadata?: object);

  toJSON(): LinkedRefJSON;
  resolveJson(context?: any): Promise<any>;
  resolve(context?: any): Promise<any>;

  static isLinkedRef(value: any): boolean;
  static from(value: any): LinkedRef;
  static registerResolver(type: string, handlers: LinkedRefResolver): void;
  static unregisterResolver(type: string): void;
  static listTypes(): string[];
}

export { LinkedRef };
