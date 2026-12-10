# Changelog

## 1.3.0

### Added

- **Shared Draft** lets you save a message on an existing ticket using editor fields or JSON. **Save Shared Draft** returns `shared_draft_id` and accepts an upload cache form ID for staged attachments. **Send Shared Draft** publishes the message as a public article, carries over attachments, and clears the draft in the same ticket update. These operations require shared drafts to be enabled for the ticket's group and a credential with `ticket.agent` access to the ticket.
- **Ticket → Create** and **Update** can load active, editable custom fields from Zammad with the `admin.object` permission. You can also enter fields by API name. Manual entries take precedence when the same field is supplied both ways.
- **Ticket → Update** can add an article in the same request as the ticket changes. Articles support plain text or HTML, internal visibility, and email recipients. Use either **Note** or **Article** in a single update.
- **Article → Add** supports **Chat**, **Fax**, **SMS**, and **WhatsApp**.
- The **Authentication** selector supports n8n's built-in **Zammad Token Auth API** and **Zammad Basic Auth API** credentials alongside the community **Zammad API** credential. The selected credential is used for execution and for loading options from Zammad.
- **Closed**, **New**, and **Pending Reminder** are available in both ticket status filters.

### Changed

- Renamed the node from **Zammad Extended** to **Zammad Custom** and updated its icon. Saved workflows retain the node type `n8n-nodes-zammad-custom.zammadExtended`.
- **Ticket → Get All (with Filters)** uses Zammad's condition-based search and applies filters and sorting on the server before the result limit. This operation works without Elasticsearch. **Ticket → Search** continues to use Elasticsearch for full-text and advanced queries.
- Ticket status filters match complete names, ignoring case. Group filters accept partial names, owner and customer filters match email addresses and logins, and the organization filter matches organization names.
- The **Internal** field for articles clarifies that Zammad can still deliver an email marked internal.

### Fixed

- Ticket results use the ticket ID to break sort ties across pages. Sorting by priority uses Zammad's priority IDs.
- Invalid ticket filter dates produce an error instead of being silently ignored.

### Removed

- Removed the **Zammad API (Soflane)** credential type (`zammadSoflaneApi`). Token authentication is available through **Zammad API** and **Zammad Token Auth API**.
