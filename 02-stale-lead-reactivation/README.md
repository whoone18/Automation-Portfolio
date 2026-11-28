# Stale Lead Reactivation

Every Monday at 9:00, fetch open leads inactive for 30+ days, have Claude draft a short personalized follow-up for each, and save it to the CRM as a draft awaiting human review. Nothing is sent automatically.

## Flow

```
Weekly Schedule -> Fetch Stale Leads -> Split Leads -> Claude Draft Reactivation (batched) -> Pair Draft With Lead -> Save Draft For Human Review
```

## Setup

1. Import `workflow.sanitized.json` into n8n (Workflows > Import from file).
2. Create two **Header Auth** credentials and select them on the matching nodes:
   - Anthropic: header name `x-api-key`, value = your API key
   - CRM: header name/value as required by your CRM
3. Replace the placeholder URLs (`crm.example.com`, `hooks.example.com`) with your sandbox endpoints.
4. Test with synthetic data from `sample-payload.json`:

```
Use 'Execute Workflow' in n8n and pin the sample-payload.json data on the Fetch Stale Leads node (remove pinned data before exporting).
```

## What this demonstrates

Human-in-the-loop design, API batching to respect rate limits, and index pairing between Claude output and source leads.

## Sanitization notes

Placeholders: `YOUR_ANTHROPIC_CREDENTIAL_ID`, `YOUR_CRM_CREDENTIAL_ID`, `YOUR_WEBHOOK_ID`, `*.example.com`. `pinData` is empty. Workflow is exported inactive.
