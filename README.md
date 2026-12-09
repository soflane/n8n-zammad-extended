# n8n-zammad-extended

## Authentication

Choose a credential type in **Authentication** on the **Zammad Extended** node.

- **Zammad API** uses this package's API token credential. Existing workflows keep using this option by default.
- **Zammad Token Auth API** reuses the built-in n8n Zammad access token credential.
- **Zammad Basic Auth API** reuses the built-in n8n Zammad email and password credential.

The official credentials use their own **Base URL** and **Ignore SSL Issues** settings. See the [n8n Zammad credential documentation](https://docs.n8n.io/integrations/builtin/credentials/zammad).
