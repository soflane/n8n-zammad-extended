import { INodeProperties } from 'n8n-workflow';

export const articleOperations: INodeProperties[] = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['article'] } },
        options: [
            {
                name: 'Get All',
                value: 'getAll',
                description: 'Get all articles (comments) for a ticket',
                action: 'Get all articles of a ticket',
            },
            {
                name: 'Add',
                value: 'create',
                description: 'Add an article or reply to a ticket',
                action: 'Add an article to a ticket',
            },
        ],
        default: 'getAll',
    },
];

export const articleFields: INodeProperties[] = [
    // ─── Ticket-ID für beide Operationen ─────────────────────────────────────────
    {
        displayName: 'Ticket ID',
        name: 'ticketId',
        type: 'number',
        required: true,
        displayOptions: { show: { resource: ['article'], operation: ['getAll', 'create'] } },
        default: 0,
        description: 'ID of the ticket to get articles from or add an article to',
    },

    // ─── CREATE ──────────────────────────────────────────────────────────────────
    {
        displayName: 'Message',
        name: 'body',
        type: 'string',
        required: true,
        typeOptions: { rows: 5 },
        displayOptions: { show: { resource: ['article'], operation: ['create'] } },
        default: '',
        description: 'Content of the new article',
    },
    {
        displayName: 'Additional Fields',
        name: 'additionalFields',
        type: 'collection',
        placeholder: 'Add Field',
        default: {},
        displayOptions: { show: { resource: ['article'], operation: ['create'] } },
        options: [
            {
                displayName: 'Subject',
                name: 'subject',
                type: 'string',
                default: '',
                description: 'Subject of the article',
            },
            {
                displayName: 'Type',
                name: 'type',
                type: 'options',
                options: [
                    { name: 'Note', value: 'note' },
                    { name: 'Email', value: 'email' },
                    { name: 'Phone', value: 'phone' },
                    { name: 'Web', value: 'web' },
                    { name: 'Chat', value: 'chat' },
                    { name: 'Fax', value: 'fax' },
                    { name: 'SMS', value: 'sms' },
                    {
                        name: 'WhatsApp',
                        value: 'whatsapp message',
                        description: 'For tickets with an active WhatsApp conversation in Zammad',
                    },
                ],
                default: 'note',
            },
            {
                displayName: 'Content Type',
                name: 'contentType',
                type: 'options',
                options: [
                    { name: 'Plain Text (text/plain)', value: 'text/plain' },
                    { name: 'HTML (text/html)', value: 'text/html' },
                ],
                default: 'text/plain',
            },
            {
                displayName: 'Internal Note',
                name: 'internal',
                type: 'boolean',
                default: false,
                description: 'Whether only agents can see the article in Zammad. Zammad can still send email.',
            },
            {
                displayName: 'To',
                name: 'to',
                type: 'string',
                default: '',
                description: 'Recipient email address (email articles only)',
            },
            {
                displayName: 'CC',
                name: 'cc',
                type: 'string',
                default: '',
                description: 'CC recipient (email articles only)',
            },
        ],
    },
];
