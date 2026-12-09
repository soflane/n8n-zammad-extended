import { INodeProperties } from 'n8n-workflow';

export const customApiCallOperations: INodeProperties[] = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['customApiCall'] } },
        options: [
            {
                name: 'Execute API Call',
                value: 'execute',
                action: 'Execute a custom Zammad API call',
            },
        ],
        default: 'execute',
    },
];

export const customApiCallFields: INodeProperties[] = [
    {
        displayName: 'HTTP Method',
        name: 'httpMethod',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['customApiCall'], operation: ['execute'] } },
        options: [
            { name: 'GET', value: 'GET' },
            { name: 'POST', value: 'POST' },
            { name: 'PUT', value: 'PUT' },
            { name: 'PATCH', value: 'PATCH' },
            { name: 'DELETE', value: 'DELETE' },
        ],
        default: 'GET',
    },
    {
        displayName: 'Endpoint',
        name: 'endpoint',
        type: 'options',
        required: true,
        displayOptions: { show: { resource: ['customApiCall'], operation: ['execute'] } },
        default: '/api/v1/tickets/search',
        description:
            'Zammad API endpoint. Use expression mode (fx) for dynamic IDs, e.g. <code>={{"/api/v1/tickets/" + $json.id}}</code>',
        options: [
            // ── Tickets ────────────────────────────────────────────────────────
            {
                name: '── Tickets ──────────────────────',
                value: '/api/v1/tickets',
                description: 'Separator',
            },
            {
                name: 'Tickets: Get All (Paginated)',
                value: '/api/v1/tickets',
                description: 'GET → List all tickets',
            },
            {
                name: 'Tickets: Search (Elasticsearch)',
                value: '/api/v1/tickets/search',
                description: 'GET → Query parameters: query, limit, sort_by, order_by',
            },
            {
                name: 'Ticket by ID /api/v1/tickets/{id}',
                value: '/api/v1/tickets/1',
                description: 'GET/PUT/DELETE → Use an expression to insert the ID into the endpoint',
            },
            {
                name: 'Ticket: Create',
                value: '/api/v1/tickets',
                description: 'POST → Create a ticket',
            },
            // ── Artikel ────────────────────────────────────────────────────────
            {
                name: '── Articles (Comments) ──────────',
                value: '/api/v1/ticket_articles',
                description: 'Separator',
            },
            {
                name: 'Articles: Get All',
                value: '/api/v1/ticket_articles',
                description: 'GET → List all ticket articles',
            },
            {
                name: 'Articles by Ticket /api/v1/ticket_articles/by_ticket/{id}',
                value: '/api/v1/ticket_articles/by_ticket/1',
                description: 'GET → List a ticket’s articles (use an expression for the ticket ID)',
            },
            {
                name: 'Article: Create',
                value: '/api/v1/ticket_articles',
                description: 'POST → Add a comment or note to a ticket',
            },
            // ── Benutzer ───────────────────────────────────────────────────────
            {
                name: '── Users ──────────────────────',
                value: '/api/v1/users',
                description: 'Separator',
            },
            {
                name: 'Users: Get All',
                value: '/api/v1/users',
                description: 'GET → List all users',
            },
            {
                name: 'Users: Search',
                value: '/api/v1/users/search',
                description: 'GET → Query parameters: query, limit',
            },
            {
                name: 'User by ID /api/v1/users/{id}',
                value: '/api/v1/users/1',
                description: 'GET/PUT/DELETE → Use an expression for the ID',
            },
            {
                name: 'Current User (me)',
                value: '/api/v1/users/me',
                description: 'GET → Get the authenticated user who owns the token',
            },
            // ── Organisationen ─────────────────────────────────────────────────
            {
                name: '── Organizations ────────────────',
                value: '/api/v1/organizations',
                description: 'Separator',
            },
            {
                name: 'Organizations: Get All',
                value: '/api/v1/organizations',
                description: 'GET → List all organizations',
            },
            {
                name: 'Organizations: Search',
                value: '/api/v1/organizations/search',
                description: 'GET → Query parameters: query, limit',
            },
            {
                name: 'Organization by ID /api/v1/organizations/{id}',
                value: '/api/v1/organizations/1',
                description: 'GET/PUT/DELETE → Use an expression for the ID',
            },
            // ── Gruppen & Rollen ───────────────────────────────────────────────
            {
                name: '── Groups & Roles ──────────────',
                value: '/api/v1/groups',
                description: 'Separator',
            },
            {
                name: 'Groups: Get All',
                value: '/api/v1/groups',
                description: 'GET → List all groups',
            },
            {
                name: 'Roles: Get All',
                value: '/api/v1/roles',
                description: 'GET → List all roles',
            },
            // ── Status & Prioritäten ───────────────────────────────────────────
            {
                name: '── Statuses & Priorities ──────────',
                value: '/api/v1/ticket_states',
                description: 'Separator',
            },
            {
                name: 'Ticket Statuses: Get All',
                value: '/api/v1/ticket_states',
                description: 'GET → For example, new, open, closed',
            },
            {
                name: 'Ticket Priorities: Get All',
                value: '/api/v1/ticket_priorities',
                description: 'GET → For example, 1 low, 2 normal, 3 high',
            },
            // ── Tags ───────────────────────────────────────────────────────────
            {
                name: '── Tags ──────────────────────────',
                value: '/api/v1/tag_list',
                description: 'Separator',
            },
            {
                name: 'Tags: List Available Tags',
                value: '/api/v1/tag_list',
                description: 'GET → List all configured tags',
            },
            {
                name: 'Tags for a Ticket',
                value: '/api/v1/tags',
                description: 'GET → Query parameters: object=Ticket, o_id={ticket_id}',
            },
            // ── Übersichten ────────────────────────────────────────────────────
            {
                name: '── Other ─────────────────────',
                value: '/api/v1/overviews',
                description: 'Separator',
            },
            {
                name: 'Overviews',
                value: '/api/v1/overviews',
                description: 'GET → List configured ticket overviews',
            },
            // ── Custom Fields (Admin) ──────────────────────────────────────────
            {
                name: 'Custom Fields: Ticket Attributes (Admin)',
                value: '/api/v1/object_manager_attributes',
                description: 'GET → Use object=Ticket to list all custom field names (admin token required)',
            },
            {
                name: 'Custom Fields: All Objects (Admin)',
                value: '/api/v1/object_manager_attributes',
                description: 'GET → List all Object Manager attributes (admin only)',
            },
            {
                name: 'Calendars: Get All',
                value: '/api/v1/calendars',
                description: 'GET → List SLA calendars',
            },
            {
                name: 'SLAs: Get All',
                value: '/api/v1/slas',
                description: 'GET → List SLA definitions',
            },
            {
                name: 'Macros: Get All',
                value: '/api/v1/macros',
                description: 'GET → List macro definitions',
            },
            {
                name: 'Email Addresses (Channels)',
                value: '/api/v1/channels',
                description: 'GET → List configured email channels (admin only)',
            },
            {
                name: 'System Information',
                value: '/api/v1/getting_started',
                description: 'GET → Get information about the Zammad instance',
            },
            {
                name: 'Elasticsearch: Check Status',
                value: '/api/v1/tickets/search',
                description: 'GET → Run with query=* and limit=1. A result means Elasticsearch is enabled and an error means it is disabled.',
            },
        ],
    },
    // ── Dedizierte Felder: Ticket-Suche (Elasticsearch) ─────────────────────────
    {
        displayName: 'Search Query',
        name: 'esQuery',
        type: 'string',
        required: true,
        displayOptions: {
            show: { resource: ['customApiCall'], operation: ['execute'], endpoint: ['/api/v1/tickets/search'] },
        },
        default: '*',
        placeholder: 'e.g. *, state.name:open, or tickettype:"Kunde"',
        description: 'Elasticsearch query. <code>*</code> = all tickets · <code>state.name:open</code> = open tickets · <code>title:"Login"</code> = search by title · <code>tickettype:"Kunde"</code> = custom field · <code>customer.email:"user@example.com"</code> = search by customer',
    },
    {
        displayName: 'Limit',
        name: 'esLimit',
        type: 'number',
        displayOptions: {
            show: { resource: ['customApiCall'], operation: ['execute'], endpoint: ['/api/v1/tickets/search'] },
        },
        typeOptions: { minValue: 1, maxValue: 500 },
        default: 25,
    },
    {
        displayName: 'Sort By',
        name: 'esSortBy',
        type: 'options',
        displayOptions: {
            show: { resource: ['customApiCall'], operation: ['execute'], endpoint: ['/api/v1/tickets/search'] },
        },
        options: [
            { name: 'Created At', value: 'created_at' },
            { name: 'Updated At', value: 'updated_at' },
            { name: 'Ticket Number', value: 'number' },
            { name: 'Title', value: 'title' },
            { name: 'Status', value: 'state' },
            { name: 'Priority', value: 'priority' },
        ],
        default: 'created_at',
    },
    {
        displayName: 'Sort Order',
        name: 'esOrderBy',
        type: 'options',
        displayOptions: {
            show: { resource: ['customApiCall'], operation: ['execute'], endpoint: ['/api/v1/tickets/search'] },
        },
        options: [
            { name: 'Descending (newest first)', value: 'desc' },
            { name: 'Ascending (oldest first)', value: 'asc' },
        ],
        default: 'desc',
    },
    {
        displayName: '⚠️ This search requires Elasticsearch in Zammad. If you see "No search backend found", use Ticket → Get All (with Filters).',
        name: 'hintTicketSearch',
        type: 'notice',
        default: '',
        displayOptions: {
            show: { resource: ['customApiCall'], operation: ['execute'], endpoint: ['/api/v1/tickets/search'] },
        },
    },
    {
        displayName: '<b>Required:</b> <code>query</code> (name, email, or username).<br><br><b>Optional:</b> <code>limit</code> (default 25).',
        name: 'hintUserSearch',
        type: 'notice',
        default: '',
        displayOptions: {
            show: { resource: ['customApiCall'], operation: ['execute'], endpoint: ['/api/v1/users/search'] },
        },
    },
    {
        displayName: '<b>Required:</b> <code>query</code> (search term).<br><br><b>Optional:</b> <code>limit</code> (default 25).',
        name: 'hintOrgSearch',
        type: 'notice',
        default: '',
        displayOptions: {
            show: { resource: ['customApiCall'], operation: ['execute'], endpoint: ['/api/v1/organizations/search'] },
        },
    },
    {
        displayName: '<b>Optional:</b> <code>per_page</code> (default 25, maximum 200), <code>page</code> (page number).',
        name: 'hintTicketList',
        type: 'notice',
        default: '',
        displayOptions: {
            show: { resource: ['customApiCall'], operation: ['execute'], endpoint: ['/api/v1/tickets'] },
        },
    },
    {
        displayName: '<b>Required:</b> <code>object</code> = <code>Ticket</code>, <code>User</code>, or <code>Organization</code>.',
        name: 'hintObjectManager',
        type: 'notice',
        default: '',
        displayOptions: {
            show: { resource: ['customApiCall'], operation: ['execute'], endpoint: ['/api/v1/object_manager_attributes'] },
        },
    },
    {
        displayName: '<b>Required:</b> <code>object</code> = <code>Ticket</code> and <code>o_id</code> = numeric ticket ID.',
        name: 'hintTags',
        type: 'notice',
        default: '',
        displayOptions: {
            show: { resource: ['customApiCall'], operation: ['execute'], endpoint: ['/api/v1/tags'] },
        },
    },
    {
        displayName: 'Query Parameters',
        name: 'queryParameters',
        type: 'fixedCollection',
        typeOptions: { multipleValues: true },
        displayOptions: { show: { resource: ['customApiCall'], operation: ['execute'] } },
        placeholder: 'Add Parameter',
        default: {},
        description: 'URL query parameters (e.g. object=Ticket, per_page=100, query=*)',
        options: [
            {
                name: 'parameters',
                displayName: 'Parameter',
                values: [
                    { displayName: 'Name', name: 'name', type: 'string', default: '' },
                    { displayName: 'Value', name: 'value', type: 'string', default: '' },
                ],
            },
        ],
    },
    {
        displayName: 'Body (JSON)',
        name: 'body',
        type: 'json',
        displayOptions: {
            show: {
                resource: ['customApiCall'],
                operation: ['execute'],
                httpMethod: ['POST', 'PUT', 'PATCH'],
            },
        },
        default: '{}',
        description: 'Request body as a JSON object',
    },
];

