const assert = require('node:assert/strict');
const test = require('node:test');
const { Zammad } = require('../dist/nodes/Zammad/Zammad.node');
const { ZammadApi } = require('../dist/credentials/ZammadApi.credentials');
const { ZammadCustomExtendedApi } = require('../dist/credentials/ZammadCustomExtendedApi.credentials');
const { ZammadSoflaneApi } = require('../dist/credentials/ZammadSoflaneApi.credentials');

const node = new Zammad();
const baseUrl = 'https://example.test';
const apiToken = 'test-token';

function context(credentialTypes) {
    const requests = [];
    return {
        requests,
        getNode: () => ({
            name: 'Zammad',
            credentials: Object.fromEntries(credentialTypes.map((type) => [type, { id: type, name: type }])),
        }),
        getCredentials: async (type) => {
            assert.deepEqual(credentialTypes, [type]);
            return { baseUrl: baseUrl + '/', apiToken };
        },
        getInputData: () => [{ json: {} }],
        getNodeParameter: (name, _index, fallback) => ({ resource: 'ticket', operation: 'get', ticketId: 7 })[name] ?? fallback,
        helpers: {
            httpRequest: async (options) => {
                requests.push(options);
                if (options.url.endsWith('/groups')) return [{ name: 'Support', active: true }];
                if (options.url.endsWith('/object_manager_attributes')) {
                    return [{ name: 'example_field', display: 'Example field', active: true, editable: true, object: 'Ticket' }];
                }
                return { id: 7 };
            },
        },
    };
}

test('registers the renamed credential and retains the community token formats', () => {
    const original = new ZammadApi();
    const customExtended = new ZammadCustomExtendedApi();
    const soflane = new ZammadSoflaneApi();
    assert.deepEqual(node.description.credentials.map(({ name }) => name), [
        'zammadApi', 'zammadCustomExtendedApi', 'zammadSoflaneApi', 'zammadTokenAuthApi', 'zammadBasicAuthApi',
    ]);
    assert.equal(original.name, 'zammadApi');
    assert.equal(customExtended.name, 'zammadCustomExtendedApi');
    assert.equal(soflane.name, 'zammadSoflaneApi');
    for (const credential of [customExtended, soflane]) {
        assert.deepEqual(credential.properties, original.properties);
        assert.deepEqual(credential.authenticate, original.authenticate);
        assert.deepEqual(credential.test, original.test);
    }
});

for (const type of ['zammadApi', 'zammadCustomExtendedApi', 'zammadSoflaneApi']) {
    test('runs tickets and loads options with saved ' + type + ' credentials', async () => {
        const execution = context([type]);
        assert.deepEqual(await node.execute.call(execution), [[{ json: { id: 7 }, pairedItem: { item: 0 } }]]);
        const loadContext = { ...execution, getNodeParameter: (_name, fallback) => fallback };
        assert.deepEqual(await node.methods.loadOptions.getGroups.call(loadContext), [
            { name: 'Support', value: 'Support' },
        ]);
        assert.deepEqual(await node.methods.loadOptions.getTicketCustomFields.call(loadContext), [
            { name: 'Example field', value: 'example_field' },
        ]);
        assert.deepEqual(execution.requests.map(({ url }) => url), [
            baseUrl + '/api/v1/tickets/7',
            baseUrl + '/api/v1/groups',
            baseUrl + '/api/v1/object_manager_attributes',
        ]);
        for (const { headers } of execution.requests) {
            assert.equal(headers.Authorization, 'Token token=' + apiToken);
        }
    });
}

test('requires a single configured credential before making requests', async () => {
    for (const types of [[], ['zammadApi', 'zammadSoflaneApi']]) {
        const execution = context(types);
        await assert.rejects(node.execute.call(execution), /Select one Zammad API credential/);
        assert.equal(execution.requests.length, 0);
    }
});
