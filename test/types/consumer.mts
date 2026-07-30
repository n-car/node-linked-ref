import LinkedRef, {
  LinkedRef as NamedLinkedRef,
} from 'node-linked-ref';

const ref = new LinkedRef('user', 42);
const named = new NamedLinkedRef('user', '42');
const json: LinkedRef.LinkedRefJSON = ref.toJSON();
void named;
void json;
