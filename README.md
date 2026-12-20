# Claude + Codex Advisory Council

**[Download the council ZIP](https://github.com/kamalyoussef84-droid/codex-claude-brief-review/releases/latest/download/Claude-Codex-Council.zip)** · [دليل التثبيت بالعربي](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/start-ar.html) · [Setup and troubleshooting](#install-the-plugins)

One skill, **joint-review**, for Claude and Cowork. Ask one question. Claude and Codex answer independently, then review each other's answers. Claude gives you a recommendation and explains where they still disagree.

Upload the ZIP directly in [Claude Plugins](https://claude.ai/plugins) under **Add → Upload plugin**. Live use requires a signed-in Codex CLI. If Claude cannot find Codex, the desktop extension is inside the same download.

[**Try the browser demo**](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/#demo) · [**Watch the 20-second replay**](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/#film) · [Read the original replies](docs/live-review.md)

[![Claude and Codex both chose 175 badges. Watch the 20-second replay to see which calculation was wrong.](docs/cross-review.png)](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/#film)

**Try it without an account.** The browser demo replays a recorded review. Change the headcount to check the arithmetic. Live local reviews use your own CLI accounts and can incur charges. [See what gets shared](SECURITY.md).

[Try the advisory council](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/choose.html) · [How replies travel](docs/how-it-works.md) · [Skills.sh](https://skills.sh/kamalyoussef84-droid/codex-claude-brief-review/claude-codex-review)

[![Offline checks](https://github.com/kamalyoussef84-droid/codex-claude-brief-review/actions/workflows/test.yml/badge.svg)](https://github.com/kamalyoussef84-droid/codex-claude-brief-review/actions/workflows/test.yml) [![License MIT](https://img.shields.io/badge/license-MIT-3b8754)](LICENSE) [![Release](https://img.shields.io/github/v/release/kamalyoussef84-droid/codex-claude-brief-review)](https://github.com/kamalyoussef84-droid/codex-claude-brief-review/releases/latest)

### Both said 175. One counted the leftovers wrong.

In a recorded test on a fictional order, both reviewers recommended buying 175 badges. Claude’s explanation put the eight required spares inside the 23 extra badges. In the next round Codex flagged the error. After issuing 144 badges, **31** remain, including eight spares and 23 extra. Claude also withdrew a separate assumption about the staff list.

[Replay the exchange](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/#demo) · [Read all four original replies](docs/live-review.md) · [Check the arithmetic](examples/check-badges.mjs)

## The drawing says 14 mm. The brief says 16 mm.

One line in a [two-page comparison](examples/stand) can change an order. Both Codex and Claude caught the discrepancy in a live test with a fictional brief and an image-only drawing. They also left a different question open. Neither document says whether assembly is included.

| Statement | Codex | Claude | Comparison | Evidence |
|---|---|---|---|---|
| Four pockets per stand are required | Supports | Supports | Agree | Exact wording in the brief |
| The drawing matches the required gap | Contradicts | Contradicts | Agree | 16 mm in the brief, 14 mm in Detail A |
| Three stands fit the budget | Supports | Supports | Agree | 3 × $240 = $720 against $750 |
| Assembly is included | Unclear | Unclear | Open | No explicit term |

**Agreement and evidence are separate.** A quote can match the page and still miss the point. A box on an image shows where a reviewer looked. Verify the callout yourself.

## Install the plugins

### Claude chat and Cowork

**Upgrading from 0.6.0?** Replace the plugin. If you installed the desktop extension, update it from `desktop/Codex-Connector.mcpb` in the same ZIP, even if the old connector still responds. Open a fresh conversation. The preview must mention `session_id` before you start a paid review. An older connector cannot complete the new exchange.

**Codex CLI** — The minimum version we support for the desktop connector is **0.173.0**, the baseline used for the earlier live test. Older versions are unverified. Check `codex --version` and update the CLI if it rejects a required option. The preview only locates the executable.

1. [Download Claude-Codex-Council.zip](https://github.com/kamalyoussef84-droid/codex-claude-brief-review/releases/latest/download/Claude-Codex-Council.zip). Install and sign in to [Codex CLI](https://developers.openai.com/codex/cli/) on the computer running Claude Desktop.
2. Open [Plugins](https://claude.ai/plugins) in Claude. Select **Add → Upload plugin** and choose the ZIP as it is. You should see just **joint-review** in the plugin. Disable your previous copy of this plugin if upgrading from the eight-skill version.
3. In a new conversation type `/joint-review`, select it and ask your question. In a namespaced menu the command is `/peer-review:joint-review`.

> Convene Claude and Codex. We expect 52 guests and want 6 spare seats. Is booking seven tables of eight enough?

**If Claude reports no Codex connection**, extract the same ZIP and install `desktop/Codex-Connector.mcpb` from Claude Desktop under **Settings → Desktop app → Extensions → Manage → Advanced settings → Install extension**. Review its access first. Start a new conversation after it shows **Enabled**. Skip the extension if the plugin server already works and no older extension is enabled.

[Local Cowork](https://claude.com/docs/plugins/platform-support) can load the built-in plugin server with Node.js 22+ and a signed-in Codex CLI. Classic chat skips that server. The [desktop extension](https://claude.com/docs/connectors/custom/add-unlisted) runs with your local permissions and adds zero skills. Claude Desktop can supply its Node runtime. A web-only session needs a connected reviewer or a supplied answer. [Some accounts combine chat and Cowork](https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude).

The desktop connector sends text only. The brief and Claude's answer each have a 32 KiB UTF-8 limit. Select relevant excerpts from large documents. Codex cannot inspect an attached drawing through this tool. The connector requests concise answers of up to 180 words. For per-call control, review the arguments and choose **Allow once** when prompted. The model's authorization flag alone cannot verify permission.

The initial reply includes a one-use session ID. The same connector holds the brief and reply in memory for up to ten minutes. If the connector restarts or the exchange fails, stop and review what completed before authorizing another request.

**Verify the exchange.** Expand the tool activity to see a local preview, an independent Codex answer and a second answer after Codex receives both initial views. Live requests send selected text to OpenAI and may incur charges. See [data sharing](SECURITY.md). The document reports below use the separate CLI engine.

### Local Claude Code or Codex

For a local coding session with the full report engine, install from the marketplace containing this version.

```text
/plugin marketplace add kamalyoussef84-droid/codex-claude-brief-review
/plugin install peer-review@kamal-review-tools
```

In Claude Code use `/peer-review:joint-review`. In local Codex use the same one-skill plugin through its marketplace.

```sh
codex plugin marketplace add kamalyoussef84-droid/codex-claude-brief-review
codex plugin add claude-codex-review@kamal-review-tools
```

In Codex use `$joint-review`. Both local routes require Node.js 22+ and signed-in CLIs for live reviews. The [document setup](#document-setup) enables PDF and image review. The [standalone skill](docs/skill.md) remains a separate installation option for existing CLI users. Install only one route per host.

## Try the example

Open the [drawing report](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/drawing.html) or the [policy and order report](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/operations.html) in your browser. Both use fictional inputs and recorded reviews. For offline use, download the repository and open `docs/index.html`.

**See a reviewer change its mind** — With the [document setup](#document-setup) installed, run the scripted example below. It needs no provider account.

```sh
node relay.mjs showcase
```

Open the printed `review.html` path. Switch to **Independent**, choose **Disagree**, and select Q2. Enlarge the drawing. Switch to **Cross-review** to see the corrected reading. The screenshot shows this scripted example. The recorded run above reached the same final verdicts without an initial disagreement.

**Only have Node?** Run `node relay.mjs demo` for a scripted [badge order](examples/badges.md). Read the [live exchange](docs/live-review.md) and run `node examples/check-badges.mjs` to verify its arithmetic.

## Document setup

Use [Node.js 22+](https://nodejs.org/en/download) and Python 3.12. From the repository root, run the commands for your operating system.

<details open>
<summary>Windows · PowerShell</summary>

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:RELAY_PYTHON = (Resolve-Path .\.venv\Scripts\python.exe).Path
node relay.mjs showcase
```

</details>

<details>
<summary>Linux or macOS</summary>

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
export RELAY_PYTHON="$PWD/.venv/bin/python"
node relay.mjs showcase
```

</details>

Set `RELAY_PYTHON` again in a new shell, or activate the virtual environment. The two Python packages handle local document rendering. Short text discussions use Node alone.

## Review your own files

### 1. Inspect what would be sent

```sh
node relay.mjs review examples/stand/brief.pdf examples/stand/scan.pdf --checks examples/stand/checks.txt
```

Open the local preview. Check every selected page and its extracted text. Click **Select detail** and drag over a small drawing label to generate a `--focus` option. Previewing sends nothing.

### 2. Add the detail and check the result

```sh
node relay.mjs review examples/stand/brief.pdf examples/stand/scan.pdf --checks examples/stand/checks.txt --focus D2P1:60,45,29,16
```

This adds an enlarged region of file 2, page 1. **The full page is still included.** For a large sheet, use `--tiles` to add four overlapping views. Export native CAD drawings to PDF or a supported image first.

### 3. Run both reviewers when sharing is authorized

Install and sign in to [Codex CLI](https://developers.openai.com/codex/cli/) and [Claude Code](https://code.claude.com/docs/en/overview). The version check does not test account access or quota.

```sh
node relay.mjs doctor
node relay.mjs review examples/stand/brief.pdf examples/stand/scan.pdf --checks examples/stand/checks.txt --focus D2P1:60,45,29,16 --live
```

**Live runs send selected content to both providers and can consume paid usage.** The example makes four CLI calls. Omitting `--checks` adds two calls for the reviewers to propose checks. Later rounds share prior answers between providers. See [SECURITY.md](SECURITY.md) before using private files.

### 4. Inspect the evidence

Each run gets its own directory under `runs/`. Select a statement to see quotes and image regions. Click a citation to inspect the source. Filter by **Disagree**, **Open** or **Changed**. Print the current selection with its evidence or use the exports.

| File | What it contains |
|---|---|
| `review.html` | Self-contained report with filters, round history, source viewer and print layout |
| `review.csv` | Latest comparison with evidence, reviewer changes and a file key |
| `review.md` | Every comparison round and a local image index |
| `review.json` | Source hashes, pages, view coordinates, raw answers and structured findings |

## Beyond drawings

Try a shipping policy against an order export. Order A17 has 12 units and a $9 shipping fee. Does the policy allow it?

Open [docs/operations.html](docs/operations.html) locally for a second recorded review. The reviewers generated six statements from the policy and the CSV, found the fee discrepancy and left the collection policy open. This example used `--rounds 0` without a checklist. The command below previews a shorter checklist you can edit.

```sh
node relay.mjs review examples/operations/terms.md examples/operations/orders.csv --checks examples/operations/checks.txt
```

| Task | Files | Example statement |
|---|---|---|
| Procurement | Quote PDF and bill of quantities CSV | The quoted price covers every line item. |
| Product QA | Screenshot and release criteria | The checkout shows the shipping fee before payment. |
| Operations | Policy and order export | Order A17 qualifies for free shipping. |
| Research | Paper and summary | The sample size in the summary matches Table 2. |
| Engineering | Specification and drawing PDFs | Detail A agrees with the required clearance. |

Write up to ten short statements in a UTF-8 text file. For an exploratory review, omit `--checks` and inspect the proposed statements in the report. For a single text question, try `node relay.mjs discuss examples/badges.md` or `node relay.mjs ask claude examples/badges.md`. Both preview the plan until you add `--live`.

## How it works

Both reviewers see the same statements and sources. They answer independently. The host saves both answers before either reviewer sees the pair. Each later round uses the same completed pair from the preceding round. The report compares verdicts by statement ID and checks quotations against the cited page. No tie-breaking model chooses a winner.

Use `--rounds 0` for independent document reviews only. The default is one cross-review. Runs stop on a failed call and retain partial results. There are no automatic retries. [Document protocol and limits](docs/document-review.md) · [How the short brief workflow works](docs/how-it-works.md)

## Development

Build the release with `python scripts/build-council.py`. The uploadable ZIP is written to `dist/`. The build uses only the Python standard library.

```sh
node --test
node examples/check-badges.mjs
node relay.mjs review --help
```

Offline tests cover both adapters, review ordering, document parsing, scan handling, report rendering and failure cases. [CI](.github/workflows/test.yml) targets Node 22 and 24 on Windows, macOS and Linux. See [CONTRIBUTING.md](CONTRIBUTING.md). Use synthetic examples in issues.

## Related work

Multi-agent debate has been studied in [Du et al. (2023)](https://arxiv.org/abs/2305.14325). Related projects include [OpenAI's Codex plugin for Claude Code](https://github.com/openai/codex-plugin-cc), [codex-debate](https://github.com/octanevz/codex-debate) and [a file-based dual review skill](https://github.com/Serg2000Mr/claude-codex-review-skill).

Claude + Codex Review is an independent project. Its standalone CLI can run without an MCP server or editor plugin. The project is unaffiliated with OpenAI and Anthropic.

## License

Claude + Codex Review is available under the [MIT License](LICENSE). Keep the copyright and license notice with copies of the software. Claude Code and Codex are separate products with their own terms.
