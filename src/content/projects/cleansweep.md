---
title: 'CleanSweep — Web3 Illegal Banner Cleanup Bounty'
eyebrow: Backend · 2026
timelineDate: '2026'
summary: 'Web3 crowdfunded civic bounty prototype for clearing illegal street banners; sole backend developer in a four-person team.'
role: Sole Backend Developer (4-person team)
duration: Monad Blitz Jogja Vol. 2 (2026)
status: Hackathon Prototype
statusGroup: prototype
recognition: Honorable Mention — Monad Blitz Jogja Vol. 2
stack:
  - Web3 Bounty Flow
  - Monad Hackathon
  - Git
highlights:
  - Sole Backend
  - Web3 Bounty
  - 4-Person Team
repos:
  - label: View Repository
    url: https://github.com/afifd/CleanSweep
links:
  repo: https://github.com/afifd/CleanSweep
order: 3
draft: false
publishedAt: 2026-10-15
---

## Problem

Illegal commercial banners frequently clutter public street corridors without fast civic accountability. During the **Monad Blitz Jogja Vol. 2** hackathon, our four-person team explored how transparent, crowdfunded micro-bounties could incentivize community-driven cleanup. As the sole backend developer, I built the backend workflow supporting the bounty lifecycle.

## Technical Decisions

- **Crowdfunded Bounty Lifecycle:** Designed an end-to-end bounty workflow where residents can open a new banner-cleanup bounty, other community members can contribute additional funds to raise the reward pool, and volunteers can submit cleanup proof to claim the bounty.
- **Hackathon MVP Scoping:** Prioritized a working end-to-end demo path covering bounty creation, pool top-ups, and claim flow within the hackathon build window.

## Outcome & Trade-offs

- **Recognition:** Awarded **Honorable Mention** at Monad Blitz Jogja Vol. 2 (2026).
- **Honest MVP Constraints:** Built under a tight hackathon deadline; several configuration parameters—such as wallet identifiers—were hardcoded via environment variables to keep the demo deterministic and shippable within time constraints rather than implementing full multi-wallet production onboarding.
