---
name: evidence-report
description: "Build a claim-by-claim table with source links. Use when the user selects Evidence Report in Claude + Codex Review."
---

# Evidence Report

Read [the shared run guide](../../GUIDE.md) before starting. Resolve it relative to this file. In Claude Code the guide is at `${CLAUDE_PLUGIN_ROOT}/GUIDE.md`. For an explicit offline demo, follow the demo route in the guide. If the subject is missing, ask for the question or file. A menu selection alone does not authorize sending files.

Create a UTF-8 checklist of 1 to 10 testable statements, one per line. Split larger sets only with approval for extra calls. Deliver claim, both findings, evidence locator, status and unresolved question. Verify that each cited source supports the claim. If given a completed review.json for reporting only, summarize it locally without new calls.

Use the bundled launcher with `review FILES --checks CHECKLIST`. Replace placeholders with separate quoted paths. Preview before live use and follow the guide’s sharing limits. Return results in the user’s language.
