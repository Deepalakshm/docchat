# DocChat
## Run
Node 24+. `cp .env.example .env`, add a Gemini API key, then `npm install && npm run dev`. Open http://localhost:3000
## How it works
PDF -> each page transcribed by Gemini (tables as Markdown) -> chunks + embeddings in SQLite -> top 8 by cosine similarity -> JSON answer with quotes -> server checks every quote exists, else refuses.
## Decisions and trade-offs
- Verified quotes: refuses more often, but never shows an invented citation. It does not prove the answer follows from the quote.
- Same filename = new version, swapped in one transaction. A renamed file counts as a new document.
- Originals are never stored. Delete cascades to chunks and vectors (secure_delete on).
- SQLite and brute-force search: simple, fine for small libraries only.
## Not built
Chat memory, streaming, non-PDF files, password reset, rate limiting, session expiry, background jobs, automated tests.
## Risks
- Document text goes to Google. Free-tier content may be used to improve its products: use a paid key for private data.
- Transcription can misread tables, and quotes are checked against the transcription, not the PDF.
- Prompt injection from third-party documents is reduced, not solved.
- Open signup with no rate limit can exhaust the API quota.
