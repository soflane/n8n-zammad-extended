const assert = require('node:assert/strict');
const test = require('node:test');
const { Zammad } = require('../dist/nodes/Zammad/Zammad.node');
const { ZammadApi } = require('../dist/credentials/ZammadApi.credentials');
const packageMetadata = require('../package.json');

test('exposes the community and official credentials and registers only the community credential', () => {
    const node = new Zammad();
    const community = new ZammadApi();
    assert.equal(node.description.version, 1.2);
    const credentialTypes = ['zammadApi', 'zammadTokenAuthApi', 'zammadBasicAuthApi'];
    const authentication = node.description.properties.find(({ name }) => name === 'authentication');
    assert.deepEqual(node.description.credentials.map(({ name }) => name), credentialTypes);
    assert.deepEqual(authentication.options.map(({ value }) => value), credentialTypes);
    assert.equal(community.name, 'zammadApi');
    assert.deepEqual(packageMetadata.n8n.credentials, ['dist/credentials/ZammadApi.credentials.js']);
});
