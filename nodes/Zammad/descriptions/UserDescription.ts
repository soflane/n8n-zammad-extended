import { INodeProperties } from 'n8n-workflow';

export const userOperations: INodeProperties[] = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['user'] } },
        options: [
            {
                name: 'Get All',
                value: 'getAll',
                description: 'Get all users',
                action: 'Get all users',
            },
            {
                name: 'Get',
                value: 'get',
                description: 'Get a user by ID',
                action: 'Get a user',
            },
            {
                name: 'Search',
                value: 'search',
                description: 'Search users by name, email, or phone number',
                action: 'Search users',
            },
            {
                name: 'Create',
                value: 'create',
                description: 'Create a user',
                action: 'Create a user',
            },
            {
                name: 'Update',
                value: 'update',
                description: 'Update an existing user',
                action: 'Update a user',
            },
        ],
        default: 'search',
    },
];

export const userFields: INodeProperties[] = [
    // ─── GET (single) / UPDATE ───────────────────────────────────────────────────
    {
        displayName: 'User ID',
        name: 'userId',
        type: 'number',
        required: true,
        displayOptions: { show: { resource: ['user'], operation: ['get', 'update'] } },
        default: 0,
        description: 'Unique numeric ID of the user',
    },

    // ─── GET ALL ─────────────────────────────────────────────────────────────────
    {
        displayName: 'Limit',
        name: 'limit',
        type: 'number',
        displayOptions: { show: { resource: ['user'], operation: ['getAll'] } },
        typeOptions: { minValue: 1, maxValue: 500 },
        default: 25,
    },
    {
        displayName: 'Page',
        name: 'page',
        type: 'number',
        displayOptions: { show: { resource: ['user'], operation: ['getAll'] } },
        typeOptions: { minValue: 1 },
        default: 1,
        description: 'Page number for pagination',
    },
    {
        displayName: 'Filter',
        name: 'filters',
        type: 'collection',
        placeholder: 'Add Filter',
        default: {},
        displayOptions: { show: { resource: ['user'], operation: ['getAll'] } },
        options: [
            {
                displayName: 'Has Phone Number',
                name: 'hasPhone',
                type: 'boolean',
                default: false,
                description: 'Only show users with a phone number',
            },
            {
                displayName: 'No Phone Number',
                name: 'noPhone',
                type: 'boolean',
                default: false,
                description: 'Only show users without a phone number',
            },
            {
                displayName: 'Has Mobile Number',
                name: 'hasMobile',
                type: 'boolean',
                default: false,
            },
            {
                displayName: 'No Mobile Number',
                name: 'noMobile',
                type: 'boolean',
                default: false,
            },
            {
                displayName: 'Has Email Address',
                name: 'hasEmail',
                type: 'boolean',
                default: false,
            },
            {
                displayName: 'No Email Address',
                name: 'noEmail',
                type: 'boolean',
                default: false,
            },
            {
                displayName: 'VIP',
                name: 'vip',
                type: 'options',
                options: [
                    { name: 'All', value: 'all' },
                    { name: 'VIP Only', value: 'yes' },
                    { name: 'Non-VIP Only', value: 'no' },
                ],
                default: 'all',
            },
            {
                displayName: 'Country',
                name: 'country',
                type: 'string',
                default: '',
                placeholder: 'e.g. Germany',
                description: 'Only return users whose country matches this text (partial match)',
            },
        ],
    },

    // ─── SEARCH ──────────────────────────────────────────────────────────────────
    {
        displayName: 'Search Term',
        name: 'query',
        type: 'string',
        required: true,
        displayOptions: { show: { resource: ['user'], operation: ['search'] } },
        default: '',
        placeholder: 'e.g. +4912345678 or Alex Smith',
        description: 'Name, email, phone number, or username',
    },
    {
        displayName: 'Limit',
        name: 'searchLimit',
        type: 'number',
        displayOptions: { show: { resource: ['user'], operation: ['search'] } },
        typeOptions: { minValue: 1, maxValue: 500 },
        default: 25,
    },
    {
        displayName: 'Normalize Phone Number',
        name: 'normalizePhone',
        type: 'boolean',
        displayOptions: { show: { resource: ['user'], operation: ['search'] } },
        default: false,
        description: 'Remove spaces and special characters from the search input. For example, "+499119264444" finds "+49 911 9264444".',
    },

    // ─── CREATE ──────────────────────────────────────────────────────────────────
    {
        displayName: 'First Name',
        name: 'firstname',
        type: 'string',
        required: true,
        displayOptions: { show: { resource: ['user'], operation: ['create'] } },
        default: '',
    },
    {
        displayName: 'Last Name',
        name: 'lastname',
        type: 'string',
        required: true,
        displayOptions: { show: { resource: ['user'], operation: ['create'] } },
        default: '',
    },
    {
        displayName: 'Email',
        name: 'email',
        type: 'string',
        required: true,
        displayOptions: { show: { resource: ['user'], operation: ['create'] } },
        default: '',
        placeholder: 'user@example.com',
    },
    {
        displayName: 'Additional Fields',
        name: 'additionalFields',
        type: 'collection',
        placeholder: 'Add Field',
        default: {},
        displayOptions: { show: { resource: ['user'], operation: ['create'] } },
        options: [
            {
                displayName: 'Phone',
                name: 'phone',
                type: 'string',
                default: '',
                placeholder: '+49 30 12345678',
            },
            {
                displayName: 'Mobile Phone',
                name: 'mobile',
                type: 'string',
                default: '',
                placeholder: '+49 151 12345678',
            },
            {
                displayName: 'Organization',
                name: 'organization',
                type: 'string',
                default: '',
                description: 'Name of an existing organization in Zammad',
            },
            {
                displayName: 'Note',
                name: 'note',
                type: 'string',
                default: '',
            },
            {
                displayName: 'Role',
                name: 'roles',
                type: 'options',
                options: [
                    { name: 'Customer', value: 'Customer' },
                    { name: 'Agent', value: 'Agent' },
                ],
                default: 'Customer',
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
        displayOptions: { show: { resource: ['user'], operation: ['update'] } },
        options: [
            { displayName: 'First Name', name: 'firstname', type: 'string', default: '' },
            { displayName: 'Last Name', name: 'lastname', type: 'string', default: '' },
            {
                displayName: 'Email',
                name: 'email',
                type: 'string',
                default: '',
                placeholder: 'user@example.com',
            },
            { displayName: 'Phone', name: 'phone', type: 'string', default: '' },
            { displayName: 'Mobile Phone', name: 'mobile', type: 'string', default: '' },
            { displayName: 'Organization', name: 'organization', type: 'string', default: '' },
            { displayName: 'Note', name: 'note', type: 'string', default: '' },
        ],
    },
];
