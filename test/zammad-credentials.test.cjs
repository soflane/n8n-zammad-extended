const assert = require('node:assert/strict');
const test = require('node:test');
const { Zammad } = require('../dist/nodes/Zammad/Zammad.node');
const { ZammadApi } = require('../dist/credentials/ZammadApi.credentials');
const { ZammadCustomExtendedApi } = require('../dist/credentials/ZammadCustomExtendedApi.credentials');

test('exposes all four credentials on node version 1.2 and retains the original community format', () => {
    const node = new Zammad();
    const original = new ZammadApi();
    const customExtended = new ZammadCustomExtendedApi();
    assert.equal(node.description.version, 1.2);
    assert.deepEqual(node.description.credentials.map(({ name }) => name), [
        'zammadApi', 'zammadCustomExtendedApi', 'zammadTokenAuthApi', 'zammadBasicAuthApi',
    ]);
    assert.equal(original.name, 'zammadApi');
    assert.equal(customExtended.name, 'zammadCustomExtendedApi');
    assert.deepEqual(customExtended.properties, original.properties);
    assert.deepEqual(customExtended.authenticate, original.authenticate);
    assert.deepEqual(customExtended.test, original.test);
});
