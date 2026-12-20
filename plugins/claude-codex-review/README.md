# Claude + Codex Advisory Council

Ask **joint-review** for one decision. Claude records an initial recommendation. Codex gets the question independently, then reviews both answers. Claude checks the result and explains any change or remaining disagreement.

## Set up on a computer

1. Install the [Codex CLI](https://developers.openai.com/codex/cli/) on your computer and sign in. The local plugin server uses Node.js 22 or newer. Claude Desktop can use its built-in Node runtime for the extension.
2. In [Claude Plugins](https://claude.ai/plugins) select **Add → Upload plugin**. Upload **Claude-Codex-Council.zip** directly. Look for one skill named **joint-review**. Disable an older copy of this plugin if you see duplicate commands.
3. Start a fresh conversation, type `/joint-review` and select it. Ask “Convene Claude and Codex. We expect 52 guests and need 6 spare seats. Will seven tables of eight be enough?”

## If Claude says the Codex connector is unavailable

Local Cowork sessions can load the plugin server. Some sessions, including classic chat, need a separate desktop extension. Extract the **same ZIP** on your computer. In Claude Desktop open **Settings → Desktop app → Extensions → Manage → Advanced settings → Install extension** and select **desktop/Codex-Connector.mcpb**. Read the permissions. Install only if you trust the source. Confirm **Enabled** and start a new conversation. Skip this step if the tool already works.

In the answer, expand **Used Advisory Council**. Look for the first reply and the exchange. A preview only checks availability. Without an enabled connection, you can supply a real Codex reply for comparison. A web-only session cannot start your computer's CLI by itself.

## What leaves the computer

The connector runs with your local user permissions. Its single tool takes text. The first live request shares the selected brief with Codex. The second includes both initial opinions. The replies return to Claude. Review the text before allowing a call. Do not include credentials or unrelated material. Your provider accounts may incur charges. The publisher operates no relay service.

For Claude Code users who prefer installing from the repository, use one installation method per host.

```text
/plugin install peer-review --marketplace kamalyoussef84-droid/codex-claude-brief-review
```
