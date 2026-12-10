import {
    ICredentialDataDecryptedObject,
    ICredentialTestFunction,
    IExecuteFunctions,
    IHttpRequestOptions,
    ILoadOptionsFunctions,
    INode,
    INodeExecutionData,
    INodePropertyOptions,
    INodeType,
    INodeTypeDescription,
    IDataObject,
    NodeOperationError,
    VersionedNodeType,
    jsonParse,
    randomString,
} from 'n8n-workflow';

import {
    ticketOperations,
    ticketFields,
    articleOperations,
    articleFields,
    sharedDraftOperations,
    sharedDraftFields,
    userOperations,
    userFields,
    organizationOperations,
    organizationFields,
    tagOperations,
    tagFields,
    customApiCallOperations,
    customApiCallFields,
} from './descriptions';

const DEFAULT_CREDENTIAL_TYPE = 'zammadApi';
const CUSTOM_EXTENDED_CREDENTIAL_TYPE = 'zammadCustomExtendedApi';
const COMMUNITY_CREDENTIAL_TYPES = [DEFAULT_CREDENTIAL_TYPE, CUSTOM_EXTENDED_CREDENTIAL_TYPE];
const SINGLE_CREDENTIAL_NODE_VERSION = 1.2;
const OFFICIAL_AUTHENTICATION_OPTIONS = [
    { name: 'Zammad Token Auth API', value: 'zammadTokenAuthApi' },
    { name: 'Zammad Basic Auth API', value: 'zammadBasicAuthApi' },
];

function getCommunityCredentialType(node: INode) {
    const selectedTypes = COMMUNITY_CREDENTIAL_TYPES.filter((type) => node.credentials?.[type]);
    if (selectedTypes.length !== 1) {
        throw new NodeOperationError(node, 'Select one Zammad API credential for this node.');
    }

    return selectedTypes[0];
}

function getZammadConnection(credentials: ICredentialDataDecryptedObject, credentialType: string) {
    const baseUrl = (credentials.baseUrl as string).replace(/\/+$/, '');
    const allowUnauthorizedCerts =
        !COMMUNITY_CREDENTIAL_TYPES.includes(credentialType) && credentials.allowUnauthorizedCerts === true;

    let auth: IHttpRequestOptions['auth'];
    let headers: IHttpRequestOptions['headers'];
    if (credentialType === 'zammadBasicAuthApi') {
        auth = { username: credentials.username as string, password: credentials.password as string };
    } else {
        const token = credentialType === 'zammadTokenAuthApi' ? credentials.accessToken : credentials.apiToken;
        headers = { Authorization: `Token token=${token}` };
    }

    return { baseUrl, headers, auth, allowUnauthorizedCerts };
}

async function createZammadRequest(
    this: IExecuteFunctions | ILoadOptionsFunctions,
    authentication: string,
) {
    const node = this.getNode();
    const credentialType = authentication === DEFAULT_CREDENTIAL_TYPE && node.typeVersion < SINGLE_CREDENTIAL_NODE_VERSION
        ? getCommunityCredentialType(node)
        : authentication;
    const credentials = await this.getCredentials(credentialType);
    const { baseUrl, headers, auth, allowUnauthorizedCerts } = getZammadConnection(credentials, credentialType);

    return (
        method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
        path: string,
        { qs, body }: { qs?: IDataObject; body?: IDataObject } = {},
    ): Promise<unknown> => this.helpers.httpRequest({
        method,
        url: `${baseUrl}/${path.replace(/^\/+/, '')}`,
        headers: { ...headers, 'Content-Type': 'application/json' },
        auth,
        qs,
        body,
        json: true,
        skipSslCertificateValidation: allowUnauthorizedCerts,
    });
}

const testZammadCredential: ICredentialTestFunction = async function (credential) {
    if (!credential.data) {
        return { status: 'Error', message: 'Zammad credential data is missing' };
    }

    try {
        const { baseUrl, headers, auth, allowUnauthorizedCerts } = getZammadConnection(credential.data, credential.type);
        await this.helpers.request({
            method: 'GET',
            uri: `${baseUrl}/api/v1/users/me`,
            headers,
            auth: auth && { user: auth.username, pass: auth.password },
            json: true,
            rejectUnauthorized: !allowUnauthorizedCerts,
        });
        return { status: 'OK', message: 'Authentication successful' };
    } catch (error) {
        return { status: 'Error', message: (error as Error).message };
    }
};

