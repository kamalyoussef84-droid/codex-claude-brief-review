# Claude + Codex Review

**Two independent answers. One automatic exchange.** Give Claude and Codex the same PDF, drawing, CSV or brief. The desktop tool sends both first answers back to both reviewers, then shows what changed and why.

[**Try the browser demo**](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/#demo) · [**Watch the 20-second replay**](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/#film) · [Install the plugins](#install-the-plugins) · [Read the original replies](docs/live-review.md)

[![Claude and Codex both chose 175 badges. Watch the 20-second replay to see which calculation was wrong.](docs/cross-review.png)](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/#film)

**Try it without an account.** The browser demo replays a recorded review. Change the headcount to check the arithmetic. Live reviews use your own CLI accounts and can incur charges. [See what gets shared](SECURITY.md).

[Choose one of eight workflows](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/choose.html) · [How replies travel](docs/how-it-works.md) · [Skills.sh](https://skills.sh/kamalyoussef84-droid/codex-claude-brief-review/claude-codex-review)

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

**Desktop edition** · Choose your local app. Both plugins ship the same eight workflows. [Download the installation bundle](https://github.com/kamalyoussef84-droid/codex-claude-brief-review/releases/download/v0.5.0/claude-codex-plugins-v0.5.0.zip) or install directly below.

The separate [Review Exchange directory source](https://github.com/kamalyoussef84-droid/codex-claude-brief-review/tree/claude-directory) provides the eight workflows as instructions inside Claude. Automatic exchange with Codex and HTML/CSV exports require the desktop edition below.

### Install the Claude Code plugin

Open Claude Code and run these two lines separately.

```text
/plugin marketplace add kamalyoussef84-droid/codex-claude-brief-review
/plugin install peer-review@kamal-review-tools
```

Start a fresh local session or use `/reload-plugins`. Type `/peer-review:` and select a workflow. The original standalone `/claude-codex-review` skill can stay installed. The plugin adds eight namespaced entries.

| Claude Code menu | Purpose |
| --- | --- |
| `/peer-review:ask-claude` | Get a single independent answer from Claude |
| `/peer-review:joint-review` | Compare independent answers and track corrections |
| `/peer-review:ai-debate` | Challenge a decision against its strongest objection |
| `/peer-review:document-review` | Check claims against pages, tables and source text |
| `/peer-review:drawing-review` | Inspect dimensions, callouts and revision conflicts |
| `/peer-review:evidence-report` | Build a claim-by-claim table with source links |
| `/peer-review:second-opinion` | Check an existing answer for overlooked assumptions |
| `/peer-review:brainstorm-together` | Generate alternatives and choose a small experiment |

Try `/peer-review:drawing-review Run the offline drawing demo.` This uses fictional files and scripted reviewer replies. For mouse selection, open the [review picker](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/choose.html), choose **Claude Code**, click a card and paste the request into your local session.

For the ZIP installation, extract the bundle and add its inner `claude-codex-review` folder as a local marketplace with `/plugin marketplace add ./claude-codex-review` from the extraction directory. Then install the same plugin as above. Keep the hidden marketplace directories intact.

**Ask Claude** requests a separate Claude review even inside Claude Code. **Joint Review** uses both signed-in CLIs. See [document setup](#document-setup) for the renderer and [data flow](SECURITY.md) before sharing files. These steps target local Claude Code sessions.

### Install the Codex plugin

[Open the review picker](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/choose.html) · [Inspect the plugin](plugins/claude-codex-review) · [View the marketplace](.agents/plugins/marketplace.json)

In Codex, add **kamalyoussef84-droid/codex-claude-brief-review** as a Git marketplace if your Plugins view offers that option. Select **Kamal Review Tools → Claude + Codex Review** and install. You can also install from a terminal with a recent Codex CLI.

```sh
codex plugin marketplace add kamalyoussef84-droid/codex-claude-brief-review
codex plugin add claude-codex-review@kamal-review-tools
```

Start a fresh local Codex chat. Choose a skill in the composer or click a card in the [review picker](https://kamalyoussef84-droid.github.io/codex-claude-brief-review/choose.html) and paste the request. Attach the material you intend to share. The picker also works offline if you save [choose.html](docs/choose.html). Selecting a card copies text only.

| Choose | What you get |
| --- | --- |
| **Ask Claude** | Get a single independent answer from Claude |
| **Joint Review** | Compare independent answers and track corrections |
| **AI Debate** | Challenge a decision against its strongest objection |
| **Document Review** | Check claims against pages, tables and source text |
| **Drawing Review** | Inspect dimensions, callouts and revision conflicts |
| **Evidence Report** | Build a claim-by-claim table with source links |
| **Second Opinion** | Check an existing answer for overlooked assumptions |
| **Brainstorm Together** | Generate alternatives and choose a small experiment |

**Before a live run** install Node.js 22+, sign in to each requested CLI and follow [document setup](#document-setup) for PDF or image work. Account charges may apply. With two reviewers, both providers receive the selected material and each other’s replies. For a local test ask for the scripted drawing demo. The plugin runs locally and includes no background services or automatic uploads.

The marketplace is distributed through this repository. For a single general-purpose skill, use the standalone package below.

## Install the skill

For Claude Code and Codex together, run this in your project folder with Node.js 22+ and npm. Inspect the [skill source](skills/claude-codex-review) and the [Skills CLI](https://github.com/vercel-labs/skills) first.

```sh
npx skills add https://github.com/kamalyoussef84-droid/codex-claude-brief-review/tree/main/skills/claude-codex-review -a claude-code -a codex
```

This installs the skill in the project. Choose one installation method per host. The ZIP and pinned installer below are alternatives.

[Download the skill ZIP](https://github.com/kamalyoussef84-droid/codex-claude-brief-review/releases/download/v0.5.0/claude-codex-review.zip) · [Inspect the skill](skills/claude-codex-review/SKILL.md) · [Installation and troubleshooting](docs/skill.md)

**Codex** · Paste this request into Codex with the built-in skill installer available.

```text
Use $skill-installer to install https://github.com/kamalyoussef84-droid/codex-claude-brief-review/tree/v0.5.0/skills/claude-codex-review
```

**Claude Code** · Extract the ZIP and copy the entire `claude-codex-review` folder into `~/.claude/skills/`. Keep `SKILL.md`, `agents/` and `scripts/` together.

Start a new session and try the offline text demo with Node.js 22 or later.

| App | Prompt |
|---|---|
| Codex | `$claude-codex-review Run the offline text demo. No live calls.` |
| Claude Code | `/claude-codex-review Run the offline text demo. No live calls.` |

Document reviews also require [two Python packages](docs/skill.md#enable-pdfs-and-images). Live reviews use the selected CLI accounts and may incur charges. Review [what is shared](SECURITY.md) before sending files.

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

```sh
node --test
node examples/check-badges.mjs
node relay.mjs review --help
```

Offline tests cover both adapters, review ordering, document parsing, scan handling, report rendering and failure cases. [CI](.github/workflows/test.yml) targets Node 22 and 24 on Windows, macOS and Linux. See [CONTRIBUTING.md](CONTRIBUTING.md). Use synthetic examples in issues.

## Related work

Multi-agent debate has been studied in [Du et al. (2023)](https://arxiv.org/abs/2305.14325). Related projects include [OpenAI's Codex plugin for Claude Code](https://github.com/openai/codex-plugin-cc), [codex-debate](https://github.com/octanevz/codex-debate) and [a file-based dual review skill](https://github.com/Serg2000Mr/claude-codex-review-skill).

Claude + Codex Review is an independent project. It requires no MCP server or editor plugin and is unaffiliated with OpenAI and Anthropic.

## License

Claude + Codex Review is available under the [MIT License](LICENSE). Keep the copyright and license notice with copies of the software. Claude Code and Codex are separate products with their own terms.
