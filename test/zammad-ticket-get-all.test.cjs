const assert = require('node:assert/strict');
const test = require('node:test');
const { Zammad } = require('../dist/nodes/Zammad/Zammad.node');

const zammad = new Zammad();
const ticketSearch = '/api/v1/tickets/search';

async function execute(parameters, respond, { typeVersion = 1.1, continueOnFail = false } = {}) {
    const requests = [];
    const node = zammad.getNodeType?.(typeVersion) ?? zammad;
    const [results] = await node.execute.call({
        getNode: () => ({ name: 'Zammad', typeVersion, credentials: { zammadApi: { id: 'test' } } }),
        getCredentials: async () => ({ baseUrl: 'https://zammad.example', apiToken: 'test-token' }),
        getInputData: () => parameters.map(() => ({ json: {} })),
        getNodeParameter: (name, index, fallback) => ({
            resource: 'ticket', operation: 'getAll', ...parameters[index],
        })[name] ?? fallback,
        continueOnFail: () => continueOnFail,
        helpers: {
            httpRequest: async (request) => {
                const path = new URL(request.url).pathname;
                requests.push({ ...request, path });
                return respond(request, path);
            },
        },
    });
    return { results, requests };
}

test('Get All sends all filters and priority sort to Zammad without a text query', async () => {
    const filters = {
        status: ['04 geschlossen (ohne Meldung)', 'open'],
        excludeStatus: ['04 GESCHLOSSEN'],
        priority: ['Normal', 'Hoch'],
        group: 'support',
        owner: 'agent@example.com',
        customer: 'account-7',
        organization: 'ACME',
        createdAfter: '2026-03-01T11:00:00+01:00',
        updatedAfter: '2026-03-02T00:00:00Z',
    };
    const options = new Map([
        ['/api/v1/ticket_states', [
            { id: 2, name: 'open' },
            { id: 4, name: '04 geschlossen' },
            { id: 9, name: '04 geschlossen (ohne Meldung)' },
        ]],
        ['/api/v1/ticket_priorities', [
            { id: 1, name: '1 low' }, { id: 2, name: '2 normal' }, { id: 13, name: '3 high' },
        ]],
        ['/api/v1/groups', [{ id: 7, name: 'Service::Support' }, { id: 8, name: 'Sales' }]],
    ]);
    const expectedConditions = [
        { name: 'ticket.state_id', operator: 'is', value: [2, 9] },
        { name: 'ticket.state_id', operator: 'is not', value: [4] },
        { name: 'ticket.priority_id', operator: 'is', value: [2, 13] },
        { name: 'ticket.group_id', operator: 'is', value: [7] },
        {
            operator: 'OR',
            conditions: [
                { name: 'owner.email', operator: 'contains', value: 'agent@example.com' },
                { name: 'owner.login', operator: 'contains', value: 'agent@example.com' },
            ],
        },
        {
            operator: 'OR',
            conditions: [
                { name: 'customer.email', operator: 'contains', value: 'account-7' },
                { name: 'customer.login', operator: 'contains', value: 'account-7' },
            ],
        },
        { name: 'organization.name', operator: 'contains', value: 'ACME' },
        { name: 'ticket.created_at', operator: 'after (absolute)', value: '2026-03-01T10:00:00.000Z' },
        { name: 'ticket.updated_at', operator: 'after (absolute)', value: '2026-03-02T00:00:00.000Z' },
    ];
    const ticket = { id: 412, state: '04 geschlossen (ohne Meldung)', group: 'Service::Support' };
    const input = { filters, sortBy: 'priority', sortOrder: 'asc', limit: 1 };
    const { results, requests } = await execute([input, input], ({ method, qs, body }, path) => {
        if (options.has(path)) {
            assert.equal(method, 'GET');
            return options.get(path);
        }

        assert.equal(path, ticketSearch);
        assert.equal(method, 'POST');
        assert.deepEqual(qs, {
            page: '1', per_page: '1', sort_by: 'priority_id,id', order_by: 'asc,asc', expand: 'true',
        });
        assert.deepEqual(body, { condition: { operator: 'AND', conditions: expectedConditions } });
        return [ticket];
    });

    assert.deepEqual(requests.map(({ path }) => path), [...options.keys(), ticketSearch, ticketSearch]);
    assert.deepEqual(results, [
        { json: ticket, pairedItem: { item: 0 } },
        { json: ticket, pairedItem: { item: 1 } },
    ]);
});

test('Get All keeps page sizes fixed and returns the first 225 sorted results', async () => {
    const rows = Array.from({ length: 270 }, (_, index) => ({ id: 800 - index }));
    const { results, requests } = await execute([{ limit: 225 }], ({ method, qs, body }, path) => {
        assert.equal(path, ticketSearch);
        assert.equal(method, 'POST');
        assert.equal(qs.sort_by, 'created_at,id');
        assert.equal(qs.order_by, 'desc,desc');
        assert.deepEqual(body, { condition: { operator: 'AND', conditions: [] } });
        const pageSize = Number(qs.per_page);
        const start = (Number(qs.page) - 1) * pageSize;
        return rows.slice(start, start + pageSize);
    }, { typeVersion: 1 });

    assert.deepEqual(requests.map(({ qs }) => [qs.page, qs.per_page]), [['1', '200'], ['2', '200']]);
    assert.deepEqual(results.map(({ json }) => json), rows.slice(0, 225));
});

test('Get All returns no tickets for an unknown included status', async () => {
    const { results, requests } = await execute([{ filters: { status: ['unknown'] } }], (_, path) => {
        assert.equal(path, '/api/v1/ticket_states');
        return [{ id: 2, name: 'open' }];
    });
    assert.equal(requests.length, 1);
    assert.deepEqual(results, []);
});

test('Get All reports a failed later page without emitting partial results', async () => {
    const { results } = await execute([{ limit: 225 }], ({ qs }) => {
        if (qs.page === '1') return Array.from({ length: 200 }, (_, id) => ({ id: id + 1 }));
        throw new Error('Zammad unavailable');
    }, { continueOnFail: true });

    assert.deepEqual(results, [{ json: { error: 'Zammad unavailable' }, pairedItem: { item: 0 } }]);
});

test('Ticket Search still sends its Elasticsearch query through GET', async () => {
    const { results } = await execute([{
        operation: 'search',
        query: 'state.name:open',
        searchOptions: { sort_by: 'updated_at', order_by: 'desc' },
    }], ({ method, qs, body }, path) => {
        assert.equal(path, ticketSearch);
        assert.equal(method, 'GET');
        assert.equal(body, undefined);
        assert.deepEqual(qs, {
            query: 'state.name:open', limit: '25', sort_by: 'updated_at', order_by: 'desc',
        });
        return [{ id: 4 }];
    });
    assert.deepEqual(results, [{ json: { id: 4 }, pairedItem: { item: 0 } }]);
});
