# Turnstile deployment

Do not merge this branch until the verification Worker is operational.

1. In Cloudflare Turnstile, select the existing widget and rotate the exposed secret. Confirm allowed hostname(s): artesiafloor.com and www.artesiafloor.com (if used).
2. Create a Cloudflare Worker for the verification API. Deploy the ES module in cloudflare/turnstile-worker.mjs. This Worker does not replace the website or change its main DNS records.
3. In Worker Settings > Variables and Secrets: add TURNSTILE_SITE_KEY as Text and TURNSTILE_SECRET_KEY as Secret, using the newly rotated secret. Never commit the secret or paste it into chat.
4. In Worker Settings > Domains & Routes, add Custom Domain api.artesiafloor.com, provided the hostname is not already in use. No main-domain DNS change is required.
5. Verify GET https://api.artesiafloor.com/config with Origin https://artesiafloor.com returns only the public site key; POST /verify with a fake or missing token must be rejected; unknown origins rejected. Test an actual token from the widget, including expired/reused token rejection.
6. Merge this branch once the Worker is configured, then confirm Contact page layout and successful WhatsApp opening without sending a real message. If it fails, revert the merge.

The website is static and still has direct WhatsApp links; those intentionally remain available. Turnstile protects the structured form verification flow only, not WhatsApp itself. There is no database or enquiry submission API; only the token is sent to the Worker. The reserved tracking event is triggered after successful verification, not before.
