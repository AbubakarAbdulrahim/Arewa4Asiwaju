# Known issues and launch blockers

Status checked 2026-12-29.

- **Production validation incomplete:** the Cloudflare Worker and domain are reported live, but production smoke-test evidence and deployment health checks are not recorded here.
- **Supabase target is staging:** all current versioned migrations are applied to staging; no production database target has been identified or migrated.
- **Staging notice is a draft:** local staging registration is enabled with the proposed `a4a-staging-v1` notice. Production registration must remain off until the responsible organisation approves the controller details, processing basis, notice and retention schedule and the complete flow passes controlled tests.
- **SMTP and monitoring unverified:** registration and card creation do not send email. Member portal sign-in and account recovery still depend on email OTP delivery, which has not been verified. Production alerting and provider delivery monitoring are not documented.
- **Scheduled jobs need confirmation:** scheduled notification and registration-cleanup invocations have not been independently verified. This repository currently has no custom Worker scheduled handler or checked-in Cron Trigger configuration.
- **Card recovery is manual:** card generation runs in the request path; no scheduled sweep retries stale `processing` jobs. Do not expect a Cron Trigger to complete card jobs until a reviewed sweep endpoint is added.
- **Cloudflare cache change unverified in production:** Cache Components and Partial Prefetching are disabled. Public Supabase content queries use Next.js `unstable_cache` with 60-second revalidation and the existing invalidation tags. The local production build passes, but the change has not been deployed or verified in the Workers runtime.
- **Recovery unverified:** production backups and Storage object backup are not configured or restore-tested.
- **Security audit limitation:** the latest dependency audit identified five high-severity findings within a development-only dependency chain under `eslint-config-next`; the production dependency audit returned no high findings in the earlier Phase 9 check. Resolve or document the dev-chain findings before treating CI/developer tooling as fully cleared.
- **Launch tests outstanding:** no production registration, public QR verification, admin MFA, backup restore, member sign-in email delivery, RUM/Core Web Vitals or production access-control tests have been run. Staging open registration and card PDF download passed. No initial administrator has been assigned yet.

This list must be updated with an owner and closure evidence for every item before public launch.
