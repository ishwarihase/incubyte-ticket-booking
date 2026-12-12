# prompts/

The exported assistant sessions used while building this project.

## What belongs here

- One file per session, in whatever format the tool exports: `.md`, `.json`,
  `.jsonl` or `.txt`.
- The export as the tool saved it, not a summary, a rewrite or a reformatted
  copy.
- If a tool cannot export, a complete copy of the conversation in a file, with
  the tool named at the top.

## What is redacted, and why

- Credentials, one-time codes and API keys.
- Personal information, including anything about other people.
- Local file paths that reveal a machine's layout.

A redaction replaces the value and leaves the surrounding text as it was.

## Naming

```
prompts/<tool>-<yyyy-mm-dd>-<short-topic>.md
```

The folder lives in the repository so the exports sit beside the code they
produced.
