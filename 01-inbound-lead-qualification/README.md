# Inbound Lead Qualification

Webhook receives a form submission, Claude scores fit and intent, and the lead is routed to the CRM as hot or nurture. Hot leads trigger a sales alert.

## Flow

```
Lead Webhook -> Normalize Lead -> Claude Score Lead -> Parse Score -> Hot Lead? (score >= 70)
   yes -> CRM Create Hot Lead -> Notify Sales -> Respond OK
   no  -> CRM Create Nurture Lead -> Respond OK
```

## Setup

1. Import `workflow.sanitized.json` into n8n (Workflows > Import from file).
2. Create two **Header Auth** credentials and select them on the matching nodes:
   - Anthropic: header name `x-api-key`, value = your API key
   - CRM: header name/value as required by your CRM
3. Replace the placeholder URLs (`crm.example.com`, `hooks.example.com`) with your sandbox endpoints.
4. Test with synthetic data from `sample-payload.json`:

```
curl -X POST https://YOUR-N8N-HOST/webhook-test/lead-intake-demo -H 'Content-Type: application/json' -d @sample-payload.json
```

## What this demonstrates

Structured JSON output from Claude with a defensive parser; threshold routing; the same response path for both branches.

## Sanitization notes

Placeholders: `YOUR_ANTHROPIC_CREDENTIAL_ID`, `YOUR_CRM_CREDENTIAL_ID`, `YOUR_WEBHOOK_ID`, `*.example.com`. `pinData` is empty. Workflow is exported inactive.
