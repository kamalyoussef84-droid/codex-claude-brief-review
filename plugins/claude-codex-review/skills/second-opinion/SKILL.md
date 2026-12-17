---
name: second-opinion
description: "Check an existing answer for overlooked assumptions. Use when the user selects Second Opinion in Claude + Codex Review."
---

# Second Opinion

Read [the shared run guide](../../GUIDE.md) before starting. Resolve it relative to this file. In Claude Code the guide is at `${CLAUDE_PLUGIN_ROOT}/GUIDE.md`. For an explicit offline demo, follow the demo route in the guide. If the subject is missing, ask for the question or file. A menu selection alone does not authorize sending files.

Include the existing answer, original task and relevant evidence. Ask Claude to assess the answer independently. If evaluating Claude’s own answer, use Codex instead only if explicitly authorized. Recalculate key figures and separate verified corrections from alternative judgment.

Use the bundled launcher with `ask claude BRIEF`. Replace placeholders with separate quoted paths. Preview before live use and follow the guide’s sharing limits. Return results in the user’s language.
