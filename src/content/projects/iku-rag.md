---
title: "IKU RAG Chatbot & Web Platform — DataIns"
summary: "Split-service DataIns IKU system: a FastAPI RAG chatbot running server-side spreadsheet aggregations and a Next.js + PostgreSQL web backend for Dikti/IKU indicators."
role: Backend Engineer
duration: Semester 5 (2026)
status: Development / Internal Prototype
statusGroup: in-development
stack:
  - FastAPI
  - Python
  - PostgreSQL
  - REST API
  - Next.js
highlights:
  - FastAPI
  - Python
  - PostgreSQL
  - Next.js
repos:
  - label: FastAPI Chatbot
    url: https://github.com/pbsatr25/iku-rag-chatbot
  - label: Web Backend
    url: https://github.com/pbsatr25/dikti-indicator
order: 1
draft: false
publishedAt: 2026-10-01
---

## Problem

An operational RAG assistant and web platform at DataIns needed to support Dikti/IKU indicator workflows and answer natural-language questions backed by operational spreadsheets hosted behind restricted network and DNS boundaries. Delegating spreadsheet filtering, grouping, and arithmetic directly to an LLM introduces high token costs, slower response times, and numeric calculation hallucinations.

## Technical Decisions

- **Split Two-Repository Architecture:**
  - **`iku-rag-chatbot` (FastAPI + Python):** Dedicated RAG chatbot service that directly accesses spreadsheet sources behind the restricted network/DNS boundary and executes all numeric filtering and aggregations on the server instead of inside the LLM.
  - **`dikti-indicator` (Next.js + PostgreSQL):** Web backend and application for the Dikti/IKU indicator platform.
- **Role Separation Between Server & LLM:** The LLM is scoped strictly to intent understanding and final response phrasing over pre-computed, deterministic outputs returned by the FastAPI service.

## Outcome & Trade-offs

- **Deterministic Calculations & Lower Token Cost:** Shifting arithmetic out of the model eliminates numeric hallucination on spreadsheet queries and keeps prompt payloads compact and fast.
- **Trade-off:** Adding new spreadsheet metrics or query patterns requires explicit Python aggregation handlers in FastAPI rather than relying purely on ad-hoc prompt interpretation, trading zero-code flexibility for predictable accuracy.
