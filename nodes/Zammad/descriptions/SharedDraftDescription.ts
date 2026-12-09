import { INodeProperties } from 'n8n-workflow';

export const sharedDraftOperations: INodeProperties[] = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['sharedDraft'] } },
        options: [
            {
                name: 'Save Shared Draft',
                value: 'save',
                description: 'Create or replace the shared draft on an existing ticket',
                action: 'Save a shared draft',
            },
            {
                name: 'Send Shared Draft',
                value: 'send',
                description: 'Publish the saved article and apply the draft’s ticket changes',
                action: 'Send a shared draft',
            },
        ],
        default: 'save',
    },
];

export const sharedDraftFields: INodeProperties[] = [
    {
        displayName: 'Ticket ID',
        name: 'ticketId',
        type: 'number',
        typeOptions: { minValue: 1, numberPrecision: 0 },
        required: true,
        default: 0,
        displayOptions: { show: { resource: ['sharedDraft'] } },
        description: 'Numeric ID of the existing ticket',
    },
    {
        displayName: 'New Article (JSON)',
        name: 'newArticle',
        type: 'json',
        default: '{\n  "type": "note",\n  "body": "",\n  "content_type": "text/plain",\n  "internal": true\n}',
        displayOptions: { show: { resource: ['sharedDraft'], operation: ['save'] } },
        description: 'Zammad article fields for the draft, such as body, type, content_type, internal, and email recipients',
    },
    {
        displayName: 'Ticket Attributes (JSON)',
        name: 'ticketAttributes',
        type: 'json',
        default: '{}',
        displayOptions: { show: { resource: ['sharedDraft'], operation: ['save'] } },
        description: 'Ticket changes to save in the draft, such as state_id or owner_id',
    },
    {
        displayName: 'Upload Cache Form ID',
        name: 'formId',
        type: 'string',
        default: '',
        displayOptions: { show: { resource: ['sharedDraft'], operation: ['save'] } },
        description: 'ID of a Zammad upload cache with files to include in the draft',
    },
];
