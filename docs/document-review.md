# Document review

[Return to the README](../README.md) · [Data handling](../SECURITY.md) · [Short text discussions](how-it-works.md)

## Decide what to check

Use a checklist if the decision depends on specific facts. Write one testable statement per line in a UTF-8 .txt or .md file. Include the unit, revision and scope when relevant. Each line gets a stable ID for that run. The reviewers must return exactly one finding for every ID.

```text
Drawing K-02 specifies the edge gap required by brief K-01 revision B.
Three stands at the quoted price fit the stated production budget.
The quoted price includes on-site assembly.
```

For an exploratory review, leave out `--checks`. Each reviewer proposes one to three statements independently. The host merges exact duplicates after Unicode and whitespace normalization. Similar claims with different wording can remain separate. Both reviewers then assess the same list. Discovery can miss a critical issue. Provide your own checklist for repeatable comparisons.

## Select the source material

```sh
node relay.mjs review private/spec.pdf private/sheet.pdf --pages 1:2,5-6 --pages 2:1 --focus D2P1:60,45,29,16 --checks private/checks.txt
```

| Option | Meaning |
|---|---|
| `--pages 1:2,5-6` | Physical pages 2, 5 and 6 from the first file. Repeat once for each file that needs a selection. Unspecified files use every page. |
| `--tiles` | Four overlapping quadrants plus the overview for every selected visual page. |
| `--focus D2P1:60,45,29,16` | Render an extra detail on file 2, page 1. Percentages mean left, top, width and height from the upper left. Repeat as needed. |
| `--checks FILE` | One to ten distinct claims, up to 400 characters each, file up to 16 KiB. |
| `--rounds N` | Number of cross-reviews after the independent round, from 0 to 3. Default 1. |
| `--timeout N` | Seconds per live call, from 5 to 900. Default 180. |
| `--out DIR` | Parent directory of a new run. Defaults to `runs/` inside the repository. |
| `--live` | Send the packet to both reviewers. Otherwise only render a local preview. |

In the preview, click **Select detail** on a full page and drag around a label. Copy the generated option into the next command. Check the resulting image before sending. A selection always includes the full page, its extracted text and the extra detail. Neither a focus box nor a page crop conceals sensitive information.

### What a page ID means

- `D2P1` is the first physical page of the second input file. Printed sheet numbers may differ.
- `D2P1T1` through `T4` are overlapping quadrants, ordered top left, top right, bottom left, bottom right. Each covers 54% of the width and height.
- `D2P1F1` is the first explicit focus region on that page.
- `[16,47,46,24]` on a citation means 16% from the left, 47% from the top, 46% wide and 24% high **within the cited view**. The view itself has a page-relative region in `pack.views`.

Each source and each rendered PNG has a SHA-256 digest. The host checks each rendered view against its recorded digest before a live call. Repeated input files with identical bytes are rejected. Multiple views can still show the same feature, and alternative revisions can describe the same object. Check identity and revision before adding quantities.

## What the reviewers receive

1. The renderer extracts text and renders the selected pages to PNG. Scans with no extracted text are flagged as image only. There is no local OCR step. Small labels may be illegible, particularly on large sheets.
2. Codex CLI receives the prompt and ordered PNG files. Claude Code receives the prompt and the corresponding image blocks. Both receive the same selected page text, image order, filenames, page identifiers and checks. The adapter [requests restricted tool access](../lib/providers.mjs).
3. Independent findings are collected sequentially. The second reviewer has no access to the first review through this protocol. On each cross-review, the host supplies the original packet and the **completed previous pair** to each reviewer, labeled as self and peer. Each call starts a fresh CLI process.
4. The host validates the response structure and computes comparison and evidence labels. It stores each pass. A malformed response, missing check, timeout or failed process stops the run. Completed results remain available. Invalid final replies that reach the parser are saved in `review.json` for investigation.

| Cross-reviews | Given checklist | Generated checklist |
|---:|---:|---:|
| 0 | 2 calls | 4 calls |
| 1 | 4 calls | 6 calls |
| 2 | 6 calls | 8 calls |
| 3 | 8 calls | 10 calls |

These are CLI invocations. Providers can charge by usage, and an invocation may involve multiple internal requests. Repeating a live command starts another paid run when applicable.

## Read the comparison

| Result | Rule |
|---|---|
| Agree for | Both support the statement. |
| Agree against | Both contradict it. In the interactive table, read the two verdicts beside the Agree badge. |
| Disagree | One supports the statement and the other contradicts it. |
| Open | At least one reviewer reports insufficient evidence. |
| Incomplete | A review for this pass is missing. |
| Changed | A reviewer has a different verdict from at least one earlier pass. |

The evidence check is independent. **Matched text** means every provided citation is a contiguous excerpt of the cited page after Unicode NFC and whitespace normalization, and both reviewers supplied evidence. Case, punctuation, digits and units are retained. Select a quote link to highlight the first matching passage, which may occur more than once.

**Inspect image** means at least one citation uses an existing visual view with a box inside its bounds. Only the geometry and view ID are checked automatically. A reviewer can mark the wrong feature or misread a dimension. **Missing or unmatched** takes precedence if either reviewer supplies no citations or any citation fails validation. A matched excerpt can still be irrelevant, misleading or incomplete.

The HTML report opens on the latest available pass. Use the round buttons to compare changes. Printing from the table includes the visible rows and their cited evidence. Printing from the source viewer includes the file index and the active source view. CSV represents the latest available pass. The Markdown report lists each pass with links to its PNGs. JSON contains the raw final answers, parsed findings, source metadata and a `rows` array for automation. Keep the entire run folder private.

## Practical limits

| Resource | Limit |
|---|---|
| Inputs | Up to 6 regular files, 50 MiB each. PDF, static PNG/JPEG/WebP, UTF-8 TXT/MD/CSV. |
| Pages | 12 total. Each text file or single image counts as one. |
| Text | 60,000 extracted characters in total. CSV is passed as text. |
| Views | 20 PNGs with a combined size up to 6 MiB. Longest rendered edge approximately 1,472 pixels or less. |
| Rendering | 60 seconds. Password-protected, damaged and unsupported inputs can fail. |
| Responses | Up to 24 KiB per final answer and four citations per claim. Provider-specific limits may be lower. |

For complex drawings, start with a few pages. Render a detail from the original PDF instead of zooming an overview. Rendering a region of a low-resolution scan cannot restore lost information. Use a better source when a label or face is unclear. Native DWG, DXF, spreadsheets with formulas, office documents, layers and CAD object semantics are outside this workflow. Export the relevant sheets first.

**Human review is required for consequential decisions.** The software cannot certify a design, establish an exhaustive takeoff, authorize a purchase or guarantee that the selected files show every requirement.

## Implementation references

The application uses [pypdfium2 rendering and text extraction](https://pypdfium2.readthedocs.io/en/stable/python_api.html) and [Pillow](https://pillow.readthedocs.io/en/stable/). The model adapters are built around [Codex non-interactive mode](https://developers.openai.com/codex/noninteractive/) and the [Claude Code CLI](https://code.claude.com/docs/en/cli-reference). The recorded example used Node 24.24.0, Python 3.12, Codex CLI 0.173.0 and Claude Code 2.1.332 on Windows. CLI capabilities and provider behavior can vary by version and account.
