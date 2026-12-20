# Review Exchange

Use **joint-review** to compare Claude's recommendation with a Codex answer you paste into the conversation. This directory edition contains one skill. It runs entirely in the conversation and has no connector. It cannot contact Codex automatically.

## Try one question

1. Select **joint-review** and ask, “We need delivery within four days. Offer A costs 840 and arrives in six days. Offer B costs 913 and arrives in four days. Which offer qualifies?”
2. Claude records its recommendation and gives you a neutral brief. If you want an independent answer, check the text before sharing it with Codex yourself. Paste its reply back into Claude.
3. Review the comparison. For one exchange, take the follow-up with both opinions to Codex and paste its response back. Claude identifies what changed, any remaining disagreement and the evidence behind the recommendation.

B meets the deadline exactly. A is cheaper but arrives two days late. If no Codex answer is available, expect an incomplete review.

## Two more examples

- **Check capacity.** “We have seven tables of eight seats for 52 guests and six spare places. I was told seven tables are enough. Check the numbers.” The plan is two seats short.
- **Test an assumption.** “Compare these sample opinions. One says three stands at $240 fit a $750 budget. The other says delivery is unknown. Could both be right?” The margin before delivery is $30. The delivered cost is unresolved.

## Version 0.6.1

One advisory council replaces eight workflows. This edition uses text you choose to share manually. The separate [desktop project](https://github.com/kamalyoussef84-droid/codex-claude-brief-review) supports a live exchange through a local connector and a signed-in Codex CLI. Those components are outside this directory package.

[Privacy](PRIVACY.md) · [Support](https://github.com/kamalyoussef84-droid/codex-claude-brief-review/issues) · [MIT license](LICENSE)
