# Lab Templates Module
Read .claude/agents/lab-author.md for the FULL quality standards.

## Quick Reference
- Each lab: template.json + provision.sh + validate.sh + seed/README.md
- template.json validates against _schema.ts (Zod)
- provision.sh: idempotent, set -euo pipefail, DEBIAN_FRONTEND=noninteractive
- validate.sh: PASS:id:desc / FAIL:id:desc per objective, exit 0 always
- README.md: TryHackMe-quality with objectives, tools, hints, encouragement
- Security labs: network="none", final objective is ALWAYS defensive
- Starter code: TODO markers, never solutions
