# n8n-nodes-zammad-custom

An n8n community node for Zammad tickets, articles, users, organizations, and tags, maintained by Soflane. This project is a fork of [n8n-zammad-extended](https://github.com/ChristianEder1/n8n-zammad-extended), originally credited to supportportal.online.

## Installation

In self-hosted n8n, open **Settings → Community nodes → Install** and enter `n8n-nodes-zammad-custom`. To try a published development release, enter `n8n-nodes-zammad-custom@dev`.

## Credentials and workflow migration

Choose a credential in the Zammad Custom node's credential dropdown. Node version `1.2` offers all four types in the same dropdown. Versions `1` and `1.1` keep their credential settings so saved workflows can continue to use their existing connection.

| Credential | Stored type | Where it came from |
| --- | --- | --- |
| Zammad API | `zammadApi` | Original community package |
| Zammad API (Custom Extended) | `zammadCustomExtendedApi` | Token credential for the Custom Extended node |
| Zammad Token Auth API | `zammadTokenAuthApi` | Built-in n8n Zammad credential for an API token |
| Zammad Basic Auth API | `zammadBasicAuthApi` | Built-in n8n Zammad credential for a username and password |

For new fork-specific credentials, choose **Zammad API (Custom Extended)**. When updating an existing node to version `1.2`, select the existing credential by name in the dropdown. To update through workflow JSON, set `typeVersion` to `1.2` and `parameters.authentication` to the stored type in the table. Keep the existing credential reference.

For an existing workflow, back it up and replace the old Zammad node type with `n8n-nodes-zammad-custom.zammadExtended`. For a JSON migration, replace only the node's `type` value when it is `n8n-nodes-zammad-extended.zammadExtended` or `n8n-nodes-zammad-extended-soflane.zammadExtended`. Keep the node's name, parameters, and credential reference. Check the migrated workflow on the same n8n instance before activating it, since credential IDs refer to entries on that instance.

Version 1.2.0 includes the English interface. Shared-draft operations from the earlier Soflane production build are available starting with prerelease `1.3.0-dev.3`.

## Ticket retrieval

**Ticket → Get All (with Filters)** uses Zammad's condition-based search. Zammad applies filters and sorting before the result limit, without requiring Elasticsearch. Status filters match complete status names. **Ticket → Search** uses Elasticsearch for advanced query syntax and full-text search. [Zammad search API](https://docs.zammad.org/en/latest/api/intro.html#condition-based-search)

## Shared drafts

Enable shared drafts for the ticket's Zammad group and use a `ticket.agent` token with read and update access to the ticket.

- **Save Shared Draft** saves the message in the ticket’s **Shared Draft** area. Enter **Ticket ID**, **Message**, and any **Article Fields**. Use **Upload Cache Form ID** for files already staged in Zammad. The output includes `shared_draft_id`.
- **Send Shared Draft** publishes the saved message as a public article on **Ticket ID** and carries over its attachments. Zammad removes the draft as part of the ticket update. The output is the updated ticket.

For an email draft, enter the message in **Message** and set **Type** to **Email** under **Article Fields**. Add **To** and **Subject**. Zammad sends the email through the ticket group’s configured email channel when you run **Send Shared Draft**.

For WhatsApp, choose **WhatsApp** as the article type. Zammad sends it as a reply on the ticket’s existing WhatsApp conversation while the service window is open. [WhatsApp limitations](https://admin-docs.zammad.org/en/latest/channels/whatsapp/limitations.html)

Use **Input Mode → JSON** to supply additional Zammad article fields directly. Workflows using version 1 of the node keep their **New Article (JSON)** parameter.

See the [Zammad Shared Drafts API](https://docs.zammad.org/en/latest/api/ticket/shared_drafts.html).

## Development

```sh
npm ci
npm run build
npm test
```

## Publishing

GitHub Actions builds and tests the package. Changes to `package.json`'s version on `main` trigger publication of an unpublished version. Stable versions use `latest` and prereleases use `dev`.

For the first release, download and extract the `npm-package` artifact from the release commit's Actions run. Authenticate with `npm login` using an npm account with two-factor authentication, then publish the tested tarball with `npm publish ./n8n-nodes-zammad-custom-1.2.0.tgz --access public --tag latest`.

Once the package exists, add a GitHub Actions trusted publisher in the package's npm settings for `soflane/n8n-zammad-extended`, workflow file `publish.yml`, with direct `npm publish` enabled. Complete the first OIDC publish within two days of adding the configuration. Secrets are unnecessary for subsequent publishes.

## License

[MIT](LICENSE)
