# Security

## Reporting a vulnerability

E-mail **sdk@holoceive.com** with the subject "Security". Include the SDK version, the platform, the steps to
reproduce and what an attacker gains. Please do not open a public issue or request for a vulnerability.

We answer by e-mail. Good-faith research within the rules on https://sdk.holoceive.com/legal is welcome.

## Keys and tokens

- An **SDK key** is not a secret: it ships inside your app or page and works only from the app ID or web host it
  is registered for. Rotate it in the dashboard if needed.
- An **API token** (customer API, command-line tool, MCP server) **is** a secret. Never put it in an app, a web
  page, a repository or a CI log. Revoke it in the dashboard (Account > API tokens) if it leaks.
