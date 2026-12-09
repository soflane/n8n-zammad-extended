import { INodeProperties } from 'n8n-workflow';

export const organizationOperations: INodeProperties[] = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['organization'] } },
        options: [
            {
                name: 'Get All',
                value: 'getAll',
                description: 'Get all organizations',
                action: 'Get all organizations',
            },
            {
                name: 'Get',
                value: 'get',
                description: 'Get an organization by ID',
                action: 'Get an organization',
            },
            {
                name: 'Search',
                value: 'search',
                description: 'Search organizations by name',
                action: 'Search organizations',
            },
            {
                name: 'Create',
                value: 'create',
                description: 'Create an organization',
                action: 'Create an organization',
            },
            {
                name: 'Update',
                value: 'update',
                description: 'Update an existing organization',
                action: 'Update an organization',
            },
            {
                name: 'Get Members',
                value: 'members',
                description: 'Get all users in an organization',
                action: 'Get members of an organization',
            },
        ],
        default: 'getAll',
    },
];

export const organizationFields: INodeProperties[] = [
    // ─── GET (single) / UPDATE ───────────────────────────────────────────────────
    {
        displayName: 'Organization ID',
        name: 'organizationId',
        type: 'number',
        required: true,
        displayOptions: { show: { resource: ['organization'], operation: ['get', 'update', 'members'] } },
        default: 0,
    },

    // ─── GET ALL ─────────────────────────────────────────────────────────────────
    {
        displayName: 'Limit',
        name: 'limit',
        type: 'number',
        displayOptions: { show: { resource: ['organization'], operation: ['getAll'] } },
        typeOptions: { minValue: 1, maxValue: 500 },
        default: 25,
    },
    {
        displayName: 'Page',
        name: 'page',
        type: 'number',
        displayOptions: { show: { resource: ['organization'], operation: ['getAll'] } },
        typeOptions: { minValue: 1 },
        default: 1,
    },
    {
        displayName: 'Name (Filter)',
        name: 'nameFilter',
        type: 'string',
        displayOptions: { show: { resource: ['organization'], operation: ['getAll'] } },
        default: '',
        placeholder: 'e.g. ACME GmbH',
        description: 'Only return organizations whose name contains this term',
    },

    // ─── MEMBERS ─────────────────────────────────────────────────────────────────
    {
        displayName: 'Limit',
        name: 'membersLimit',
        type: 'number',
        displayOptions: { show: { resource: ['organization'], operation: ['members'] } },
        typeOptions: { minValue: 1, maxValue: 500 },
        default: 100,
        description: 'Maximum number of members to return',
    },

    // ─── SEARCH ──────────────────────────────────────────────────────────────────
    {
        displayName: 'Search Term',
        name: 'query',
        type: 'string',
        required: true,
        displayOptions: { show: { resource: ['organization'], operation: ['search'] } },
        default: '',
        placeholder: 'e.g. ACME GmbH',
    },
    {
        displayName: 'Limit',
        name: 'searchLimit',
        type: 'number',
        displayOptions: { show: { resource: ['organization'], operation: ['search'] } },
        typeOptions: { minValue: 1, maxValue: 500 },
        default: 25,
    },

    // ─── CREATE ──────────────────────────────────────────────────────────────────
    {
        displayName: 'Name',
        name: 'name',
        type: 'string',
        required: true,
        displayOptions: { show: { resource: ['organization'], operation: ['create'] } },
        default: '',
        description: 'Name of the organization',
    },
    {
        displayName: 'Additional Fields',
        name: 'additionalFields',
        type: 'collection',
        placeholder: 'Add Field',
        default: {},
        displayOptions: { show: { resource: ['organization'], operation: ['create'] } },
        options: [
            {
                displayName: 'Domain',
                name: 'domain',
                type: 'string',
                default: '',
                placeholder: 'example.com',
                description: 'Email domain of the organization',
            },
            {
                displayName: 'Domain Assignment',
                name: 'domainAssignment',
                type: 'boolean',
                default: false,
                description:
                    'Automatically assign users with a matching email domain to this organization when enabled',
            },
            {
                displayName: 'Note',
                name: 'note',
                type: 'string',
                default: '',
            },
            {
                displayName: 'Active',
                name: 'active',
                type: 'boolean',
                default: true,
            },
        ],
    },

    // ─── UPDATE ──────────────────────────────────────────────────────────────────
    {
        displayName: 'Fields to Update',
        name: 'updateFields',
        type: 'collection',
        placeholder: 'Add Field',
        default: {},
        displayOptions: { show: { resource: ['organization'], operation: ['update'] } },
        options: [
            { displayName: 'Name', name: 'name', type: 'string', default: '' },
            { displayName: 'Domain', name: 'domain', type: 'string', default: '' },
            { displayName: 'Note', name: 'note', type: 'string', default: '' },
        ],
    },
];
