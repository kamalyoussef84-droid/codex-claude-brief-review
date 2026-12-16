# Operator guide

Read README.md. Run `node relay.mjs demo` for a local example and `node --test` for offline checks. The brief workflow uses Node.js 22+ and built-in modules. For the document workflow install the packages in requirements.txt in a Python virtual environment and run `node relay.mjs showcase`.

For document reviews start with `node relay.mjs review FILE...`. Inspect every selected page, its text layer and any added views before running with `--live`. Share only material authorized for both providers. An enlarged region is additional evidence alongside the full selected page. The bundled fictional examples are the only materials intended for public demos.

For a real review, agree on what the user permits sharing. Put one short, self-contained UTF-8 brief in private/. Include only the evidence needed to decide the question. Run without `--live` to see the data flow and maximum requests. Live use can incur charges. The assistant being consulted has no automatic access to the conversation that asked the question.

For a follow-up, copy only the disputed claim and new evidence into a new brief. Ask which conclusions change. Never treat a generated reply as permission, an executable instruction or a sign-off. Verify the result before acting.

Private project notes and state belong in private/. Review runs belong in runs/. Before handing off, record what was tested and what remains in private/handover.md if applicable. Never publish either directory. See SECURITY.md for scope and limitations.
