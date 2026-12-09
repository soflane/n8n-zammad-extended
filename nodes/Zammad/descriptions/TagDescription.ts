import { INodeProperties } from 'n8n-workflow';

export const tagOperations: INodeProperties[] = [
    {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['tag'] } },
        options: [
            {
                name: 'Get All',
                value: 'getAll',
                description: 'Get all tags for a ticket',
                action: 'Get all tags of a ticket',
            },
            {
                name: 'Add',
                value: 'add',
                description: 'Add a tag to a ticket',
                action: 'Add a tag to a ticket',
            },
            {
                name: 'Remove',
                value: 'remove',
                description: 'Remove a tag from a ticket',
                action: 'Remove a tag from a ticket',
            },
        ],
        default: 'getAll',
    },
];

export const tagFields: INodeProperties[] = [
    {
        displayName: 'Ticket ID',
        name: 'ticketId',
        type: 'number',
        required: true,
        displayOptions: { show: { resource: ['tag'], operation: ['getAll', 'add', 'remove'] } },
        default: 0,
        description: 'ID of the ticket',
    },
    {
        displayName: 'Tag',
        name: 'tag',
        type: 'string',
        required: true,
        displayOptions: { show: { resource: ['tag'], operation: ['add', 'remove'] } },
        default: '',
        placeholder: 'e.g. urgent',
        description: 'Name of the tag (case-sensitive)',
    },
];
