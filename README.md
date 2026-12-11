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
## AI setup
I used Claude (chat) to generate the first version and to guide setup and debugging. Project rules are in CLAUDE.md.

Main prompts:
- Shared the assignment brief and asked: explain it and build the app.
- Reported that questions failed with 503 and worked on a later try.

## Where the AI was wrong
The first version had no retry for temporary API errors. While testing, two questions failed with 503 and the third worked. I added up to 4 attempts with increasing delays.

## Model choice
I switched the chat model to gemini-3.5-flash-lite because of repeated 503 errors. The trade-off is that a lighter model may be weaker on hard questions.
