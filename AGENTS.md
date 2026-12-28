# Repository Instructions (`smeagol`)

- This repository hosts a reusable, multi-profile **Agent Skill** (`SKILL.md` at repository root).
- Keep all code, documentation, references, tests, and commit messages in **English**.
- Never store client-specific secrets, credentials, private URLs, or single-client hardcodes here.
- Every algorithm claim added to `SKILL.md` or `references/` must cite a verifiable primary source (platform source code, engineering blog, or official platform documentation). Remove or update any claim when a platform changes its documented behavior.
- Never use dynamic imports (`await import(...)`) in `scripts/`. Keep `scripts/preflight-audit.mjs` zero-dependency and covered by `node --test test/*.test.mjs`.
- Run `npm test` after any change to `scripts/` or `examples/`.