function isJsonObject(value: unknown): value is IDataObject {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseJsonObject(value: unknown, field: string): IDataObject {
    const parsed = typeof value === 'string'
        ? jsonParse<unknown>(value, { errorMessage: `${field} must contain valid JSON.` })
        : value;
    if (!isJsonObject(parsed)) {
        throw new Error(`${field} must be a JSON object.`);
    }
    return parsed;
}

// ─── Hilfsfunktionen ──────────────────────────────────────────────────────────

/**
 * Baut aus den UI-Filtern einen Elasticsearch-kompatiblen Zammad-Query-String.
 * Leere Filter ergeben "*" (alle Tickets).
 */
/**
 * Client-seitige Filterung von Tickets (kein Elasticsearch erforderlich).
 * Felder kommen von GET /api/v1/tickets?expand=true (String-Werte).
 */
function applyTicketFilters(tickets: IDataObject[], filters: IDataObject): IDataObject[] {
    let result = tickets;

    const status = filters.status as string[] | undefined;
    if (status && status.length > 0) {
        result = result.filter((t) => {
            const s = String(t.state || '').toLowerCase();
            return status.some((f) => s === f.toLowerCase() || s.includes(f.toLowerCase()));
        });
    }

    const excludeStatus = filters.excludeStatus as string[] | undefined;
    if (excludeStatus && excludeStatus.length > 0) {
        result = result.filter((t) => {
            const s = String(t.state || '').toLowerCase();
            return !excludeStatus.some((f) => s === f.toLowerCase() || s.includes(f.toLowerCase()));
        });
    }

    const priority = filters.priority as string[] | undefined;
    if (priority && priority.length > 0) {
        result = result.filter((t) => {
            const p = String(t.priority || '').toLowerCase();
            return priority.some((f) => p === f.toLowerCase() || p.includes(f.toLowerCase()));
        });
    }

    if (filters.group) {
        const g = String(filters.group).toLowerCase();
        result = result.filter((t) => String(t.group || '').toLowerCase().includes(g));
    }

    if (filters.owner) {
        const o = String(filters.owner).toLowerCase();
        result = result.filter((t) => String(t.owner || '').toLowerCase().includes(o));
    }

    if (filters.customer) {
        const c = String(filters.customer).toLowerCase();
        result = result.filter((t) => String(t.customer || '').toLowerCase().includes(c));
    }

    if (filters.organization) {
        const org = String(filters.organization).toLowerCase();
        result = result.filter((t) => String(t.organization || '').toLowerCase().includes(org));
    }

    if (filters.createdAfter) {
        const d = new Date(filters.createdAfter as string);
        if (!isNaN(d.getTime())) {
            result = result.filter((t) => !!t.created_at && new Date(String(t.created_at)) >= d);
        }
    }

    if (filters.updatedAfter) {
        const d = new Date(filters.updatedAfter as string);
        if (!isNaN(d.getTime())) {
            result = result.filter((t) => !!t.updated_at && new Date(String(t.updated_at)) >= d);
        }
    }

    return result;
}

/**
 * Baut je nach gewähltem Suchtyp den passenden Query-String.
 */
function buildSearchQuery(query: string, searchIn: string): string {
    const escaped = esc(query);
    switch (searchIn) {
        case 'phone':
            // Suche in Kundenprofil-Telefonnummer
            return `customer.phone:"${escaped}" OR customer.mobile:"${escaped}"`;
        case 'number':
            return `number:${query}`;
        case 'title':
            return `title:"${escaped}"`;
        default:
            // fulltext – unverändert übergeben
            return query;
    }
}

/** Escape für Elasticsearch-Anführungszeichen */
function esc(s: string): string {
    return s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/**
 * Normalisiert eine Telefonnummer-Sucheingabe zu einer Elasticsearch-Wildcard-Query.
 * Entfernt Leerzeichen/Sonderzeichen und sucht anhand der letzten 7 Ziffern.
 * Beispiel: "+499119264444" → "phone:*9264444* OR mobile:*9264444*"
 */
function buildPhoneSearchQuery(raw: string): string {
    const digits = raw.replace(/[^\d]/g, '');
    const sig = digits.length >= 7 ? digits.slice(-7) : digits;
    return `phone:*${sig}* OR mobile:*${sig}*`;
}

/**
 * Extrahiert Tickets aus der Zammad-Suchantwort.
 * Zammad liefert: { assets: { Ticket: { "1": {...}, "2": {...} } }, result: [{id:1,type:"Ticket"},...] }
 * Das result-Array bewahrt die Sortierreihenfolge.
 */
function extractTicketsFromSearchResult(raw: IDataObject): IDataObject[] {
    if (raw.assets && (raw.assets as IDataObject).Ticket) {
        const ticketMap = (raw.assets as IDataObject).Ticket as Record<string, IDataObject>;
        const resultList = (raw.result as Array<{ id: number; type: string }>) || [];
        return resultList
            .filter((r) => r.type === 'Ticket')
            .map((r) => ticketMap[String(r.id)])
            .filter(Boolean);
    }
    // Fallback: falls Zammad direkt ein Array zurückgibt
    if (Array.isArray(raw)) return raw as IDataObject[];
    return [];
}

// ─── Bekannte Ticket Custom-Field-Namen ─────────────────────────────────────
const TICKET_CUSTOM_FIELDS = [
    'tickettype', 'produktwahl', 'prio', 'type', 'supportart', 'betroffenerpartner',
    'ticketqualitart', 'e_mail_text_anmeldung', 'kiticketinfo', 'fonio_ticket',
    'hinweis', 'unterbrochen', 'notiz', 'sn', 'kd', 'standort', 'ansprechpartner',
    'tel', 'telpart', 'mail', 'alt_ansprechpartner', 'telefonnummer_endkunde',
    'mail_endkunde', 'installations_datum', 'ki_priorisierung', 'ki_training',
] as const;

function additionalTicketFields(customFields: IDataObject): IDataObject {
    const fromList = (customFields.fromList as IDataObject[] | undefined) ?? [];
    const manual = (customFields.fields as IDataObject[] | undefined) ?? [];

    return Object.fromEntries(
        [...fromList, ...manual].filter((field) => field.name).map((field) => [field.name, field.value]),
    );
}

function buildArticleBody(message: string, fields: IDataObject, internalByDefault: boolean): IDataObject {
    const body: IDataObject = {
        subject: fields.subject ?? '',
        body: message,
        type: fields.type ?? 'note',
        content_type: fields.contentType ?? 'text/plain',
        internal: fields.internal ?? internalByDefault,
    };

    if (fields.to) body.to = fields.to;
    if (fields.cc) body.cc = fields.cc;

    return body;
}

// ─── Node-Klasse ─────────────────────────────────────────────────────────────

class ZammadVersion implements INodeType {
    constructor(private readonly version: number | number[]) {}

    private readonly usesSingleCredential = this.version === SINGLE_CREDENTIAL_NODE_VERSION;

    description: INodeTypeDescription = {
        displayName: 'Zammad Custom',
        name: 'zammadExtended',
        icon: 'file:zammad.svg',
        group: ['transform'],
        version: this.version,
        subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
        description:
            'Zammad Helpdesk – Manage tickets, articles, users, organizations, and tags with advanced ticket filters',
        defaults: { name: 'Zammad Custom' },
        usableAsTool: true,
        inputs: ['main'],
        outputs: ['main'],
        credentials: [
            {
                name: DEFAULT_CREDENTIAL_TYPE,
                required: this.usesSingleCredential,
                displayOptions: { show: { authentication: [DEFAULT_CREDENTIAL_TYPE] } },
            },
            {
                name: CUSTOM_EXTENDED_CREDENTIAL_TYPE,
                required: this.usesSingleCredential,
                displayOptions: {
                    show: {
                        authentication: this.usesSingleCredential
                            ? [CUSTOM_EXTENDED_CREDENTIAL_TYPE]
                            : [DEFAULT_CREDENTIAL_TYPE, CUSTOM_EXTENDED_CREDENTIAL_TYPE],
                    },
                },
            },
            ...OFFICIAL_AUTHENTICATION_OPTIONS.map(({ value }) => ({
                name: value,
                required: true,
                testedBy: 'testZammadCredential',
                displayOptions: { show: { authentication: [value] } },
            })),
        ],
        properties: [
            {
                displayName: 'Authentication',
                name: 'authentication',
                type: 'options',
                noDataExpression: true,
                options: [
                    {
                        name: this.usesSingleCredential ? 'Zammad API' : 'Zammad API (existing credentials)',
                        value: DEFAULT_CREDENTIAL_TYPE,
                    },
                    { name: 'Zammad API (Custom Extended)', value: CUSTOM_EXTENDED_CREDENTIAL_TYPE },
                    ...OFFICIAL_AUTHENTICATION_OPTIONS,
                ],
                default: DEFAULT_CREDENTIAL_TYPE,
            },
            {
                displayName: 'Resource',
                name: 'resource',
                type: 'options',
                noDataExpression: true,
                options: [
                    { name: 'Ticket', value: 'ticket' },
                    { name: 'Article (Comment)', value: 'article' },
                    { name: 'User', value: 'user' },
                    { name: 'Organization', value: 'organization' },
                    { name: 'Tag', value: 'tag' },
                    { name: 'Custom API Call', value: 'customApiCall' },
                    { name: 'Shared Draft', value: 'sharedDraft' },
                ],
                default: 'ticket',
            },
            ...ticketOperations,
            ...ticketFields,
            ...articleOperations,
            ...articleFields,
            ...sharedDraftOperations,
            ...sharedDraftFields,
            ...userOperations,
            ...userFields,
            ...organizationOperations,
            ...organizationFields,
            ...tagOperations,
            ...tagFields,
            ...customApiCallOperations,
            ...customApiCallFields,
        ],
    };

    methods = {
        credentialTest: { testZammadCredential },
        loadOptions: {
            async getTicketCustomFields(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
                const credentialType = this.getNodeParameter('authentication', DEFAULT_CREDENTIAL_TYPE) as string;
                const req = await createZammadRequest.call(this, credentialType);

                let attrs: IDataObject[];
                try {
                    attrs = (await req('GET', '/api/v1/object_manager_attributes', {
                        qs: { object: 'Ticket' },
                    })) as IDataObject[];
                } catch (error) {
                    const failure = error as {
                        statusCode?: number | string;
                        httpCode?: string;
                        response?: { status?: number };
                    };
                    const status = Number(failure?.statusCode ?? failure?.httpCode ?? failure?.response?.status);
                    if (status === 401 || status === 403) return [];
                    throw error;
                }

                return (Array.isArray(attrs) ? attrs : [])
                    .filter((a) => a.active && a.editable && a.object === 'Ticket')
                    .map((a) => ({
                        name: String(a.display || a.name),
                        value: String(a.name),
                    }));
            },

            async getGroups(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
                const credentialType = this.getNodeParameter('authentication', DEFAULT_CREDENTIAL_TYPE) as string;
                const req = await createZammadRequest.call(this, credentialType);
                const groups = (await req('GET', '/api/v1/groups')) as IDataObject[];

                return (Array.isArray(groups) ? groups : [])
                    .filter((g) => g.active !== false)
                    .map((g) => ({
                        name: String(g.name),
                        value: String(g.name),
                    }));
            },
        },
    };

    async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
        const items = this.getInputData();
        const returnData: INodeExecutionData[] = [];

        const credentialType = this.getNodeParameter('authentication', 0, DEFAULT_CREDENTIAL_TYPE) as string;
        const req = await createZammadRequest.call(this, credentialType);

        const resource = this.getNodeParameter('resource', 0) as string;
        const operation = this.getNodeParameter('operation', 0) as string;

        for (let i = 0; i < items.length; i++) {
            try {
                // ════════════════════════════════════════════════════════════════════
                //  TICKET
                // ════════════════════════════════════════════════════════════════════
                if (resource === 'ticket') {

                    // ── GET (single) ────────────────────────────────────────────────
                    if (operation === 'get') {
                        const id = this.getNodeParameter('ticketId', i) as number;
                        const result = await req('GET', `/api/v1/tickets/${id}`);
                        returnData.push({ json: result as IDataObject, pairedItem: { item: i } });
                    }

                    // ── GET ALL (REST-Endpoint, kein Elasticsearch erforderlich) ──────
                    else if (operation === 'getAll') {
                        const limit = this.getNodeParameter('limit', i, 25) as number;
                        const sortBy = this.getNodeParameter('sortBy', i, 'created_at') as string;
                        const order = this.getNodeParameter('sortOrder', i, 'desc') as string;
                        const filters = this.getNodeParameter('filters', i, {}) as IDataObject;

                        // Zammad liefert max. 100 Tickets pro Seite → paginieren
                        const ZAMMAD_PAGE_SIZE = 100;
                        let allTickets: IDataObject[] = [];
                        let page = 1;

                        while (allTickets.length < limit) {
                            const batchSize = Math.min(ZAMMAD_PAGE_SIZE, limit - allTickets.length);
                            const raw = await req('GET', '/api/v1/tickets', {
                                qs: {
                                    per_page: String(batchSize),
                                    page: String(page),
                                    sort_by: sortBy,
                                    order_by: order,
                                    expand: 'true',
                                },
                            });

                            let batch: IDataObject[] = [];
                            if (Array.isArray(raw)) {
                                batch = raw as IDataObject[];
                            } else {
                                const rawObj = raw as IDataObject;
                                if (rawObj.assets && (rawObj.assets as IDataObject).Ticket) {
                                    const ticketMap = (rawObj.assets as IDataObject).Ticket as Record<string, IDataObject>;
                                    const ids = (rawObj.tickets as number[]) || [];
                                    batch = ids.map((id) => ticketMap[String(id)]).filter(Boolean);
                                }
                            }

                            if (batch.length === 0) break; // Keine weiteren Tickets
                            allTickets = allTickets.concat(batch);
                            if (batch.length < batchSize) break; // Letzte Seite erreicht
                            page++;
                        }

                        // Client-seitige Filter anwenden
                        const filtered = applyTicketFilters(allTickets, filters);
                        for (const t of filtered) {
                            returnData.push({ json: t, pairedItem: { item: i } });
                        }
                    }

                    // ── SEARCH ──────────────────────────────────────────────────────
                    else if (operation === 'search') {
                        const rawQuery = this.getNodeParameter('query', i) as string;
                        const searchIn = this.getNodeParameter('searchIn', i, 'fulltext') as string;
                        const limit = this.getNodeParameter('searchLimit', i, 25) as number;
                        const searchOptions = this.getNodeParameter('searchOptions', i, {}) as IDataObject;

                        let query = buildSearchQuery(rawQuery, searchIn);

                        // Custom Field Filter als Elasticsearch-Klausel anhängen
                        const CF_SEARCH_FILTERS = [
                            'tickettype', 'produktwahl', 'prio', 'type', 'supportart',
                            'betroffenerpartner', 'ticketqualitart', 'e_mail_text_anmeldung',
                            'kiticketinfo', 'fonio_ticket', 'ki_priorisierung', 'ki_training',
                        ] as const;
                        for (const cf of CF_SEARCH_FILTERS) {
                            const val = searchOptions[cf];
                            if (val !== undefined && val !== '') {
                                query += ` AND ${cf}:"${(val as string).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
                            }
                        }

                        const qs: IDataObject = { query, limit: String(limit) };
                        if (searchOptions.sort_by) qs.sort_by = searchOptions.sort_by as string;
                        if (searchOptions.order_by) qs.order_by = searchOptions.order_by as string;

                        const raw = await req('GET', '/api/v1/tickets/search', { qs });

                        const tickets = extractTicketsFromSearchResult(raw as IDataObject);
                        for (const t of tickets) {
                            returnData.push({ json: t, pairedItem: { item: i } });
                        }
                    }

                    // ── CREATE ──────────────────────────────────────────────────────
                    else if (operation === 'create') {
                        const title = this.getNodeParameter('title', i) as string;
                        const group = this.getNodeParameter('createGroup', i) as string;
                        const customerEmail = this.getNodeParameter('customerEmail', i) as string;
                        const articleBody = this.getNodeParameter('articleBody', i) as string;
                        const add = this.getNodeParameter('additionalFields', i, {}) as IDataObject;

                        const body: IDataObject = {
                            title,
                            group,
                            customer: customerEmail,
                            state: add.state ?? 'new',
                            priority: add.priority ?? '2 normal',
                            article: {
                                subject: add.articleSubject ?? title,
                                body: articleBody,
                                type: add.articleType ?? 'note',
                                content_type: add.contentType ?? 'text/plain',
                                internal: add.internal ?? false,
                            },
                        };

                        if (add.owner) body.owner = add.owner;

                        // Spezifische Zammad Custom Fields
                        for (const cf of TICKET_CUSTOM_FIELDS) {
                            if (add[cf] !== undefined && add[cf] !== '') body[cf] = add[cf];
                        }

                        const customFields = this.getNodeParameter('customFields', i, {}) as IDataObject;
                        const result = await req('POST', '/api/v1/tickets', {
                            body: { ...body, ...additionalTicketFields(customFields) },
                        });
                        returnData.push({ json: result as IDataObject, pairedItem: { item: i } });
                    }

                    // ── UPDATE ──────────────────────────────────────────────────────
                    else if (operation === 'update') {
                        const id = this.getNodeParameter('ticketId', i) as number;
                        const fields = this.getNodeParameter('updateFields', i, {}) as IDataObject;
                        const customFields = this.getNodeParameter('customFields', i, {}) as IDataObject;
                        const article = this.getNodeParameter('article', i, {}) as IDataObject;
                        const details = article.details as IDataObject | undefined;

                        const body: IDataObject = {};
                        if (fields.title) body.title = fields.title;
                        if (fields.group) body.group = fields.group;
                        if (fields.state) body.state = fields.state;
                        if (fields.priority) body.priority = fields.priority;
                        if (fields.owner) body.owner = fields.owner;
                        if (fields.customer) body.customer = fields.customer;

                        // Spezifische Zammad Custom Fields
                        for (const cf of TICKET_CUSTOM_FIELDS) {
                            if (fields[cf] !== undefined && fields[cf] !== '') body[cf] = fields[cf];
                        }

                        const requestBody = { ...body, ...additionalTicketFields(customFields) };
                        if (details) {
                            if (fields.note) {
                                throw new NodeOperationError(
                                    this.getNode(),
                                    'Choose either a note or an article for this ticket update.',
                                    { itemIndex: i },
                                );
                            }
                            if (typeof details.body !== 'string' || !details.body.trim()) {
                                throw new NodeOperationError(
                                    this.getNode(),
                                    'Enter a message for the new article.',
                                    { itemIndex: i },
                                );
                            }
                            requestBody.article = buildArticleBody(details.body, details, true);
                        }

                        const result = await req('PUT', `/api/v1/tickets/${id}`, { body: requestBody });

                        if (fields.note) {
                            await req('POST', '/api/v1/ticket_articles', {
                                body: {
                                    ticket_id: id,
                                    body: fields.note,
                                    type: 'note',
                                    internal: !fields.noteInternal,
                                    content_type: 'text/plain',
                                },
                            });
                        }

                        returnData.push({ json: result as IDataObject, pairedItem: { item: i } });
                    }

                    // ── DELETE ──────────────────────────────────────────────────────
                    else if (operation === 'delete') {
                        const id = this.getNodeParameter('ticketId', i) as number;
                        await req('DELETE', `/api/v1/tickets/${id}`);
                        returnData.push({ json: { success: true, id }, pairedItem: { item: i } });
                    }

                }

                // ════════════════════════════════════════════════════════════════════
                //  ARTICLE
                // ════════════════════════════════════════════════════════════════════
                else if (resource === 'article') {

                    if (operation === 'getAll') {
                        const ticketId = this.getNodeParameter('ticketId', i) as number;
                        const result = await req('GET', `/api/v1/ticket_articles/by_ticket/${ticketId}`);
                        for (const article of result as IDataObject[]) {
                            returnData.push({ json: article, pairedItem: { item: i } });
                        }
                    }

                    else if (operation === 'create') {
                        const ticketId = this.getNodeParameter('ticketId', i) as number;
                        const body_ = this.getNodeParameter('body', i) as string;
                        const add = this.getNodeParameter('additionalFields', i, {}) as IDataObject;

                        const body: IDataObject = {
                            ticket_id: ticketId,
                            subject: add.subject ?? '',
                            body: body_,
                            type: add.type ?? 'note',
                            content_type: add.contentType ?? 'text/plain',
                            internal: add.internal ?? false,
                        };

                        if (add.to) body.to = add.to;
                        if (add.cc) body.cc = add.cc;

                        const result = await req('POST', '/api/v1/ticket_articles', { body });
                        returnData.push({ json: result as IDataObject, pairedItem: { item: i } });
                    }
                }

                else if (resource === 'sharedDraft') {
                    const ticketId = this.getNodeParameter('ticketId', i) as number;
                    if (!Number.isSafeInteger(ticketId) || ticketId < 1) {
                        throw new Error('Ticket ID must be a positive integer.');
                    }

                    const ticketPath = `/api/v1/tickets/${ticketId}`;
                    const draftPath = `${ticketPath}/shared_draft`;

                    if (operation === 'save') {
                        let article: IDataObject;
                        if (this.getNode().typeVersion === 1 || this.getNodeParameter('draftInputMode', i, 'fields') === 'json') {
                            article = parseJsonObject(this.getNodeParameter('newArticle', i, '{}'), 'New Article');
                        } else {
                            const fields = this.getNodeParameter('articleFields', i, {}) as IDataObject;
                            article = {
                                body: this.getNodeParameter('body', i, '') as string,
                                subject: fields.subject ?? '',
                                type: fields.type ?? 'note',
                                content_type: fields.contentType ?? 'text/plain',
                                internal: fields.internal ?? true,
                            };
                            if (fields.to) article.to = fields.to;
                            if (fields.cc) article.cc = fields.cc;
                        }
                        const formId = (this.getNodeParameter('formId', i, '') as string).trim() || randomString(32);
                        const result = await req('PUT', draftPath, {
                            body: {
                                form_id: formId,
                                new_article: Object.keys(article).length ? { ...article, ticket_id: ticketId } : article,
                            },
                        });
                        returnData.push({ json: result as IDataObject, pairedItem: { item: i } });
                    } else if (operation === 'send') {
                        const result = await req('GET', draftPath) as IDataObject;
                        const draftId = result?.shared_draft_id;
                        if (typeof draftId !== 'number' || !Number.isSafeInteger(draftId) || draftId < 1) {
                            throw new Error(`Ticket ${ticketId} has no shared draft.`);
                        }

                        const draft = ((result.assets as IDataObject)?.TicketSharedDraftZoom as IDataObject)?.[draftId];
                        if (!isJsonObject(draft) || !isJsonObject(draft.new_article)) {
                            throw new Error(`Zammad did not return the article for shared draft ${draftId}.`);
                        }

                        const article = { ...draft.new_article };
                        if (typeof article.body !== 'string') {
                            throw new Error(`Shared draft ${draftId} has no article to send.`);
                        }

                        // The REST response embeds inline images in the body. Zammad imports other files into the form.
                        const formId = randomString(32);
                        await req('POST', `${draftPath}/import_attachments`, { body: { form_id: formId } });
                        delete article.attachments;
                        delete article.sender_id;

                        // Zammad creates the article and consumes the draft in the same ticket update.
                        const updatedTicket = await req('PUT', ticketPath, {
                            body: {
                                article: {
                                    ...article,
                                    type: article.type ?? article.articleType,
                                    content_type: article.content_type ?? article.contentType,
                                    in_reply_to: article.in_reply_to ?? article.inReplyTo,
                                    internal: false,
                                    sender: 'Agent',
                                    ticket_id: ticketId,
                                    form_id: formId,
                                    shared_draft_id: draftId,
                                },
                            },
                        });
                        returnData.push({ json: updatedTicket as IDataObject, pairedItem: { item: i } });
                    }
                }

                // ════════════════════════════════════════════════════════════════════
                //  USER
                // ════════════════════════════════════════════════════════════════════
                else if (resource === 'user') {

                    if (operation === 'get') {
                        const id = this.getNodeParameter('userId', i) as number;
                        const result = await req('GET', `/api/v1/users/${id}`);
                        returnData.push({ json: result as IDataObject, pairedItem: { item: i } });
                    }

                    else if (operation === 'getAll') {
                        const limit = this.getNodeParameter('limit', i, 25) as number;
                        const page = this.getNodeParameter('page', i, 1) as number;
                        const filters = this.getNodeParameter('filters', i, {}) as IDataObject;

                        const result = await req('GET', '/api/v1/users', {
                            qs: { per_page: String(limit), page: String(page) },
                        }) as IDataObject[];

                        let users = result;
                        if (filters.hasPhone) users = users.filter(u => u.phone);
                        if (filters.hasMobile) users = users.filter(u => u.mobile);
                        if (filters.hasEmail) users = users.filter(u => u.email);
                        if (filters.noPhone) users = users.filter(u => !u.phone);
                        if (filters.noMobile) users = users.filter(u => !u.mobile);
                        if (filters.noEmail) users = users.filter(u => !u.email);
                        if (filters.vip === 'yes') users = users.filter(u => u.vip === true);
                        if (filters.vip === 'no') users = users.filter(u => !u.vip);
                        if (filters.country) {
                            const c = (filters.country as string).toLowerCase();
                            users = users.filter(u => (u.country as string || '').toLowerCase().includes(c));
                        }

                        for (const user of users) {
                            returnData.push({ json: user, pairedItem: { item: i } });
                        }
                    }

                    else if (operation === 'search') {
                        const rawQuery = this.getNodeParameter('query', i) as string;
                        const normalizePhone = this.getNodeParameter('normalizePhone', i, false) as boolean;
                        const limit = this.getNodeParameter('searchLimit', i, 25) as number;

                        const query = normalizePhone ? buildPhoneSearchQuery(rawQuery) : rawQuery;
                        const result = await req('GET', '/api/v1/users/search', {
                            qs: { query, limit: String(limit) },
                        });
                        for (const user of result as IDataObject[]) {
                            returnData.push({ json: user, pairedItem: { item: i } });
                        }
                    }

                    else if (operation === 'create') {
                        const firstname = this.getNodeParameter('firstname', i) as string;
                        const lastname = this.getNodeParameter('lastname', i) as string;
                        const email = this.getNodeParameter('email', i) as string;
                        const add = this.getNodeParameter('additionalFields', i, {}) as IDataObject;

                        const body: IDataObject = { firstname, lastname, email };
                        if (add.phone) body.phone = add.phone;
                        if (add.mobile) body.mobile = add.mobile;
                        if (add.organization) body.organization = add.organization;
                        if (add.note) body.note = add.note;
                        if (add.roles) body.roles = [add.roles];

                        const result = await req('POST', '/api/v1/users', { body });
                        returnData.push({ json: result as IDataObject, pairedItem: { item: i } });
                    }

                    else if (operation === 'update') {
                        const id = this.getNodeParameter('userId', i) as number;
                        const fields = this.getNodeParameter('updateFields', i, {}) as IDataObject;

                        const body: IDataObject = {};
                        if (fields.firstname) body.firstname = fields.firstname;
                        if (fields.lastname) body.lastname = fields.lastname;
                        if (fields.email) body.email = fields.email;
                        if (fields.phone) body.phone = fields.phone;
                        if (fields.mobile) body.mobile = fields.mobile;
                        if (fields.organization) body.organization = fields.organization;
                        if (fields.note) body.note = fields.note;

                        const result = await req('PUT', `/api/v1/users/${id}`, { body });
                        returnData.push({ json: result as IDataObject, pairedItem: { item: i } });
                    }
                }

                // ════════════════════════════════════════════════════════════════════
                //  ORGANIZATION
                // ════════════════════════════════════════════════════════════════════
                else if (resource === 'organization') {

                    if (operation === 'get') {
                        const id = this.getNodeParameter('organizationId', i) as number;
                        const result = await req('GET', `/api/v1/organizations/${id}`);
                        returnData.push({ json: result as IDataObject, pairedItem: { item: i } });
                    }

                    else if (operation === 'members') {
                        const id = this.getNodeParameter('organizationId', i) as number;
                        const limit = this.getNodeParameter('membersLimit', i, 100) as number;
                        const result = await req('GET', '/api/v1/users/search', {
                            qs: { query: `organization_id:${id}`, limit: String(limit) },
                        });
                        for (const user of result as IDataObject[]) {
                            returnData.push({ json: user, pairedItem: { item: i } });
                        }
                    }

                    else if (operation === 'getAll') {
                        const limit = this.getNodeParameter('limit', i, 25) as number;
                        const page = this.getNodeParameter('page', i, 1) as number;
                        const nameFilter = this.getNodeParameter('nameFilter', i, '') as string;

                        let orgs: IDataObject[];
                        if (nameFilter) {
                            orgs = await req('GET', '/api/v1/organizations/search', {
                                qs: { query: nameFilter, limit: String(limit) },
                            }) as IDataObject[];
                        } else {
                            orgs = await req('GET', '/api/v1/organizations', {
                                qs: { per_page: String(limit), page: String(page) },
                            }) as IDataObject[];
                        }

                        for (const org of orgs) {
                            returnData.push({ json: org, pairedItem: { item: i } });
                        }
                    }

                    else if (operation === 'search') {
                        const query = this.getNodeParameter('query', i) as string;
                        const limit = this.getNodeParameter('searchLimit', i, 25) as number;
                        const result = await req('GET', '/api/v1/organizations/search', {
                            qs: { query, limit: String(limit) },
                        });
                        for (const org of result as IDataObject[]) {
                            returnData.push({ json: org, pairedItem: { item: i } });
                        }
                    }

                    else if (operation === 'create') {
                        const name = this.getNodeParameter('name', i) as string;
                        const add = this.getNodeParameter('additionalFields', i, {}) as IDataObject;

                        const body: IDataObject = { name };
                        if (add.domain) body.domain = add.domain;
                        if (add.note) body.note = add.note;
                        if (add.domainAssignment !== undefined) body.domain_assignment = add.domainAssignment;
                        if (add.active !== undefined) body.active = add.active;

                        const result = await req('POST', '/api/v1/organizations', { body });
                        returnData.push({ json: result as IDataObject, pairedItem: { item: i } });
                    }

                    else if (operation === 'update') {
                        const id = this.getNodeParameter('organizationId', i) as number;
                        const fields = this.getNodeParameter('updateFields', i, {}) as IDataObject;

                        const body: IDataObject = {};
                        if (fields.name) body.name = fields.name;
                        if (fields.domain) body.domain = fields.domain;
                        if (fields.note) body.note = fields.note;

                        const result = await req('PUT', `/api/v1/organizations/${id}`, { body });
                        returnData.push({ json: result as IDataObject, pairedItem: { item: i } });
                    }
                }

                // ════════════════════════════════════════════════════════════════════
                //  TAG
                // ════════════════════════════════════════════════════════════════════
                else if (resource === 'tag') {

                    if (operation === 'getAll') {
                        const ticketId = this.getNodeParameter('ticketId', i) as number;
                        const result = await req('GET', '/api/v1/tags', {
                            qs: { object: 'Ticket', o_id: String(ticketId) },
                        });
                        returnData.push({ json: result as IDataObject, pairedItem: { item: i } });
                    }

                    else if (operation === 'add') {
                        const ticketId = this.getNodeParameter('ticketId', i) as number;
                        const tag = this.getNodeParameter('tag', i) as string;
                        await req('POST', '/api/v1/tags/add', {
                            body: { object: 'Ticket', o_id: ticketId, item: tag },
                        });
                        returnData.push({ json: { success: true, ticket_id: ticketId, tag }, pairedItem: { item: i } });
                    }

                    else if (operation === 'remove') {
                        const ticketId = this.getNodeParameter('ticketId', i) as number;
                        const tag = this.getNodeParameter('tag', i) as string;
                        await req('DELETE', '/api/v1/tags/remove', {
                            body: { object: 'Ticket', o_id: ticketId, item: tag },
                        });
                        returnData.push({ json: { success: true, ticket_id: ticketId, tag }, pairedItem: { item: i } });
                    }
                }

                // ════════════════════════════════════════════════════════════════════
                //  CUSTOM API CALL
                // ════════════════════════════════════════════════════════════════════
                else if (resource === 'customApiCall') {
                    const method = this.getNodeParameter('httpMethod', i) as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
                    const endpoint = this.getNodeParameter('endpoint', i) as string;

                    // Query-Parameter zusammenbauen
                    const qpRaw = this.getNodeParameter('queryParameters', i, {}) as IDataObject;
                    const qs: IDataObject = {};
                    for (const p of (qpRaw.parameters as IDataObject[] | undefined) ?? []) {
                        if (p.name) qs[p.name as string] = p.value;
                    }

                    // Dedizierte Felder für Ticket-Elasticsearch-Suche
                    if (endpoint === '/api/v1/tickets/search') {
                        const esQuery = this.getNodeParameter('esQuery', i, '*') as string;
                        const esLimit = this.getNodeParameter('esLimit', i, 25) as number;
                        const esSortBy = this.getNodeParameter('esSortBy', i, 'created_at') as string;
                        const esOrderBy = this.getNodeParameter('esOrderBy', i, 'desc') as string;
                        qs.query = esQuery;
                        qs.limit = String(esLimit);
                        qs.sort_by = esSortBy;
                        qs.order_by = esOrderBy;
                    }

                    // Body nur bei POST/PUT/PATCH
                    let body: IDataObject | undefined;
                    if (['POST', 'PUT', 'PATCH'].includes(method)) {
                        const rawBody = this.getNodeParameter('body', i, '{}') as string;
                        try {
                            body = JSON.parse(rawBody) as IDataObject;
                        } catch {
                            throw new NodeOperationError(this.getNode(), 'Body ist kein gültiges JSON', { itemIndex: i });
                        }
                    }

                    const result = await req(method, endpoint, { qs, body });
                    // Ergebnis normalisieren: Array → mehrere Items, Objekt → ein Item
                    if (Array.isArray(result)) {
                        for (const r of result as IDataObject[]) {
                            returnData.push({ json: r, pairedItem: { item: i } });
                        }
                    } else {
                        returnData.push({ json: result as IDataObject, pairedItem: { item: i } });
                    }
                }

            } catch (error) {
                if (this.continueOnFail()) {
                    returnData.push({
                        json: { error: (error as Error).message },
                        pairedItem: { item: i },
                    });
                    continue;
                }
                throw new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
            }
        }

        return [returnData];
    }
}

export class Zammad extends VersionedNodeType {
    constructor() {
        const legacy = new ZammadVersion([1, 1.1]);
        const current = new ZammadVersion(SINGLE_CREDENTIAL_NODE_VERSION);
        super({ 1: legacy, 1.1: legacy, [SINGLE_CREDENTIAL_NODE_VERSION]: current }, { ...current.description });
    }
}
