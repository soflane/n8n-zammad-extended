const assert = require('node:assert/strict');
const test = require('node:test');
const { Zammad } = require('../dist/nodes/Zammad/Zammad.node');
const { ZammadApi } = require('../dist/credentials/ZammadApi.credentials');
const { ZammadCustomExtendedApi } = require('../dist/credentials/ZammadCustomExtendedApi.credentials');

const zammad = new Zammad();
const baseUrl = 'https://example.test';
const apiToken = 'test-token';

function context(credentialTypes, typeVersion) {
    const requests = [];
    return {
        requests,
        getNode: () => ({
            name: 'Zammad',
            typeVersion,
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
    assert.deepEqual(zammad.getNodeType().description.credentials.map(({ name }) => name), [
        'zammadApi', 'zammadCustomExtendedApi', 'zammadTokenAuthApi', 'zammadBasicAuthApi',
    ]);
    assert.equal(original.name, 'zammadApi');
    assert.equal(customExtended.name, 'zammadCustomExtendedApi');
    assert.deepEqual(customExtended.properties, original.properties);
    assert.deepEqual(customExtended.authenticate, original.authenticate);
    assert.deepEqual(customExtended.test, original.test);
});

for (const [typeVersion, type] of [[1, 'zammadApi'], [1.1, 'zammadCustomExtendedApi']]) {
    test(`version ${typeVersion} uses saved ${type} credentials without an authentication parameter`, async () => {
        const node = zammad.getNodeType(typeVersion);
        const execution = context([type], typeVersion);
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
    const node = zammad.getNodeType(1.1);
    for (const types of [[], ['zammadApi', 'zammadCustomExtendedApi']]) {
        const execution = context(types, 1.1);
        await assert.rejects(node.execute.call(execution), /Select one Zammad API credential/);
        assert.equal(execution.requests.length, 0);
    }
});
