const assert = require('node:assert/strict');
const { test } = require('node:test');
const { NodeHelpers } = require('n8n-workflow');
const { Zammad } = require('./dist/nodes/Zammad/Zammad.node.js');

const zammad = new Zammad();
const node = zammad.getNodeType();
const baseUrl = 'https://zammad.example.test/helpdesk';
const basicAuth = { username: 'agent@example.test', password: 'example:password' };
const cases = [
    {
        type: 'zammadApi',
        parameters: {},
        credential: { apiToken: 'legacy-token' },
        authorization: 'Token token=legacy-token',
        skipSsl: false,
    },
    {
        type: 'zammadCustomExtendedApi',
        parameters: { authentication: 'zammadCustomExtendedApi' },
        credential: { apiToken: 'custom-extended-token' },
        authorization: 'Token token=custom-extended-token',
        skipSsl: false,
    },
    {
        type: 'zammadTokenAuthApi',
        parameters: { authentication: 'zammadTokenAuthApi' },
        credential: { accessToken: 'official-token', allowUnauthorizedCerts: true },
        authorization: 'Token token=official-token',
        skipSsl: true,
    },
    {
        type: 'zammadBasicAuthApi',
        parameters: { authentication: 'zammadBasicAuthApi' },
        credential: basicAuth,
        auth: basicAuth,
        skipSsl: false,
    },
];

for (const { type, parameters, credential, authorization, auth, skipSsl } of cases) {
    const selection = parameters.authentication ? 'explicit authentication' : 'saved credential';
    test(type + ' uses ' + selection + ' for execution and dynamic options', async () => {
        const workflowNode = {
            typeVersion: zammad.currentVersion,
            credentials: { [type]: { id: 'test-credential', name: 'Test credential' } },
        };
        const resolvedParameters = NodeHelpers.getNodeParameters(
            node.description.properties,
            parameters,
            true,
            false,
            workflowNode,
            node.description,
        );
        const visibleCredentials = node.description.credentials.filter((entry) =>
            NodeHelpers.displayParameter(resolvedParameters, entry, workflowNode, node.description),
        );
        assert.deepEqual(visibleCredentials.map(({ name }) => name), [type]);
        assert.equal(visibleCredentials[0].required, true);
        assert.deepEqual(visibleCredentials[0].displayOptions.show.authentication, [type]);

        const calls = [];
        const common = {
            getNode: () => workflowNode,
            getCredentials: async (name) => {
                assert.equal(name, type);
                return { ...credential, baseUrl: `${baseUrl}/` };
            },
            helpers: {
                httpRequest: async (options) => {
                    calls.push(options);
                    assert.equal(options.headers.Authorization, authorization);
                    assert.deepEqual(options.auth, auth);
                    assert.equal(options.skipSslCertificateValidation, skipSsl);
                    if (options.url.endsWith('/groups')) return [{ name: 'Support' }];
                    if (options.url.endsWith('/object_manager_attributes')) {
                        return [{ name: 'field', active: true, editable: true, object: 'Ticket' }];
                    }
                    return { id: 21 };
                },
            },
        };
        const loadContext = {
            ...common,
            getNodeParameter: (name, fallback) => parameters[name] ?? fallback,
        };
        const { getGroups, getTicketCustomFields } = node.methods.loadOptions;
        assert.deepEqual(await getGroups.call(loadContext), [{ name: 'Support', value: 'Support' }]);
        assert.deepEqual(await getTicketCustomFields.call(loadContext), [{ name: 'field', value: 'field' }]);

        const executeParams = {
            ...parameters,
            resource: 'customApiCall',
            operation: 'execute',
            httpMethod: 'POST',
            endpoint: '/api/v1/tickets',
            body: '{"title":"Example"}',
        };
        const output = await node.execute.call({
            ...common,
            getNodeParameter: (name, _index, fallback) => executeParams[name] ?? fallback,
            getInputData: () => [{ json: {} }],
        });
        assert.deepEqual(output, [[{ json: { id: 21 }, pairedItem: { item: 0 } }]]);
        assert.deepEqual(calls.map(({ method, url }) => [method, url]), [
            ['GET', `${baseUrl}/api/v1/groups`],
            ['GET', `${baseUrl}/api/v1/object_manager_attributes`],
            ['POST', `${baseUrl}/api/v1/tickets`],
        ]);
        assert.deepEqual(calls[1].qs, { object: 'Ticket' });
        assert.deepEqual(calls[2].body, { title: 'Example' });
    });
}

for (const { type, credential, authorization, auth, skipSsl } of cases.filter(({ type }) =>
    ['zammadTokenAuthApi', 'zammadBasicAuthApi'].includes(type),
)) {
    test(`${type} validates credentials against the current user endpoint`, async () => {
        const { testedBy } = node.description.credentials.find(({ name }) => name === type);
        const credentialTest = node.methods.credentialTest[testedBy];
        const savedCredential = { type, data: { ...credential, baseUrl: `${baseUrl}/` } };
        const calls = [];
        const result = await credentialTest.call({
            helpers: { request: async (options) => calls.push(options) },
        }, savedCredential);
        assert.equal(result.status, 'OK');
        assert.deepEqual(calls, [{
            method: 'GET',
            uri: `${baseUrl}/api/v1/users/me`,
            headers: authorization ? { Authorization: authorization } : undefined,
            auth: auth ? { user: auth.username, pass: auth.password } : undefined,
            json: true,
            rejectUnauthorized: !skipSsl,
        }]);

        const rejected = await credentialTest.call({
            helpers: { request: async () => { throw new Error('401 Unauthorized'); } },
        }, savedCredential);
        assert.deepEqual(rejected, { status: 'Error', message: '401 Unauthorized' });
    });
}
