# Review Exchange

One advisory council skill, **joint-review**, compares Claude and Codex recommendations. Claude records its first view, asks Codex for an independent answer, then checks both views in one exchange. The report states what changed and what remains uncertain.

## Use the council

Select `joint-review` and provide a short question in the conversation. Choose exactly which text to share. For live exchange, use a local session that supports the plugin's MCP server with Node.js 22+ and a signed-in Codex CLI (supported baseline 0.173.0). Each live review makes two requests to OpenAI using your account and may consume paid quota. Review the proposed text and permissions. Choose **Allow once** when prompted.

A preview checks whether the CLI can be located. It does not test sign-in or quota. If no compatible connection is available, supply a genuine Codex reply for a labeled manual comparison. The skill reports an incomplete council if a reviewer is missing. The server accepts text only. A chat without a local connection cannot start the CLI.

## Try three fictional questions

- **Deadline** — “Compare these two offers with Codex. We need delivery within four days. A costs 840 and takes six days. B costs 913 and takes four. Which offer qualifies? I authorize this text and both opinions for one exchange.” The result should exclude A and identify that B has no schedule margin.
- **Quantity** — “Ask the council whether seven tables of eight seats are enough for 52 guests and six spare seats. Share this question and the two initial opinions with Codex once.” The result should identify two missing seats.
- **Uncertainty** — “Compare these supplied opinions only. Claude says three stands at $240 fit a $750 budget. Codex says delivery is unknown. Could both be right? Do not contact a provider.” The available margin is $30, and the delivered cost is unresolved.

## Version 0.6.1

This release replaces eight earlier workflows with one council. It adds the local `consult_codex` tool. The tool retains the first reply in process memory for up to ten minutes. A single exchange requires the original question and the matching one-use session identifier. After a restart or a failed exchange, verify what completed before starting again. Each input text field is limited to 32 KiB in UTF-8.

[Privacy and data flow](PRIVACY.md) · [Support](https://github.com/kamalyoussef84-droid/codex-claude-brief-review/issues) · [MIT license](LICENSE)
