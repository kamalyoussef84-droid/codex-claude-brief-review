---
name: ai-debate
description: "Challenge a decision against its strongest objection. Use when the user selects AI Debate in Claude + Codex Review."
---

# AI Debate

Read [the shared run guide](../../GUIDE.md) before starting. Resolve it relative to this file. In Claude Code the guide is at `${CLAUDE_PLUGIN_ROOT}/GUIDE.md`. For an explicit offline demo, follow the demo route in the guide. If the subject is missing, ask for the question or file. A menu selection alone does not authorize sending files.

State the decision, alternatives and criteria without favoring one. Trace the strongest argument on each side, how each reviewer responded, and which missing fact could reverse the recommendation. Do not force disagreement.

Use the bundled launcher with `discuss BRIEF --style debate`. Replace placeholders with separate quoted paths. Preview before live use and follow the guide’s sharing limits. Return results in the user’s language.
