# Supabase production cutover runbook

This is an execution checklist, not approval to cut over. The current InsForge deployment remains authoritative until the owner records an explicit GO for a specific maintenance window. The Supabase project used for rehearsal is not production.

## Hard gates

Do not begin production changes unless all are true:

- Ticket 05 is accepted with a GO decision; no unresolved data, authorization, recovery, or required browser-flow discrepancy remains.
- Ticket 01's encrypted archive has an independent protected copy, with its passphrase stored separately and restore access verified.
- Custom SMTP and real-account password recovery have been tested end-to-end. OTP expiry is at most ten minutes.
- The target production project, plan/region, credential owner, deployment target, and backup/restore owner are recorded in the protected operations record. Do not put secrets in this document or Git.
- A final-cutover rehearsal has measured the complete write-freeze-to-reopen interval, and the owner has approved the maximum outage.
- A tested recovery procedure covers both before and after target writes, including preservation/reconciliation of new payments and documents if InsForge cannot be used.
- The owner has named the go/no-go decision maker and approved the exact start/end of the maintenance window.

If any gate is false or unknown, stop. Do not change `APP_BACKEND`, deploy, disable InsForge, or reopen writes on Supabase.

## Preparation (before the maintenance window)

1. Confirm that the production target is distinct from the rehearsal project. Verify project ref and deployment configuration without printing keys or connection strings.
2. Configure the production deployment with the intended Supabase URL, publishable key, server-only secret key, callback/site URLs, and server-side Auth settings. Keep `SUPABASE_DB_URL` restricted to migration/backup tooling; it is not an app runtime variable.
3. Build and test a fresh production artifact with `APP_BACKEND=supabase`. Run the complete automated test suite and the staged Supabase API/browser smoke tests against the production target without real production writes.
4. Prepare the final export and delta-import commands from the rehearsal record. Confirm they are idempotent and guarded to the exact target project ref. Have a second operator verify the source and target labels.
5. Capture a protected, independent target database and Storage backup and verify its restore before cutover. Confirm sufficient retention and the named owner.
6. Announce the approved maintenance window and write-freeze instructions. Verify that a tested deployment rollback and a data recovery plan are available.

## Cutover window

1. At the approved start time, freeze every InsForge write path: application APIs, Staff/account lifecycle, uploads/deletes, scheduled jobs, import scripts and direct operator writes. Keep reads available only if doing so cannot create inconsistent behavior. Record the freeze timestamp.
2. Export the final source snapshot and file delta. Reconcile it against the rehearsal snapshot; do not infer missing ownership or silently discard records/files. Stop if any required ID, link, owner, amount, payment balance, or file checksum differs unexpectedly.
3. Apply the final delta to the exact production Supabase project. Run the complete read-only reconciliation and confirm there is one authoritative writer before deployment.
4. Deploy a fresh build with `APP_BACKEND=supabase` and production Supabase configuration. Do not use rehearsal credentials. Require users to authenticate again; expire obsolete InsForge cookies and clear account-scoped client cache through the normal sign-out/account-change behavior.
5. Before reopening writes, run the approved smoke matrix with real authorized accounts: sign-in/recovery, Rooms, Staff permissions, Tenant/gallery, Contracts, utility metrics/pricing, invoice create/payment/carry-forward, PDF/Excel, Dashboard and PWA reauthentication. Verify anonymous, disabled, Staff-forbidden, and cross-owner cases remain denied.
6. Record smoke-test evidence, deployment/build ID, freeze duration, reconciliation result, backup ID, and decision maker. Reopen writes only after an explicit GO. From this point Supabase is the sole writer; do not dual-write to InsForge.

## Rollback and post-write recovery

- **Before Supabase accepts writes:** freeze target writes, keep InsForge authoritative, and roll the app back to the last known InsForge build/config. Reconcile any read-side effects and verify InsForge health.
- **After Supabase accepts writes:** do not simply switch `APP_BACKEND` back to InsForge. Freeze writes on both sides, take a protected target snapshot, export every post-cutover payment/document/account/file change, compare IDs, timestamps, balances and checksums, and obtain a reviewed reconciliation plan. If source is unavailable or any change cannot be reconciled, keep writes frozen and recover from the verified target/archive path. There is no assumed reverse synchronization.
- Never restore over the only copy of post-cutover data. Preserve both source and target artifacts until reconciliation and recovery are signed off.

## Stabilization and InsForge retirement

Keep the source reachable and unchanged during the agreed observation period. Monitor API/Auth/SMTP/Storage errors, ownership denials, invoice/payment reconciliation, backups and comparable production latency. Take and restore-test a new independent backup after stabilization.

Only after explicit owner approval and successful production acceptance:

1. Verify every production route and workflow while InsForge is unavailable to the application.
2. Remove InsForge runtime SDK calls and source URL dependencies from active application paths; retain migration/rescue tooling and protected archives according to the retention plan.
3. Remove obsolete InsForge runtime environment variables and credentials from the production deployment, then rotate/revoke them as appropriate. Do not remove credentials needed for the approved final source export or recovery until the owner confirms retention requirements are met.
4. Preserve source business data and encrypted recovery artifacts; retirement does not mean destructive deletion of the InsForge project or backups.

## Current state — 28 November 2026

**NO-GO; no production mutation performed.** Ticket 05 remains in progress. SMTP/real-account browser acceptance, a demonstrated post-target-write recovery, production downtime measurement and an equivalent performance comparison are open. Ticket 01's independent archive copy is also awaiting owner confirmation. The current Supabase configuration is for the rehearsal project, and the repository defaults `APP_BACKEND` to `insforge`.
