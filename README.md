# Peer Review

Use Claude Code and Codex to check a decision against its source. Both reviewers answer independently. The local launcher automatically passes the replies to both reviewers for a second look. Inspect the changes in an HTML report.

Choose Joint Review, Second Opinion, Ask Claude, AI Debate, Brainstorm Together, Document Review, Drawing Review or Evidence Report. Type `/peer-review:` in Claude Code to see the eight workflows. Try “Run the offline drawing demo” before sharing real material.

Requires Node.js 22+. Document workflows also need Python with the packages in scripts/engine/requirements.txt. Live reviews require the selected CLI accounts and may incur provider charges. Review the local preview first. A live joint review shares selected inputs and reviewer responses with both providers.

[Setup and examples](https://github.com/kamalyoussef84-droid/codex-claude-brief-review#install-the-plugins) · [Run guide](GUIDE.md) · [MIT license](LICENSE)

This distribution branch contains the Claude Code plugin from main at 308d775, including the same eight skill files and engine. Codex-specific interface files are available on main.

Install from the public marketplace in Claude Code.

```text
/plugin install peer-review --marketplace kamalyoussef84-droid/codex-claude-brief-review
```

The directory build bundles the Node.js engine with esbuild 0.25.12 and uses a monochrome copy of the fictional drawing.
