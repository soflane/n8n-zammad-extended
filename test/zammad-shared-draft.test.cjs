const assert = require('node:assert/strict');
const test = require('node:test');
const { NodeHelpers } = require('n8n-workflow');
const { Zammad } = require('../dist/nodes/Zammad/Zammad.node');

const node = new Zammad();
const article = {
    body: 'Draft message',
    subject: 'Draft subject',
    type: 'note',
    content_type: 'text/plain',
    internal: true,
};

const cases = [
    {
        mode: 'fields',
        inputs: { body: article.body, articleFields: { subject: article.subject } },
        visible: ['body', 'articleFields'],
    },
    {
        mode: 'json',
        inputs: { draftInputMode: 'json', newArticle: JSON.stringify(article) },
        visible: ['newArticle'],
    },
];

for (const { mode, inputs, visible } of cases) {
    test(`Save Shared Draft exposes and uses ${mode} input`, async () => {
        const { description } = node;
        const workflowNode = { name: 'Zammad Custom', typeVersion: description.version };
        const parameters = NodeHelpers.getNodeParameters(
            description.properties,
            { resource: 'sharedDraft', operation: 'save', ticketId: 7, formId: 'draft-form', ...inputs },
            true,
            false,
            workflowNode,
            description,
        );
        const inputNames = ['draftInputMode', 'body', 'articleFields', 'newArticle'];
        const visibleInputs = description.properties.filter((property) =>
            property.displayOptions?.show?.resource?.includes('sharedDraft') &&
            inputNames.includes(property.name) &&
            NodeHelpers.displayParameter(parameters, property, workflowNode, description),
        );
        assert.deepEqual(visibleInputs.map(({ name }) => name), ['draftInputMode', ...visible]);

        const requests = [];
        const draft = { shared_draft_id: 21 };
        const result = await node.execute.call({
            getNode: () => workflowNode,
            getCredentials: async () => ({ baseUrl: 'https://zammad.example', apiToken: 'test-token' }),
            getInputData: () => [{ json: {} }],
            getNodeParameter: (name, _index, fallback) => parameters[name] ?? fallback,
            helpers: {
                httpRequest: async (request) => {
                    requests.push(request);
                    return draft;
                },
            },
        });
        assert.deepEqual(result, [[{ json: draft, pairedItem: { item: 0 } }]]);
        assert.deepEqual(requests.map(({ method, url, body }) => ({ method, url, body })), [{
            method: 'PUT',
            url: 'https://zammad.example/api/v1/tickets/7/shared_draft',
            body: { form_id: 'draft-form', new_article: { ...article, ticket_id: 7 } },
        }]);
    });
}
