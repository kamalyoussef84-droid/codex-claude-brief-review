# Contributing

Use Node.js 22 or newer. The brief commands have no package dependencies. For document changes follow the Python setup in README.md, then run `node relay.mjs showcase`. Install ReportLab separately only to regenerate the fictional fixtures with `python scripts/example.py`.

1. Run `node --test` and `node examples/check-badges.mjs`. Check for skipped renderer tests. CI requires the document dependencies.
2. Run `node relay.mjs demo` and open the local HTML report.
3. For changes to the protocol, add an offline test that checks exactly what each reviewer receives.
4. For adapter changes, mock the executable locally and test failure handling. Keep CI independent of live accounts.
5. Check `git diff --cached` for private briefs, output folders, credentials and machine-specific paths.

Keep examples in English. Add a link to the provider's reference when changing CLI flags. Describe any live testing separately from offline tests. Never submit private transcripts.
