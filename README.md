# n8n-nodes-zammad-custom

An n8n community node for Zammad tickets, articles, users, organizations, and tags, maintained by Soflane. This project is a fork of [n8n-zammad-extended](https://github.com/ChristianEder1/n8n-zammad-extended), originally credited to supportportal.online.

## Installation

In self-hosted n8n, open **Settings → Community nodes → Install** and enter `n8n-nodes-zammad-custom`. To try a published development release, enter `n8n-nodes-zammad-custom@dev`.

## Credentials and workflow migration

Choose the authentication method for each Zammad node. Workflows using either older credential type can keep the credential already linked to the node.

| Credential | Stored type | Where it came from |
| --- | --- | --- |
| Zammad API | `zammadApi` | Original community package |
| Zammad API (Custom Extended) | `zammadCustomExtendedApi` | Token credential for the Custom Extended node |
| Zammad API (Soflane, legacy) | `zammadSoflaneApi` | Compatibility for credentials saved under the former type |
| Zammad Token Auth API | `zammadTokenAuthApi` | Built-in n8n Zammad credential for an API token |
| Zammad Basic Auth API | `zammadBasicAuthApi` | Built-in n8n Zammad credential for a username and password |

For new fork-specific credentials, choose **Zammad API (Custom Extended)**. The default **Zammad API (existing credentials)** option uses whichever supported community credential is already linked to the node.

For an existing workflow, back it up and replace the old Zammad node type with `n8n-nodes-zammad-custom.zammadExtended`. For a JSON migration, replace only the node's `type` value when it is `n8n-nodes-zammad-extended.zammadExtended` or `n8n-nodes-zammad-extended-soflane.zammadExtended`. Keep the node's name, parameters, and credential reference. Check the migrated workflow on the same n8n instance before activating it, since credential IDs refer to entries on that instance.

Version 1.2.0 includes the English interface. Workflows using shared-draft operations from the earlier Soflane production build should stay on that build until those operations are available in a release of this package.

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
