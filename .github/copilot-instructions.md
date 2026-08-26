# Second Brain — start here

This repository has ONE operating contract: [`AGENTS.md`](AGENTS.md). Read it.

Before anything else, run the vendor-neutral cold start. It assembles the
contract, the measured facts, the active plan and the health thresholds from
their canonical owners, so you never work from a stale copy:

```bash
python tools/brain-boot.py
```

Then route your task instead of reading the vault:

```bash
python tools/brain-context.py --query "<your task in one sentence>"
```

This file is a pointer, not a second contract. If it ever disagrees with
`AGENTS.md`, `AGENTS.md` wins.
