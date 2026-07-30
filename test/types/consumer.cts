import LinkedRef = require('node-linked-ref');

const ref = new LinkedRef('user', 42);
const json: LinkedRef.LinkedRefJSON = ref.toJSON();
void json;
