# Review Exchange privacy policy

Effective December 20, 2026. This policy covers version 0.6.1 of the directory plugin by Kamal Youssef. This version adds an optional live review with Codex through a local MCP server. Earlier instruction-only releases did not include that server.

## What is shared

Claude processes the question and answers in your conversation under your account settings and [Anthropic's privacy policy](https://www.anthropic.com/legal/privacy). Provide only text you are authorized to share. Remove credentials, personal details and sensitive or unnecessary data. The plugin does not require access to files, conversation history or memory.

When you request and approve a live consultation, the local server starts your installed Codex CLI. The first request sends the chosen brief and review instructions to OpenAI. The second sends that brief with the two initial opinions for comparison. Codex replies return to Claude. Provider processing, account logs and retention follow your account settings and the relevant provider policies, including [OpenAI's privacy policy](https://openai.com/policies/privacy-policy/). Requests may count toward usage or charges. A local preview locates the executable without contacting Codex. A manual comparison does not send data to Codex.

## Local processing and retention

The local connector runs with your user permissions. It uses your CLI's existing authentication, requests a read-only ephemeral session and receives the reply via a temporary file it attempts to remove after the call. No credentials are requested in tool arguments. The connector stores up to 32 pending briefs and Codex replies in process memory for at most ten minutes. A valid exchange consumes the matching entry before execution. Restarting clears all pending entries. The connector keeps no transcript database. The conversation and provider records may persist separately. Manage them with the respective providers.

The publisher operates no relay or analytics service, receives no consultation content through the plugin and does not sell user data. For support or privacy questions, [open an issue](https://github.com/kamalyoussef84-droid/codex-claude-brief-review/issues) without any private content. GitHub issues are public and subject to [GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
