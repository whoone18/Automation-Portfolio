# Discovery Call CRM Logger

A transcript webhook sends a call transcript to Claude, which extracts pain points, budget, timeline, decision makers and next steps. The deal is updated and a follow-up task is created.

## Flow

```
Transcript Webhook -> Normalize Lead -> Claude Extract Call Notes -> Parse Notes -> Update CRM Deal -> Create Follow-up Task -> Respond OK
```

## Setup

1. Import `workflow.sanitized.json` into n8n (Workflows > Import from file).
2. Create two **Header Auth** credentials and select them on the matching nodes:
   - Anthropic: header name `x-api-key`, value = your API key
   - CRM: header name/value as required by your CRM
3. Replace the placeholder URLs (`crm.example.com`, `hooks.example.com`) with your sandbox endpoints.
4. Test with synthetic data from `sample-payload.json`:

```
curl -X POST https://YOUR-N8N-HOST/webhook-test/call-transcript-demo -H 'Content-Type: application/json' -d @sample-payload.json
```

## What this demonstrates

Prompting for 'null when unknown' to avoid fabricated CRM data, and mapping unstructured text to structured fields.

## Sanitization notes

Placeholders: `YOUR_ANTHROPIC_CREDENTIAL_ID`, `YOUR_CRM_CREDENTIAL_ID`, `YOUR_WEBHOOK_ID`, `*.example.com`. `pinData` is empty. Workflow is exported inactive.
