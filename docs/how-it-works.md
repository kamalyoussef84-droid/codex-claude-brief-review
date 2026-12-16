# How the two CLIs exchange reviews

This page describes the short `ask` and `discuss` commands. For PDF, drawing, image, CSV and multi-document comparisons, see the [document guide](document-review.md).

An assistant can ask another CLI for a review in the same way a developer can run a command from a terminal. The host writes a short brief, starts the other program, and reads the returned text. The program does not need access to an open chat window. It receives what the host sends to it.

## One question from the active assistant

Here is an example instruction to give Codex after you have prepared a sanitized file.

> Review my proposed badge order. You may share only examples/badges.md with Claude. Run node relay.mjs ask claude examples/badges.md --live from this repository. Read the saved review.json, check the arithmetic yourself, and tell me what changed and what remains uncertain. Do not start a second review.

For Claude Code, reverse the reviewer name to `codex`. A follow-up brief can be as short as the example below.

> The earlier proposal was 150 badges. We confirmed 144 people, a 5% reserve rounded up and packs of 25. A reviewer said the order leaves 23 blanks after issue. Check which count represents all unused badges and which count represents only the surplus beyond required spares.

## Automatic cross-review

For two review rounds, the six requests use these inputs. Each row represents a pair of independent CLI processes.

| Pass | Codex receives | Claude receives |
|---|---|---|
| Initial | Brief | Brief |
| Cross-review 1 | Brief, Codex 0, Claude 0 | Brief, Claude 0, Codex 0 |
| Cross-review 2 | Brief, Codex 1, Claude 1 | Brief, Claude 1, Codex 1 |

The protocol sends only the latest completed pair. Include any enduring hard constraint in the original brief. Output length, model behavior and costs can vary between runs. A reviewer may overlook a constraint or repeat another reviewer's mistake.

## Implementation

1. [relay.mjs](../relay.mjs) validates a single text file, previews the plan, and creates a private run directory when invoked.
2. [lib/review.mjs](../lib/review.mjs) builds an instruction and adds the brief and prior replies as JSON. It keeps the previous pair separate until the current pair is complete.
3. [lib/providers.mjs](../lib/providers.mjs) uses Node's child process API without a shell. The prompt goes into standard input. Codex writes the last message to a temporary file. Claude returns a JSON result on standard output. The adapter accepts only the answer from each.
4. [lib/report.mjs](../lib/report.mjs) records the verdict and answer after each step. The machine-readable record preserves the brief and parsed reviews. It does not contain private model reasoning, CLI event logs or credentials collected from the environment.

The adapters use [Codex non-interactive mode](https://developers.openai.com/codex/noninteractive/) and [Claude Code print mode](https://code.claude.com/docs/en/headless). Check [Claude's flags](https://code.claude.com/docs/en/cli-reference) and the adapter source if a CLI version changes.

### What crosses the process boundary

The host passes a fixed argument list to each executable. A prompt is written to standard input, so quotes and newlines in the brief remain data. These are the core arguments, shown as JavaScript arrays. The [full adapter](../lib/providers.mjs) adds access controls and handles errors.

```js
const claude = ['claude', '-p', '--tools', '', '--no-session-persistence', '--output-format', 'json']
const codex = ['codex', 'exec', '--sandbox', 'read-only', '--ephemeral', '-o', 'reply.txt', '-']
```

On the first pass the data block contains one field, `brief`. On the second pass each reviewer sees data in this form, illustrated with abbreviated replies.

```json
{
  "brief": "Is 150 enough? There are 144 people, 5% spares, packs of 25.",
  "yourPreviousAnswer": { "verdict": "REVISE", "text": "We need 152 badges." },
  "otherReview": { "verdict": "REVISE", "text": "Seven full packs means buying 175." }
}
```

The host supplies the previous answers explicitly. It does not connect to an existing conversation or need a shared memory service.

## Local setup and failures

The live example was tested on Windows with Node 24.24.0, Codex CLI 0.173.0 and Claude Code 2.1.332. These are observed versions, not a claim of a minimum supported CLI version.

- **Command missing.** Prefer native executables on PATH. Set `RELAY_CODEX_BIN` or `RELAY_CLAUDE_BIN` to the absolute path of a trusted executable when necessary. On Windows, use an `.exe`. The locator also recognizes common npm JavaScript entry points and avoids shell shims.
- **Sign-in or quota failure.** Check the affected CLI directly. The tool keeps the responses already received. A new invocation starts a new run, so check your usage before retrying.
- **Unsupported flag.** Check the installed version and the adapter flags. Avoid weakening permissions to silence an error.
- **Sensitive material.** Redact it before a live call. A local report contains what you sent and received. See [SECURITY.md](../SECURITY.md).
