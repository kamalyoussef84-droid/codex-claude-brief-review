# Data flow and security

## Before a live call

Review the file yourself. Use only material you are authorized to share with the selected providers. Remove credentials, personal data, client records, hidden instructions, and unnecessary context. Prefer invented examples for public issue reports.

- `demo` uses hand-written responses. Previewing `ask` or `discuss` reads one file locally and prints the plan. Neither calls a provider.
- `showcase` uses fictional documents and scripted answers. `review` without `--live` renders locally. Both commands save files to disk.
- Live `review` sends both providers the base filenames, page numbers, document page counts, selected text, rendered page images, added crops, and any checklist. When checks are generated, each reviewer sees the combined statements. Cross-review includes the preceding pair of findings. Extra crops always accompany the full selected page. A crop does **not** redact anything.
- Text extraction can expose hidden or covered PDF text. Inspect both the rendered image and extracted text. Remove sensitive content from the source before selecting it. Renaming a file or drawing a rectangle over content may leave sensitive data. Re-running the command reads the files again. Keep them unchanged between preview and live use.
- `doctor` runs the installed CLI executables with `--version`. Use trusted binaries and a trusted PATH.
- Live `ask` sends the brief and a review instruction to one CLI. Live `discuss` sends the brief to both. In later passes, each receives the original brief plus both reviews from the preceding pass. This moves generated content across providers.
- Live calls use the installed CLIs and their configured authentication. They can consume paid usage. Service-side retention, billing, managed policies and authentication depend on the providers and account settings.

## Advisory council in Claude

The plugin includes a local MCP server exposing one text tool, `consult_codex`. A preview locates the CLI without contacting Codex. For a requested joint consultation the initial call sends a limited brief. The exchange call adds both initial answers. Each live call consumes Codex usage. Claude sees the returned text. Keep private material out of the brief and check tool arguments before sharing. The caller sets `authorized=true`. It cannot establish human consent. Use per-call permission controls in the host and choose **Allow once** after checking the selected text. A host set to auto-approve tools may skip this prompt.

The initial request accepts no opinions. It returns a random session identifier and the Codex reply. The server keeps up to 32 pending pairs of brief and Codex answer in process memory for at most ten minutes. It evicts the oldest if full. There is no session file. Treat the identifier as private. The exchange requires the matching identifier and exact brief on the same running connector. It inserts the saved reply and rejects caller-supplied Codex answers. A valid exchange consumes its identifier before the CLI starts, even if the operation fails. There are no automatic retries. Restarting clears pending pairs. This checks the origin of the Codex answer within that process. It does not verify conversation identity, the source of Claude's text or the neutrality of the brief.

Each brief and Claude answer is limited to 32,768 UTF-8 bytes. The adapter limits Codex replies to 24 KiB. Child processes receive `BRIEF_REVIEW_ACTIVE=1` so a cooperating nested launcher refuses to start. This marker only works while inherited. On cancellation or timeout the connector tries to stop the local process tree. Detached processes and already submitted provider work may continue. Cancellation cannot guarantee a refund or prevent quota consumption.

The optional desktop extension uses the same code. The server accepts no file paths, arbitrary CLI options or shell commands. It uses the Codex adapter below and temporary files for the reply. The connector does not maintain a transcript on disk. The conversation and provider records are subject to your account settings. If an alternative connector is enabled, review that connector's permissions and data flow separately.

## Local execution

The process launches each CLI without a shell in a new temporary directory. Prompts go through standard input. Codex receives paths to generated PNG views. Claude receives encoded PNG bytes in a structured input message. The application does not attach the original PDFs, follow chat threads, scan a repository or execute returned commands. The CLIs inherit the process environment. Use a separate, minimal environment for sensitive work.

Choose trusted Python and CLI executables. Document rendering uses local native PDF and image libraries with your account permissions. Python isolated mode limits import paths. It provides no OS sandbox. Process untrusted files in a disposable, isolated environment. Keep dependencies updated. Limits on page count, file size and time reduce resource use but cannot cover every malformed input.

Codex runs in read-only mode with user config ignored and ephemeral sessions. The adapter requests disabled web search, shell tools, apps, hooks and multi-agent mode. Claude runs in print mode with built-in tools disabled, strict MCP configuration, safe mode and no session persistence. See the [Codex flags and process controls](lib/cli.mjs) and [document and Claude options](lib/providers.mjs). CLI versions, sandbox support and organization-managed settings vary. Review those defaults first if you rely on account routing, a custom provider or a company gateway. No fallback removes these options.

These controls reduce access. They do not establish a data isolation boundary or prevent all provider logging. A read-only sandbox can still permit reads. Treat the input and both replies as untrusted. Verify technical decisions yourself.

## Local files

Every saved run gets a new directory. Treat **all outputs** as sensitive. Brief HTML is static. Document HTML includes a local interactive script, embedded page images, source names, extracted text and structured findings. It needs no server or third-party resources. The JSON record also includes raw final replies. Generated PNGs remain alongside the report. No raw provider event stream or credential is deliberately recorded, but text supplied by the operator or generated by a model can itself be sensitive.

The document CSV prefixes likely formula cells with an apostrophe. Import untrusted columns as text. Output escaping and a content security policy reduce accidental execution in the generated HTML. Treat modified reports and copies from other sources as untrusted files. SHA-256 values identify input and image bytes, without authenticating the author or checking the accuracy of a finding.

The repository ignores `private/` and `runs/`. A different output path chosen with `--out` might be tracked. Inspect the staged diff before pushing. A crash can leave partial output or a temporary file. Keep reports out of shared directories unless you intend to distribute them.

## Reporting a vulnerability

For a public issue, include the CLI versions, operating system and a minimal synthetic reproduction. Keep secrets and private reports out of screenshots and issue text. Use private vulnerability reporting if the repository owner has enabled it.
