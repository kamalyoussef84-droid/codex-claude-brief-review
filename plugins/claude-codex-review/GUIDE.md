# Local advisory council

For the full Claude Code or Codex plugin only. Stay in the user's project. Replace BR with `node "<absolute plugin root>/scripts/run.mjs"`. The root contains this guide, two levels above the skill. Claude Code exposes it as `${CLAUDE_PLUGIN_ROOT}`. Use separate quoted arguments. Require Node.js 22+ and signed-in Codex and Claude Code CLIs. `BR doctor` checks versions and optional rendering dependencies.

For a question, use `BR init` and write just the approved brief to a new UTF-8 Markdown file under the printed directory, at most 32 KiB. Preview with `BR discuss "brief.md"`. For selected documents, use `BR review "file.pdf" --checks "claims.txt"` with 1–10 testable claims, one per line. Select pages with `--pages 1:2,4-5`. Confirm the selected pages, names, images, hidden text, claims, recipients and request count in the preview. Full selected pages accompany crops. Document review requires the Python renderer.

With permission for both providers and the exchange, repeat the previewed command once with `--live`. The usual four paid CLI calls send both first answers to both reviewers. Never expand a one-provider request. No nested review or automatic retry. For an explicit offline demonstration use only `BR demo` and label the results scripted.

Read the printed run's `review.json` and check status and both rounds. Report missing responses and keep any partial results. Link the private `review.html` and any `review.csv` in the user's project. Never publish reports.
