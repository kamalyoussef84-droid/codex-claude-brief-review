"""Build one directly uploadable ZIP with the optional desktop connector inside."""
from io import BytesIO
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
PLUGIN = ROOT / 'plugins' / 'claude-codex-review'
MANIFEST = '.claude-plugin/plugin.json'
SKILL = 'skills/joint-review/SKILL.md'


def read(path):
    return (PLUGIN / path).read_bytes()


def archive(data):
    buffer = BytesIO()
    with ZipFile(buffer, 'w') as bundle:
        for name, content in sorted(data.items()):
            info = ZipInfo(name, date_time=(2026, 12, 20, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            bundle.writestr(info, content, compress_type=ZIP_DEFLATED)
    with ZipFile(buffer) as bundle:
        if bundle.testzip() is not None or sorted(data) != sorted(bundle.namelist()):
            raise ValueError("Archive verification failed")
    return buffer.getvalue()


def build(dest):
    dest.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(read(MANIFEST))
    version = manifest['version']
    code = {key: read(key) for key in (
        'LICENSE', 'council/server.mjs', 'council/consult.mjs',
        'scripts/engine/lib/providers.mjs', 'scripts/engine/lib/review.mjs')}
    # Account upload needs no local CLI guide, standalone skills or marketplace.
    article = read(SKILL).decode('utf-8')
    start = article.index('## In local Claude Code or Codex')
    end = article.index('## Report', start)
    skill = article[:start] + article[end:]
    files = {**code, MANIFEST: read(MANIFEST), '.mcp.json': read('.mcp.json'),
             'README.md': read('README.md'), '.claude-plugin/icon.png': read('.claude-plugin/icon.png'),
             SKILL: skill.encode('utf-8')}
    assert [key for key in files if key.endswith('SKILL.md')] == [SKILL]
    # Chat ignores plugin-local servers. This optional desktop connector adds no skills.
    addon = {
        'manifest_version': '0.3', 'name': 'advisory-council',
        'display_name': 'Advisory Council – Codex connector',
        'version': version, 'author': manifest['author'], 'license': 'MIT',
        'description': 'Send a selected question and one exchange of opinions to your signed-in Codex CLI. Live calls may use paid quota.',
        'server': {'type': 'node', 'entry_point': 'council/server.mjs',
                   'mcp_config': {'command': 'node', 'args': ['${__dirname}/council/server.mjs']}},
        'tools': [{'name': 'consult_codex', 'description': 'Review a question with Codex through the local CLI.'}]
    }
    files['desktop/Codex-Connector.mcpb'] = archive(
        {**code, 'manifest.json': json.dumps(addon, indent=2).encode()})
    files['Start-AR.html'] = (ROOT / 'docs/start-ar.html').read_bytes()
    path = dest / 'Claude-Codex-Council.zip'
    data = archive(files)
    path.write_bytes(data)
    print(path, len(data), hashlib.sha256(data).hexdigest())


if __name__ == '__main__':
    build(ROOT / 'dist')
