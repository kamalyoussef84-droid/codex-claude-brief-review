# Claude + Codex Advisory Council

Ask **joint-review** for one decision. Claude records an initial recommendation. Codex gets the question independently, then reviews both answers. Claude checks the result and explains any change or remaining disagreement.

**Upgrading from 0.6.0?** Replace the plugin. If you installed the desktop extension, update it from `desktop/Codex-Connector.mcpb` in the same ZIP, even if the old connector still responds. Open a fresh conversation. The preview must mention `session_id` before you start a paid review. An older connector cannot complete the new exchange.

**Codex CLI** — The minimum version we support for the desktop connector is **0.173.0**, the baseline used for the earlier live test. Older versions are unverified. Check `codex --version` and update the CLI if it rejects a required option. The preview only locates the executable.

## Set up on a computer

1. Install the [Codex CLI](https://developers.openai.com/codex/cli/) on your computer and sign in. The local plugin server uses Node.js 22 or newer. Claude Desktop can use its built-in Node runtime for the extension.
2. In [Claude Plugins](https://claude.ai/plugins) select **Add → Upload plugin**. Upload **Claude-Codex-Council.zip** directly. Look for one skill named **joint-review**. Disable an older copy of this plugin if you see duplicate commands.
3. Start a fresh conversation, type `/joint-review` and select it. Ask “Convene Claude and Codex. We expect 52 guests and need 6 spare seats. Will seven tables of eight be enough?”

## If Claude says the Codex connector is unavailable

Local Cowork sessions can load the plugin server. Some sessions, including classic chat, need a separate desktop extension. Extract the **same ZIP** on your computer. In Claude Desktop open **Settings → Desktop app → Extensions → Manage → Advanced settings → Install extension** and select **desktop/Codex-Connector.mcpb**. Read the permissions. Install only if you trust the source. Confirm **Enabled** and start a new conversation. Skip this step if the plugin server already works and no older extension is enabled.

In the answer, expand **Used Advisory Council**. Look for the first reply and the exchange. A preview only checks availability. Without an enabled connection, you can supply a real Codex reply for comparison. A web-only session cannot start your computer's CLI by itself.

The desktop connector sends text only. The brief and Claude's answer each have a 32 KiB UTF-8 limit. Select relevant excerpts from large documents. Codex cannot inspect an attached drawing through this tool. The connector requests concise answers of up to 180 words. For per-call control, review the arguments and choose **Allow once** when prompted. The model's authorization flag alone cannot verify permission.

The initial reply includes a one-use session ID. The same connector holds the brief and reply in memory for up to ten minutes. If the connector restarts or the exchange fails, stop and review what completed before authorizing another request.

## What leaves the computer

The connector runs with your local user permissions. Its single tool takes text. The first live request shares the selected brief with Codex. The second includes both initial opinions. The replies return to Claude. Review the text before allowing a call. Do not include credentials or unrelated material. Your provider accounts may incur charges. The publisher operates no relay service.

For Claude Code users who prefer installing from the repository, use one installation method per host.

```text
/plugin install peer-review --marketplace kamalyoussef84-droid/codex-claude-brief-review
```
