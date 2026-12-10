# n8n-nodes-zammad-custom

An n8n community node for Zammad tickets, articles, users, organizations, and tags, maintained by Soflane. This project is a fork of [n8n-zammad-extended](https://github.com/ChristianEder1/n8n-zammad-extended), originally credited to supportportal.online.

## Installation

In self-hosted n8n, open **Settings → Community nodes → Install** and enter `n8n-nodes-zammad-custom`. To try a published development release, enter `n8n-nodes-zammad-custom@dev`.

## Credentials

Choose a credential in the Zammad Custom node's credential dropdown. The dropdown supports all four types.

| Credential | Stored type | Where it came from |
| --- | --- | --- |
| Zammad API | `zammadApi` | Original community package |
| Zammad API (Custom Extended) | `zammadCustomExtendedApi` | Token credential for the Custom Extended node |
| Zammad Token Auth API | `zammadTokenAuthApi` | Built-in n8n Zammad credential for an API token |
| Zammad Basic Auth API | `zammadBasicAuthApi` | Built-in n8n Zammad credential for a username and password |

For new fork-specific credentials, choose **Zammad API (Custom Extended)**. You can reuse credentials created with the original community node or the official n8n node by choosing them in the same dropdown.

## Ticket retrieval

**Ticket → Get All (with Filters)** uses Zammad's condition-based search. Zammad applies filters and sorting before the result limit, without requiring Elasticsearch. Status filters match complete status names. **Ticket → Search** uses Elasticsearch for advanced query syntax and full-text search. [Zammad search API](https://docs.zammad.org/en/latest/api/intro.html#condition-based-search)

## Shared drafts

Enable shared drafts for the ticket's Zammad group and use a `ticket.agent` token with read and update access to the ticket.

- **Save Shared Draft** saves the message in the ticket’s **Shared Draft** area. Enter **Ticket ID**, **Message**, and any **Article Fields**. Use **Upload Cache Form ID** for files already staged in Zammad. The output includes `shared_draft_id`.
- **Send Shared Draft** publishes the saved message as a public article on **Ticket ID** and carries over its attachments. Zammad removes the draft as part of the ticket update. The output is the updated ticket.

For an email draft, enter the message in **Message** and set **Type** to **Email** under **Article Fields**. Add **To** and **Subject**. Zammad sends the email through the ticket group’s configured email channel when you run **Send Shared Draft**.

For WhatsApp, choose **WhatsApp** as the article type. Zammad sends it as a reply on the ticket’s existing WhatsApp conversation while the service window is open. [WhatsApp limitations](https://admin-docs.zammad.org/en/latest/channels/whatsapp/limitations.html)

Use **Input Mode → JSON** to supply additional Zammad article fields directly.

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
