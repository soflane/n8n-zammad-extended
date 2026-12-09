# Zammad Extended (Soflane)

## Installation

Build the archive from the `production` branch.

```sh
npm ci
npm run build
npm pack
```

For self-hosted n8n, copy the archive to the n8n host and install it from the `nodes` directory in the n8n user folder (usually `~/.n8n/nodes`).

```sh
npm install /absolute/path/to/n8n-nodes-zammad-extended-soflane-1.1.10.tgz
```

Restart n8n and search for **Zammad Extended (Soflane)** in the editor. To switch an existing workflow from the upstream package, replace its Zammad Extended node and select a credential for the new node. You can reuse an existing built-in Zammad credential.

## Authentication

Choose a credential type in **Authentication** on the **Zammad Extended (Soflane)** node.

- **Zammad API (Soflane)** is the default. Enter your Zammad base URL and API token.
- **Zammad Token Auth API** reuses the built-in n8n Zammad access token credential.
- **Zammad Basic Auth API** reuses the built-in n8n Zammad email and password credential.

The official credentials use their own **Base URL** and **Ignore SSL Issues** settings. See the [n8n Zammad credential documentation](https://docs.n8n.io/integrations/builtin/credentials/zammad).

## Shared Drafts

Choose **Shared Draft** in the **Zammad Extended (Soflane)** node. Use an agent API token with update access to the ticket and enable shared drafts for its group.

- **Save Shared Draft** creates or replaces the shared draft for **Ticket ID**. Enter the article in **New Article (JSON)** and any pending ticket changes in **Ticket Attributes (JSON)**. To include files already staged in Zammad, supply their **Upload Cache Form ID**. The output includes `shared_draft_id`.
- **Send Shared Draft** publishes the article currently saved for **Ticket ID**, carries over its attachments, and applies its ticket changes. Zammad removes the draft as part of the ticket update. The output is the updated ticket.

For example, set **New Article (JSON)** to save an outgoing email with the intended subject, recipient, and complete message body, including any signature.

```json
{
  "type": "email",
  "to": "customer@example.com",
  "subject": "Update on your request",
  "body": "We have resolved the issue.",
  "content_type": "text/plain",
  "internal": false
}
```

See the [Zammad Shared Drafts API](https://docs.zammad.org/en/latest/api/ticket/shared_drafts.html).
