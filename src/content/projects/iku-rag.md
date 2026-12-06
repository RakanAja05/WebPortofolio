---
title: 'IKU RAG Chatbot & Web Platform — DataIns'
eyebrow: Backend · 2026
timelineDate: 'Sep–Nov 2026'
summary: 'Two-call Next.js and FastAPI integration for DataIns IKU RAG: regex intent routing, IPv4-first spreadsheet caching, and Prisma pooling.'
role: Backend Integration Engineer
duration: September–November 2026
status: Development / Internal Prototype
statusGroup: in-development
stack:
  - Next.js
  - TypeScript
  - FastAPI
  - Python
  - PostgreSQL
  - Prisma
highlights:
  - Next.js
  - FastAPI
  - PostgreSQL
  - Prisma
repos:
  - label: FastAPI Chatbot
    url: https://github.com/pbsatr25/iku-rag-chatbot
  - label: Web Backend
    url: https://github.com/pbsatr25/dikti-indicator
order: 2
draft: false
publishedAt: 2026-10-01
---

## Problem

DataIns needed to connect its Next.js Dikti/IKU indicator web application with a separate Python FastAPI RAG chatbot service without exposing database or spreadsheet credentials to the AI service, blocking FastAPI's event loop on synchronous LLM calls, or paying LLM latency for deterministic intent routing.

## Technical Decisions

- **Two-Call Next.js Orchestration (`dikti-indicator`):** Built the `POST /api/chat` gateway verifying active users in PostgreSQL via Prisma, hardening `pg.Pool` settings for cloud Postgres, and orchestrating a two-call flow to FastAPI using `X-Internal-Token` authentication and `AbortSignal.timeout(85_000)` mapped to HTTP 504.
- **Credential-Isolated Spreadsheet Tooling:** Implemented `spreadsheet-tool.ts` on the Next.js side to prioritize incoming `clientData` and fall back to server-side fetches using `dns.setDefaultResultOrder("ipv4first")` with a 5-minute in-memory TTL cache—keeping spreadsheet and database credentials isolated from the Python service.
- **FastAPI Integration Wrapper (`iku-rag-chatbot`):** Added sync `def` handlers on `POST /v1/answer` and `GET /health` so blocking RAG and LLM operations run safely on Starlette's threadpool. Replaced LLM intent calls with regex routing (`detect_intent()`, 48-case baseline) returning `action: { type: "fetch_data" }` for data lookups, plus deterministic `extract_blocks()` parsing and LaTeX cleanup.

## Outcome & Trade-offs

- **Reliable Cross-Service Boundary:** Decoupled operational data access from the RAG service while removing extra intent-classification LLM round-trips and preventing FastAPI event-loop stalls.
- **Trade-offs & Scope Boundaries:** My contribution focused on the Next.js-to-FastAPI integration layer rather than the core RAG/ChromaDB pipeline or dashboard UI. The Next.js service lacks an automated test suite, and regex intent routing trades ad-hoc phrasing flexibility for speed and predictability.
