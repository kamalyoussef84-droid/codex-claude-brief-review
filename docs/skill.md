# Claude + Codex Review

**Claude Desktop or Cowork** — [Download the one-skill council ZIP](https://github.com/kamalyoussef84-droid/codex-claude-brief-review/releases/latest/download/Claude-Codex-Council.zip) and [follow the installation guide](../README.md#install-the-plugins). If upgrading from 0.6.0, replace both the plugin and any installed desktop extension. [دليل التحديث بالعربي](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/start-ar.html)

## Standalone skill for Claude Code and Codex

Choose a single installation method per host. If you already use the marketplace plugin, update it there and skip this standalone installation.

Use one skill to ask the other reviewer for a second opinion or compare two independent reviews. Install it once per assistant. The portable folder contains the Brief Review engine and fictional examples. It does not need a running server or a second open chat.

[View the current standalone skill](../skills/claude-codex-review) · [Privacy and data flow](../SECURITY.md)

## Install in a project

[View the skill on Skills.sh](https://skills.sh/kamalyoussef84-droid/codex-claude-brief-review/claude-codex-review)

From a project folder with Node.js 22+ and npm, use the [Skills CLI](https://github.com/vercel-labs/skills) to install for both hosts.

```sh
npx skills add https://github.com/kamalyoussef84-droid/codex-claude-brief-review/tree/main/skills/claude-codex-review -a claude-code -a codex
```

Restart both sessions. Ask for the offline text demo in each host. Use the personal installation below instead if you want the skill across projects.

## Choose an installation

**Codex** · If the built-in installer is available, paste this in a conversation.

```text
Use $skill-installer to install https://github.com/kamalyoussef84-droid/codex-claude-brief-review/tree/main/skills/claude-codex-review
```

**Claude Code or manual Codex installation** · Download the [repository source](https://github.com/kamalyoussef84-droid/codex-claude-brief-review/archive/refs/heads/main.zip) and extract it. From the extracted project, copy only the folder `skills/claude-codex-review` into the appropriate directory. Keep the folder intact. If you installed a previous version under this name, back it up before replacing it.

| Host | Personal skill location | First prompt |
|---|---|---|
| [Claude Code](https://code.claude.com/docs/en/skills) | `~/.claude/skills/claude-codex-review/SKILL.md` | `/claude-codex-review Run the offline text demo.` |
| [Codex](https://learn.chatgpt.com/docs/build-skills) | `~/.agents/skills/claude-codex-review/SKILL.md` | `$claude-codex-review Run the offline text demo.` |

`~` is your home directory. The built-in Codex installer may use `$CODEX_HOME/skills` instead. Install one copy per host to avoid duplicate entries. Start a fresh session if the command is missing. This integration targets the local coding assistants.

The text demo requires [Node.js 22+](https://nodejs.org/en/download). The skill launches the local helper when you request a review. Running either demo needs no reviewer login. Using the host assistant itself may still count toward its own usage.

## Enable PDFs and images

Open a terminal in the extracted or installed `claude-codex-review` directory containing `SKILL.md`. Install the two pinned Python packages into a dedicated environment shared by both hosts. Python 3.12 is the tested version. This step also enables document review of text and CSV files with evidence tables.

**Windows PowerShell**

```powershell
python -m venv "$HOME/.claude-codex-review/.venv"
& "$HOME/.claude-codex-review/.venv/Scripts/python.exe" -m pip install -r scripts/engine/requirements.txt
node scripts/run.mjs doctor
```

**macOS or Linux**

```sh
python3 -m venv "$HOME/.claude-codex-review/.venv"
"$HOME/.claude-codex-review/.venv/bin/python" -m pip install -r scripts/engine/requirements.txt
node scripts/run.mjs doctor
```

The launcher checks `RELAY_PYTHON` first, then an active virtual environment, then this dedicated environment. An explicit `RELAY_PYTHON` must be an absolute executable path. The doctor command reports missing CLIs even when you only want a demo. It checks versions and imports. It does not send a document or validate account access.

## Ask for a review

| Goal | Example prompt |
|---|---|
| See a scripted disagreement | `$claude-codex-review Run the offline drawing demo and show the changed verdict.` |
| Check what would leave the machine | `/claude-codex-review Preview pages 2 and 3 of scope.pdf locally. Do not send them.` |
| Ask Claude from Codex | `$claude-codex-review Ask Claude for one independent review of proposal.md. Check its arithmetic yourself.` |
| Ask Codex from Claude Code | `/claude-codex-review Ask Codex to check the reasoning in brief.md. Explain any disagreements.` |
| Review files together | `$claude-codex-review Have both assistants compare terms.md with orders.csv. Show the evidence for each disputed fee.` |

Install and sign in to the requested [Codex CLI](https://developers.openai.com/codex/cli/) or [Claude Code](https://code.claude.com/docs/en/overview) before a live review. One peer opinion uses one CLI call. A two-reviewer discussion usually uses four. Automatic document claim discovery adds two. See [the document guide](document-review.md) for page selection and limits.

## Inspect the result

Runs default to `.brief-review/` in the active project. Open `review.html`, select a claim and inspect the quoted page or image region. Document runs also include a CSV table. A matching quote confirms text presence only. Always check the conclusion against the source.

Live calls share the selected material with the requested providers. Cross-review shares the previous pair of answers. **A crop includes the full selected page.** Inspect hidden text, document names and the requested scope carefully. Keep the reports private. An ignore file helps avoid accidental commits, but does not protect against other forms of sharing.
