# n8n-nodes-zammad-custom

**Zammad Custom** is a community node for connecting Zammad to self-hosted n8n. Use it to route tickets, update custom fields, prepare replies as shared drafts, and manage users, organizations, and tags.

## Features

- Filter and sort tickets in Zammad before applying a result limit. **Get All (with Filters)** works without Elasticsearch.
- Create and update tickets with custom fields. Add a note or an article as part of a ticket update.
- Save shared drafts and send them as public articles with their attachments.
- Look up and update users and organizations, manage ticket tags, or call the Zammad API directly.

## Installation

1. In your self-hosted n8n instance, open **Settings → Community nodes** and select **Install**.
2. Enter `n8n-nodes-zammad-custom` and install the package.
3. Open a workflow and add **Zammad Custom**.

See the [n8n community node installation guide](https://docs.n8n.io/integrations/community-nodes/installation-and-management/gui-installation/).

## Credentials

In **Authentication**, choose a credential type, then select or create a credential. Enter your Zammad base URL, such as `https://zammad.example.com`, and the credentials for that instance.

| Credential | Authentication |
| --- | --- |
| **Zammad API** | API token using the credential included in this package |
| **Zammad Token Auth API** | API token using n8n's built-in Zammad credential |
| **Zammad Basic Auth API** | Username and password using n8n's built-in Zammad credential, if basic authentication is enabled in Zammad |

See the [Zammad API authentication reference](https://docs.zammad.org/en/latest/api/intro.html#authentication).

## Working with tickets

- Use **Ticket → Get All (with Filters)** for structured criteria such as status, priority, group, assignee, or date. Status filters match complete names and group filters accept partial names. Zammad applies the filters and sorting before the result limit. [Zammad condition-based search](https://docs.zammad.org/en/latest/api/intro.html#condition-based-search)
- Use **Ticket → Search** for full-text search or advanced query syntax. This operation requires Elasticsearch in Zammad.
- In **Ticket → Create** or **Update**, use **Additional Custom Fields** to set fields by API name. With the `admin.object` permission, you can also select active, editable fields from a list.

## Shared drafts

Enable shared drafts for the ticket's Zammad group and use a credential with `ticket.agent` permission and access to read and update the ticket.

1. In **Shared Draft → Save Shared Draft**, enter the **Ticket ID**, **Message**, and any **Article Fields**. Choose **JSON** under **Input Mode** to supply the article directly. Use **Upload Cache Form ID** for files already staged in Zammad. The operation returns `shared_draft_id`.
2. Run **Shared Draft → Send Shared Draft** with the same **Ticket ID**. Zammad publishes the message as a public article, carries over its attachments, and removes the draft. The operation returns the updated ticket.

For email, set **Type** to **Email** and provide **To** and **Subject**. Zammad sends the message through the ticket group's configured email channel. For WhatsApp, choose **WhatsApp** as the type and use a ticket with an existing conversation and an open service window. [Zammad Shared Drafts API](https://docs.zammad.org/en/latest/api/ticket/shared_drafts.html) · [WhatsApp limitations](https://admin-docs.zammad.org/en/latest/channels/whatsapp/limitations.html)

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for user-facing changes by release.

## Development

```sh
npm ci
npm run build
npm test
```

## License

Licensed under the [MIT License](LICENSE). Maintained by Soflane and based on [n8n-zammad-extended](https://github.com/ChristianEder1/n8n-zammad-extended), originally credited to Christianeder1.
