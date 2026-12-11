# prompts/ - AI chat history

This folder is for the raw export of every AI session I used on this assessment.

## What must go in here

- One file per session. `.md`, `.json`, `.jsonl` or `.txt` - whatever the tool
  exports, exactly as it exports it.
- Every session used while building this. Not a selection.
- Unedited. No summaries, no rewriting, no "cleaned up" version, and no
  reformatting. The brief says summarised or edited history can lead to
  immediate rejection.
- If a tool cannot export, a complete copy of the conversation pasted into a
  file, with the tool's name at the top.

## Redaction that is allowed

- Passwords, API keys and other credentials.
- Personal information.
- Local file paths that give away your machine's layout.

Redact by replacing the value, and leave the rest of the text as it was.

## Naming

```
prompts/<tool>-<yyyy-mm-dd>-<short-topic>.md
```

For example `prompts/instinct-2026-12-11-ticket-booking.md`.

## Status

**Empty on purpose.** The exports have not been added yet. Nothing in this folder
has been written by hand or reconstructed from memory - a made-up transcript is
worse than a missing one. Add the real exports before submitting, or the
submission is incomplete against the brief.
