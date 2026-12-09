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
                description: 'Save the message in the ticket’s Shared Draft area',
                action: 'Save a shared draft',
            },
            {
                name: 'Send Shared Draft',
                value: 'send',
                description: 'Publish the saved draft as a public article',
                action: 'Send a shared draft',
            },
        ],
        default: 'save',
    },
];

const saveDraft = { resource: ['sharedDraft'], operation: ['save'] };
const saveDraftWithFields = { ...saveDraft, '@version': [1.1], draftInputMode: ['fields'] };

const draftArticleJson: INodeProperties = {
    displayName: 'New Article (JSON)',
    name: 'newArticle',
    type: 'json',
    default: '{\n  "type": "note",\n  "body": "",\n  "content_type": "text/plain",\n  "internal": true\n}',
    description: 'Zammad article fields to store in the draft, such as body, type, content_type, and email recipients',
};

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
        displayName: 'Input Mode',
        name: 'draftInputMode',
        type: 'options',
        noDataExpression: true,
        options: [
            { name: 'Fields', value: 'fields' },
            { name: 'JSON', value: 'json' },
        ],
        default: 'fields',
        displayOptions: { show: { ...saveDraft, '@version': [1.1] } },
    },
    {
        displayName: 'Message',
        name: 'body',
        type: 'string',
        typeOptions: { rows: 5 },
        default: '',
        displayOptions: { show: saveDraftWithFields },
        description: 'Content of the draft article',
    },
    {
        displayName: 'Article Fields',
        name: 'articleFields',
        type: 'collection',
        placeholder: 'Add Article Field',
        default: {},
        displayOptions: { show: saveDraftWithFields },
        options: [
            {
                displayName: 'Subject',
                name: 'subject',
                type: 'string',
                default: '',
            },
            {
                displayName: 'Type',
                name: 'type',
                type: 'options',
                options: [
                    { name: 'Email', value: 'email' },
                    { name: 'Note', value: 'note' },
                    { name: 'Phone', value: 'phone' },
                    { name: 'Web', value: 'web' },
                    { name: 'WhatsApp', value: 'whatsapp message' },
                ],
                default: 'note',
            },
            {
                displayName: 'Content Type',
                name: 'contentType',
                type: 'options',
                options: [
                    { name: 'HTML', value: 'text/html' },
                    { name: 'Plain Text', value: 'text/plain' },
                ],
                default: 'text/plain',
            },
            {
                displayName: 'Internal',
                name: 'internal',
                type: 'boolean',
                default: true,
                description: 'Whether the draft opens as internal in Zammad’s editor. Send Shared Draft publishes it as public',
            },
            {
                displayName: 'To',
                name: 'to',
                type: 'string',
                default: '',
                description: 'Recipient email addresses for an email article',
            },
            {
                displayName: 'CC',
                name: 'cc',
                type: 'string',
                default: '',
                description: 'CC email addresses for an email article',
            },
        ],
    },
    {
        ...draftArticleJson,
        displayOptions: { show: { ...saveDraft, '@version': [1] } },
    },
    {
        ...draftArticleJson,
        displayOptions: { show: { ...saveDraft, '@version': [1.1], draftInputMode: ['json'] } },
    },
    {
        displayName: 'Upload Cache Form ID',
        name: 'formId',
        type: 'string',
        default: '',
        displayOptions: { show: saveDraft },
        description: 'ID of a Zammad upload cache with files to include in the draft',
    },
];
