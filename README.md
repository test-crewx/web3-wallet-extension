# web3-wallet-extension

Chrome extension for EVM wallet management.Features: send/receive tokens, swap via 1inch API, NFT display,multi-chain support (Ethereum, Polygon, Arbitrum).Monorepo: packages/core (signing, chain abstraction),packages/ui (React components), apps/extension (Chrome popup + background worker).

## crewx Agent Setup

This repository is managed by [crewx](https://github.com/rahulshah63/crewx) — a multi-agent orchestration framework.

**Mode:** Auto — full loop: Tech Lead plans → Code Builder implements → PR Triage reviews

### Agents

| Agent | Role | Trigger |
|-------|------|---------|
| PR Triage | Automated code review | PR opened/updated |
| Code Builder | Implements issues, creates PRs | Issue labeled `crewx:ready` |
| Tech Lead | Plans work, creates issues, manages board | Periodic sync |

### How it works

1. **Issues** are created on the project board (manually or by the Tech Lead agent)
2. Issues labeled `crewx:ready` are picked up by the Code Builder agent
3. The Code Builder creates a PR with the implementation
4. The PR Triage agent reviews the PR automatically
5. The Tech Lead syncs progress and plans the next batch

### Labels

| Label | Meaning |
|-------|---------|
| `crewx:ready` | Ready for agent to pick up |
| `crewx:in-progress` | Agent is working on it |
| `crewx:review` | Awaiting review |
| `crewx:blocked` | Needs human intervention |

### Local Development

```bash
# Clone and work locally as normal
git clone https://github.com/web3-wallet-extension
cd web3-wallet-extension

# Agents will review your PRs automatically
git checkout -b feature/my-change
# ... make changes ...
git push origin feature/my-change
# → PR Triage agent reviews within minutes
```

---

*Managed by crewx. See project board for current status.*
