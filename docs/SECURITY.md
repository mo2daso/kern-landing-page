# Security and scope

This is a public frontend demo. LocalStorage is convenient persistence, not authentication, encryption or access control. Anyone using the same browser profile can inspect or change its demo data. Use fictional records only.

## Implemented controls

- Zod validates form and stored record shape, lengths, email syntax, dates, enums and renewal date order.
- Duplicate emails are checked case-insensitively; stored records require unique IDs and emails.
- React renders record values as text. No HTML injection API is used for subscriber content.
- CSV cells are quoted and escaped. Leading formula characters are prefixed to reduce spreadsheet formula execution risk.
- Delete/reset actions have confirmation dialogs.
- Storage failures are surfaced; failed writes do not replace the current state.
- No API keys, real customer data, credentials or external data submission endpoints are included.
- Vercel configuration supplies nosniff, referrer, framing, permissions and Content Security Policy headers. Fontshare's official style/font hosts are allowlisted. Inline styles are required by charts and styled interface elements; inline scripts are not permitted.

## Verification boundary

The dependency audit found no known vulnerabilities on 1 December 2026. Unit checks cover validation, CSV escaping and persistence failures. Browser checks confirmed a literal HTML-like company name displayed as text. These are targeted checks, not a penetration test or a guarantee that dependencies remain vulnerability-free.

Vercel headers and deep-link behavior still need verification after the owner deploys. Vite preview does not apply Vercel-specific headers. No server, multi-user authorization or financial transactions exist to audit in this assessment.
