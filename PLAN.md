# Adhera implementation plan

Planning baseline agreed on 10 December 2026. This document combines the product handoff and the ten discovery batches. It records product decisions, proposes an implementation order, and identifies approvals and values still needed for live enrollment.

## 1. Product, scope, and success

Adhera helps patients follow prescribed medication schedules and gives pharmacists the information they need to identify adherence barriers and follow up. The patient and caregiver experience is in an Android and iOS app. Pharmacists and authorised staff use a browser dashboard. The pilot is a formal study from its first day across independent Nigerian healthcare organisations. English is the initial language.

- **Who can enroll.** Adults who manage their own accounts, with any chronic condition the participating facilities manage. Study staff confirm final eligibility under the approved protocol. The planning envelope is up to 100 participants across 2–3 organisations, subject to the recruitment decision.
- **What a patient should accomplish first.** Claim or create an account, link to their facility, see their approved schedule on Today’s doses, and record a dose response. The patient can see the result in their timeline. The pharmacist can see it for the assigned patient.
- **Pilot scope.** Facility and staff administration, patient onboarding, versioned medication management, dose schedules and reminders, offline dose responses, patient and staff adherence views, concerns and interventions, secure chat, dose video, scoped caregiver access, a clinically reviewed starter education library, study enrollment and withdrawal, the approved validated questionnaire, a central research dashboard, and audited pseudonymised exports.
- **Deferred scope.** Guardian-managed enrollment, clinical support for dependent adults or minors, automated variable doses and tapers, cross-organisation transfers and shared care, broad drug-catalogue integrations, prescribing and EHR connectivity, dispensing and device integrations, AI risk scoring or video analysis, teleconsultation, advanced BI, multilingual content, and billing. Guardian-managed profiles are the first post-pilot design priority.
- **Clinical boundaries.** Pharmacists and prescribers retain responsibility for clinical decisions. Adhera records activity and connects users to their care team. Missed-dose screens direct patients to their prescription or team. Chat and concern screens display site service expectations and approved emergency guidance. Video reviewers assess supporting evidence and record their own review outcome.

| Measure | Definition or use |
| --- | --- |
| Primary product measure | On-time dose response rate. Count eligible tracked opportunities with an eligible response within the agreed window. Agree the qualifying responses, denominator, time basis for offline entries, and success target before the pilot. |
| App-recorded adherence | Eligible scheduled opportunities recorded as Taken divided by eligible scheduled opportunities. Count Skipped, explicit Missed, and Unreported in the denominator after the cutoff. Exclude unscheduled PRN use and authorised cancellations. Confirm late entries, holds, pauses, admissions, and exception rules with the protocol. |
| Video coverage and turnaround | Report required opportunities, submitted clips, completed reviews, review outcomes, and time from submission to review. Display these separately from dose responses. |
| Research outcome | The approved validated instrument at baseline and follow-up, using the exact validated version and scoring. The supervisor decides the primary research endpoint, analysis, and timepoints. |
| Supporting indicators | Activation after profile confirmation and first active regimen, weekly engagement, reminder response, concern handling and intervention outcomes, failed notifications and uploads, and suspicious access attempts. Keep the definitions visible in dashboards. |

## 2. Access and tenancy

The permission boundary combines authenticated identity, role, organisation or facility membership, patient assignment, and current delegation. A single Supabase backend serves both clients. Every relevant request, subscription, background job, attachment access, and export has a verified scope. The database stores the authoritative records.

| Actor | Access and authority |
| --- | --- |
| Adult patient | Manage their own profile, join a facility by invitation or an authorised linking workflow, view approved medications, draft medication entries or changes, record own dose responses, submit required videos and concerns, message the assigned team, see adherence, manage caregiver access, complete study assessments, and request withdrawal. |
| Caregiver | Use their own mobile account. See only explicitly granted medication schedule, adherence summary, and selected alerts for linked patients. Dose logging and access to concerns, chat, and videos are deferred. |
| Assigned pharmacist | Work with assigned patients in an authorised facility. Review and activate regimens, monitor dose history, respond to messages and concerns, review videos, and record interventions. |
| Designated backup pharmacist | Cover assigned patients at the same site for video, messaging, and concern follow-up. Access depends on the covering relationship. |
| Facility administrator | Set up site staff, settings and patient assignments, and see authorised operational reporting. Clinical content requires a separate clinical assignment. |
| Organisation administrator | Manage the organisation’s facilities, memberships, and applicable rules. Authority stops at the organisation boundary. |
| Study coordinator and authorised exporter | See approved pseudonymised study details in the central dashboard across participating organisations. A designated study role can generate an approved export. Every export has an audit record. |
| Platform operations | Manage technical onboarding, support, reliability, and incident response. Exceptional access to clinical content must be separately authorised, time-limited, and audited. |
| Future guardian or representative | Model representative authority as an explicit relationship distinct from a caregiver grant. Keep patient identity distinct from login identity to support people who cannot manage their own accounts. Guardian verification, consent, assent, and supported ages need approval for a future release. |

Allow scoped staff membership at multiple facilities or organisations. Every study participant has one designated study site. Treat organisation and facility selection as navigation context that the server verifies. Use an authorised matching process for duplicates and invitations. Avoid merging records by name or phone alone, and reserve transfers and cross-site record sharing for explicit future workflows.

## 3. Workflows and screens

### 3.1 Identity, first use, and enrollment

1. Patient opens Welcome, signs in with a verified phone and SMS code, and completes profile and privacy notice steps. Capture only the profile, contact, accessibility and care context needed for the approved purpose. Restrict access to date of birth and other identifiers. Support returning users with a verified session and route them to Today’s doses or outstanding setup.
2. Patient enters a facility invitation or opens a secure claim link. Pharmacist-assisted registration starts from the dashboard and records the creating staff member and intended facility. Validate the claim and assignment server-side. Define expiry, reuse, mismatch, revoked invite, duplicate candidate, resend limits, and recovery before implementing auth.
3. Before linking, allow profile setup and invitation acceptance. After linking, show Today’s doses. If there is no active regimen, show an actionable setup or pending-verification state. Make invitation and notification links safe through sign-in, expiry, lost membership, and app restart.
4. Site staff confirm study eligibility and record protocol consent separately from the ordinary app account. Store consent purpose, version, subject, actor or representative, scope, date, and withdrawal. Record study cohort, assigned site, enrollment status and timepoints under a pseudonymous study ID.
5. Staff signs in through an individual account with required MFA. Provide authorised facility selection and keep sessions scoped as assignments, roles, or memberships change.

### 3.2 Medications and effective regimens

- Capture generic name, brand when relevant, strength, formulation, dosage form, dose amount and unit, route, patient-facing instructions, indication, source or prescriber, facility, effective dates, and relevant notes. Use structured manual entry for the pilot.
- Let patients draft new medications or propose changes. Show who entered the information and who verified it. A pharmacist confirms the regimen and effective date before it creates reminders. Preserve provenance and historical versions. A patient-entered draft must be distinguishable from a verified clinical regimen.
- Support draft, pending verification, active, paused, discontinued, completed, and superseded states as applicable. Preserve the historical dose opportunities and events linked to the exact previous regimen version. Regenerate future opportunities under the approved change and retain the reason for authorised cancellations.
- Represent fixed times, multiple daily times, selected weekdays, start and end dates, one-time doses, and elapsed intervals anchored to a pharmacist-approved start. Keep actual-use PRN logs separate from expected-dose generation. Confirm timezone behavior, time changes, travel, and how inclusive boundaries work before freezing the scheduling rules.
- Record which regimens are tracked or outside pilot schedule support. Unsupported tapers and variable doses can coexist with tracked regimens and are excluded from tracked-dose metrics. Approved coverage must be clear on patient and staff reports.

### 3.3 Dose reminders, response, and offline behavior

1. Generate dated dose opportunities from the authoritative versioned regimen. In the app, show today’s and upcoming doses in chronological order. Let patients open dose details to see medication, dose, instructions, and permitted actions after authorisation.
2. Deliver a privacy-preserving reminder with a deep link to the dose. Keep medication names and clinical content out of lock-screen payloads. Use local scheduling for near-term offline reminders where feasible and coordinate it with backend-managed push, retry, quiet-hour, and stop-on-response rules. Record delivery attempts and distinguish acceptance by a push service from confirmed device receipt when possible.
3. Record Taken, Missed, or Skipped, with an optional reason where appropriate. Snooze changes reminder timing and leaves dose classification alone. Whether to include Not sure, how it affects the reporting window, and which responses count as on time are protocol decisions. Set Unreported after the approved cutoff and keep it distinct from explicit Missed. Record author, client occurrence time, authoritative server time, and corrections.
4. Proposed one study-wide retry after 30 minutes, subject to approval and quiet hours. Confirm snooze bounds, quiet hours, the exact reporting window, and cross-device notification cancellation rules. Suppress obsolete reminders when a response or regimen change is known. An offline local response can suppress retries locally even while the server is waiting for sync.
5. Keep a limited, protected cache of upcoming doses and a durable queue for offline responses. Show pending, syncing, synced, and needs-confirmation states. Use stable client operation IDs to survive restart and retries. If the server has a conflicting response, show both entries and require the patient to confirm a correction before replacing the current response. Preserve both records in the audit history. Handle revoked access, obsolete dose versions, and out-of-order or duplicate sync.
6. Show adherence history by day, week, and month, with coverage, clear denominator rules, and independent video-review status. Give an empty state before enough observations exist. Label the percentage as app-recorded adherence.

### 3.4 Dose video

1. The study protocol defines which opportunities require a video. A required dose exposes Record video from the reminder or dose detail. Explain purpose and consent, prompt for camera access when recording starts, and use silent capture without requesting microphone access. Include an approved privacy prompt about filming other people or surroundings.
2. Capture, preview, discard, or rerecord in the app. Propose a 15-second cap. Define allowed format, size, and quality after measuring supported phones, mobile data, and review usability. Protect temporary files and clear them under the approved local lifecycle. The pilot offline guarantee covers schedules and dose responses. Persistent offline video queuing is deferred.
3. Show upload progress and retry on recoverable connection failures. Validate file type and size on the trusted path. Use private, scope-checked object storage with random object identifiers. Associate the uploaded object, dose, and conversation message once through an idempotent finalisation step. Handle interrupted uploads and abandoned objects without creating duplicate messages or complete review tasks prematurely.
4. Place submitted clips in the assigned pharmacist’s queue and allow the designated site backup to review. Show clips in the related secure conversation. Review by end of the next working day, with site time zone, working calendar, notification, and escalation responsibilities agreed before launch.
5. Store reviewer, timestamp, outcome, and a note for exceptions. Use Accepted as supporting evidence, Unable to assess, and Follow-up needed. Record any approved resubmission request as a separate action. Keep these outcomes distinct from the patient’s dose report and preserve prior submissions and review records.
6. Record an independent dose response if the patient cannot send a required clip. Show it as outstanding in the timeline. Use distinct states for not required, required and outstanding, uploading, submitted, reviewed, and expired or deleted, with review outcome as its own field.
7. Supply short-lived viewing links only to authorised parties and account for revocation and expiry. Start the approved deletion window when the review is completed. Approve a policy for abandoned, outstanding, or never-reviewed files and any study hold. Preserve permitted audit and review metadata after file removal and verify retry-safe deletion.

### 3.5 Caregiver permissions

Create a secure invitation for the intended caregiver and let them accept using their own account in the same app. Support an authorised linked-patient switcher and the permission status for each relationship. Grant schedule, adherence summary, and selected alerts separately, with permissions off until granted. Audit the grant, acceptance, changes, expiry, and revocation. Enforce changes promptly in API, subscriptions, notification jobs, and cached views. Address stale invite and link reuse cases and confirm the allowed number of caregivers and contact verification flow.

### 3.6 Concerns, chat, interventions, and education

- **Concerns.** Include forgetfulness, side effects, affordability, difficulty understanding instructions, medicine unavailable or out of stock, and difficulty following the schedule. Capture free text, related medication and timestamp when relevant. Optional concern attachments require approval and use the same scoped upload policy. Support Submitted, Viewed or Assigned, In follow-up, and Resolved or Closed. Use an approved urgent-care message and human triage.
- **Secure chat.** Support one-to-one patient-to-assigned-pharmacist text and dose video, with authorised backup coverage. Access follows the conversation’s patient and facility. Publish site hours and expected reply time. Show an explicit empty state, sending or failure state, and retry. Confirm whether delivery or read indicators are reliable enough to expose. Keep messages out of lock-screen previews and generic support logs.
- **Clinical follow-up.** Queue low adherence, repeated missed or unreported doses, new concerns, and submitted videos within assignment scope. Clinical leads approve alert thresholds. Pharmacists record concern category, action, outcome, optional date for follow-up, and a brief note as needed. Keep assignment and status changes attributable. Route overdue clinical work to site leads.
- **Education.** Offer a starter English library organised by condition, medication category, or general adherence. Display the source or appropriate attribution, reviewer, version, and date reviewed. Use plain English and clinician-approved content.

### 3.7 Study dashboard, assessments, and exports

- Central coordinators see approved participant-level pseudonymised study information across organisations. Define fields, site-level filters, completion and withdrawal indicators, and permitted detail before building the final views. Keep clinical and research access logically distinct.
- Capture the approved instrument ID and version, language, timepoint, responses, scoring metadata and validated score. Confirm licensing, recall period, baseline and follow-up schedule, and analysis before configuring it for real participants.
- The designated exporter can generate an approved pseudonymised CSV or Excel dataset. Define the required release format and fields with the study team. Exclude names, phone numbers, emails, addresses, raw message content, and video object paths by default. Record scope, requester, generation time, output status, and applicable expiry. Restrict download to authorised users and preserve the version of the dataset definition.
- Provide individual adherence, weekly and monthly trends, engagement, interventions, assessment completion, and baseline-to-follow-up reporting as appropriate for each role. Document gaps and measures so site and cohort comparisons use equivalent definitions.
- Let a participant request study withdrawal in the app. The study team records effective date and outcome and applies the protocol to future collection, already retained research records, and any requested deletion. Keep ordinary care status and study status distinct.

### 3.8 Screen inventory

| Surface | Views |
| --- | --- |
| Patient mobile | Welcome, phone verification and recovery, onboarding and facility linking, Today, profile and care team, medication list and draft editor, regimen and dose detail, reminders and response entry, video record and preview, upload status, adherence timeline and charts, concern report and history, chat, education library, invitations and caregiver permissions, preferences and quiet hours, privacy and consent, assessments, study status and withdrawal. |
| Caregiver mobile | Sign-in, invitation acceptance, linked-patient switcher, authorised schedule and adherence, selected alerts, and permission status. |
| Pharmacist web | Staff sign-in and MFA, organisation and facility selector, overview, assigned patient list and search, patient details, medication history and verification, adherence timeline, concern list and detail, chat, video queue and review, intervention notes, and operational reports. |
| Administration and study web | Staff memberships and assignments, authorised site preferences and hours, study enrollment, consent and instrument configuration, central pseudonymised dashboard, export request and history, and authorised audit and operational views. |

## 4. Data model and invariants

Finalise an ERD and access matrix during discovery. Use relational foreign keys and constraints, UUID identifiers for application entities, timezone-aware timestamps, and explicit tenant and patient ownership. Names below are proposed schema identifiers. Store tenant scope through authoritative relationships and validate any denormalised scope fields. Derive current state from auditable events or maintain it atomically alongside them.

| Group | Proposed entities and important relationships |
| --- | --- |
| Organisations and people | `organisations`, `facilities`, `profiles`, `memberships`, `patient_profiles`, `patient_facility_links`, `patient_care_team`, `caregiver_relationships`, and invitation records. Model active dates, staff role and site, assignment and backup coverage, subject and acting identity, permission grants, expiry, and revocation. |
| Privacy and study | `consents`, studies or cohorts, `study_enrolments`, instrument definitions and versions, `adherence_assessments`, and `research_exports`. Store consent versions and purposes, pseudonymous study IDs, study site, group and timepoints, responses and scoring metadata, withdrawal history, and export criteria and status. |
| Health and medication | `conditions` and patient-condition links, `medications`, `medication_regimens`, and `regimen_schedule_rules`. Capture structured medication fields, version boundaries, clinical provenance, schedule rules and timezone. |
| Dose tracking and alerts | `dose_opportunities`, `dose_events`, device or push tokens, and `notification_jobs`. Include source regimen version, due time, current response, actor, timestamps, operation ID, reminder attempt, and job status. Represent cancellations, coverage and PRN without inventing a scheduled dose. |
| Secure communication | `conversations`, authorised participants, `messages`, `message_attachments`, `video_submissions`, and `video_reviews`. Link the object and associated message to the dose and the scoped conversation. Record author, reviewer, outcome, exception note, upload state, and retention dates. |
| Clinical follow-up | `concern_reports` and `interventions`, linked to patient, facility, author, medication if relevant, conversation or concern if relevant, status, and follow-up. |
| Education and audit | Reviewed education content and versions, and append-only or tamper-evident `audit_logs` linked to actor, role, action, resource, facility, timestamp, and correlation identifier. |

- Define uniqueness and validation for claim tokens, active study enrollment, study IDs, generated dose occurrences for each regimen version, client operation IDs, job attempts, and upload finalisation. Explicitly decide which active assignments and memberships may coexist.
- Check that schedule activation, high-impact permissions, dose corrections, state transitions, and corresponding audit records are committed consistently, including under concurrent or repeated requests.
- Query with scope and indexed patient IDs, organisation and facility IDs, status, due time, creation time, regimen version and assignment. Use composite indexes for actual site and queue queries. Evaluate indexing against realistic seeds before adding more.
- Confirm lifecycle policy for clinical history, consent, research, technical logs, backups, and files. Apply actual deletion and approved holds according to each category’s lifecycle. Keep signed media and export URLs short-lived, and document residual access until expiry.

## 5. Architecture, integrations, and failure handling

| Area | Direction |
| --- | --- |
| Mobile | React Native, Expo, TypeScript, Expo Router under `src/app/`, and NativeWind. Keep non-route code outside the route tree. Use tested configuration for app links, secure sessions, push, and camera. |
| Web | Next.js and TypeScript for staff, clinical, administration, and study views. Verify the chosen supported release when adding the workspace. Keep the client lean and use server boundaries for privileged operations. |
| Backend | Supabase Auth, PostgreSQL, private object storage, and trusted functions or endpoints. RLS and scoped access policies govern routine reads. Trusted endpoints perform writes, enforce authorization and validation, and record audit events. A service key stays on trusted infrastructure. |
| Background processing | Scheduled jobs or server-side workers generate doses, reconcile reminders, update unreported states, expire claims and stale uploads as needed, generate exports, and apply retention. Specify ownership and monitoring per job. |
| SMS | Patient OTP and verification through an approved provider. Confirm Nigerian delivery, limits, pricing, test numbers, abuse controls, and account recovery. During an outage show a clear retry or facility-support path. |
| Notifications | Expo Notifications, with APNs and FCM configuration via the selected dispatch path. Test local and remote behavior on real Android and iOS development builds. Process provider errors, disabled permissions, stale tokens, and token refresh. |
| Storage | Supabase private buckets as the baseline for dose videos and attachments, with scope-checked upload and viewing. Use private storage for research export files with separate access and short expiry. |
| Chat and dashboards | Supabase realtime is the proposed first choice for authorised chat updates, with explicit reconnect and a refresh path. Set refresh cadence and performance targets for dashboards during the discovery and load-testing work. |

- Treat repeat delivery as expected for client requests and background jobs. Use durable state, bounded retries and backoff, per-operation deduplication, reconciliation, and manual recovery for persistent failures. A partial upload or export needs a visible pending or failed state and a safe way to retry. Audit privileged actions and avoid logging health content.
- Sensitive writes check effective role and assignment on every request. Route changes and revoked memberships trigger revalidation. Use secure mobile session storage, least-privilege credentials, transport encryption, environment-scoped secrets, and authorisation for downloads and realtime subscriptions. Rate-limit auth, invites, messaging, uploads and exports.
- Design for slow networks and low digital literacy. Use accessible touch targets, system text sizing, contrast, screen-reader labels, clear permission and empty states, focused loading states, and feedback that distinguishes saved from pending. Validate performance on the agreed device matrix instead of relying on simulator behavior.
- Keep reminders, patient names, medication details, videos, and health content out of generic analytics and crash reports. Audit access-sensitive changes including assignments, medication versions, consents, caregiver access, video reviews, exports, and exceptional support access.

### Current mobile baseline and repository rules

The workspace inspected during discovery resolved Expo `58.1.2`, React Native `0.88.2`, React `19.3.0`, Reanimated `4.7.1`, and Worklets `0.13.0` in `package-lock.json`. The Expo Router entry point was already configured. Recheck the workspace and lockfile before changing dependencies. Match the Expo SDK documentation to the actual installed major version. [Expo SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/) · [Expo documentation index](https://docs.expo.dev/llms.txt)

NativeWind is confirmed. Its SDK 58 release candidate `5.0.0-rc.2` pairs with `react-native-css 4.0.0-rc.1` and lists Expo `58.1.0` and React Native `0.88.1`. Evaluate the candidate on the workspace’s exact versions in development. A verified stable combination is a live pilot release condition. Record the tested pair and confirm Android and iOS styling, themes, and build behavior before making the production pin. [NativeWind release notes](https://github.com/nativewind/nativewind/releases/tag/5.0.0-rc.2)

Follow `AGENTS.md` for commands. The inspected repo uses npm, so use `npx expo install <package>`, `npx expo start`, `npx expo lint`, and `npx tsc --noEmit`. Use the Bun equivalents if a Bun lockfile becomes the project standard. Use Expo Doctor to diagnose dependency alignment and review compatibility before applying fixes. When native folders are generated, use Expo configuration and plugins. Use EAS for cloud build, signing, controlled distribution, and approved update delivery. Recheck platform distribution options when accounts, devices, and cohort access are known. [Expo Router](https://docs.expo.dev/router/introduction/) · [SDK 58 notifications](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/) · [SDK 58 camera](https://docs.expo.dev/versions/v58.0.0/sdk/camera/) · [EAS Build](https://docs.expo.dev/build/introduction/)

## 6. Step-by-step delivery

Work in this order unless an approved dependency changes it. Each stage includes a demonstrable workflow and test evidence. Confirm values only where the stage depends on them. Keep synthetic work moving for unresolved study decisions with a safe test fixture or clearly marked placeholder.

| Stage | Implement or confirm in order | Exit evidence |
| --- | --- | --- |
| 0. Discovery and foundations design | Inventory the existing mobile app. Confirm participating roles, approved data purposes, and governance owners. Produce the ERD, permissions matrix, dose and video state models, and clickable prototypes for Today, caregiver invites, and video review. Evaluate the NativeWind pairing on both platforms. Select workspace placement for the Next.js app and shared contracts. | Reviewed entity and permission models, prototypes, initial device checks, and open decisions assigned to owners. |
| 1. Environments and scoped identity | Establish local synthetic data, shared synthetic staging, production boundaries, and CI. Create tenant and facility records, membership and assignment models, audit foundations, RLS policies and storage boundary tests. Build OTP, MFA, invites, account linking, and session recovery. | In staging, users from two independent organisations can sign in under the expected roles, and tests reject unassigned or cross-tenant access. |
| 2. Patient records and schedule engine | Build Today, profile, and medication drafts. Implement pharmacist review and effective regimen versions. Create fixed-time, weekday, interval, one-time, and PRN workflows. Generate dated opportunities and coverage and reconcile future opportunities after approved changes. | Pharmacists approve sample regimens, and tested schedule fixtures verify timestamps, interval anchoring, historical preservation, and unsupported regimen coverage. |
| 3. Dose responses and reminders | Add the patient timeline, response entry, snooze, reporting cutoff, local reminders, remote delivery and retry, offline queue and conflicts, and coverage-aware adherence summaries. | On physical Android and iOS phones, demonstrate reminder-to-dose flow, reconnection, deduplication, audit history, and failure and recovery cases. |
| 4. Pharmacist, caregiver, and communication | Build patient lists, scoped backup access, concern triage, chat, service-hours display, interventions, caregiver invites and revocation, and reviewed education content views. | Each site rehearses patient-to-pharmacist follow-up and caregiver grant and revocation. Audit and assignment changes are visible. |
| 5. Video submission and review | Build camera and preview, private upload, secure conversation link and review queue, review outcomes, follow-up flags, monitoring, and retention jobs. | A selected synthetic dose is submitted, reviewed, and deleted in staging under tested policy, including network failure, permission denial, abandoned upload, and unauthorised file access. |
| 6. Study workflows and reporting | Add eligibility and consent, central study views and site-level reports, approved instrument and timepoints, withdrawal request routing, pseudonymised exports, and export audit. | The research team verifies study definitions, questionnaire scoring, export fields and counts, withdrawal treatment, and access boundaries on synthetic data. |
| 7. Quality, rehearsal, and pilot release | Verify the stable mobile dependency pair, test supported devices and operating systems, perform accessibility and clinical UAT, run backup restore and incident rehearsals, confirm production hosting and approved policies, train site staff, and distribute controlled builds for both platforms. | Sponsor and site readiness are documented, release checks pass, production monitors and support playbooks are ready, and formal permission to enroll real participants is in place. |
| 8. Pilot operations and closeout | Check enrollment and capacity, monitor primary and supporting measures, investigate incidents and overdue work, validate timepoints and exports, reconcile and close the study as approved, and document follow-up decisions. | Pilot review includes on-time response results, quality and access incidents, research deliverables, retention execution, and a post-pilot decision record. |

The draft handoff estimated 16–24 calendar weeks for the broader effort with a small team and a longer timeline for a solo part-time developer. Those are draft planning estimates. Live enrollment is readiness-driven. Re-estimate after staffing, study approvals, device coverage, and video workload are known.

## 7. Verification and release conditions

- **CI.** Check Expo lint and TypeScript before closing implementation tasks. Run appropriate web checks and focused automated tests. Test schema migrations, permission changes, and representative tenant data in staging. Keep build and environment secrets separate.
- **Unit tests.** Schedule generation across dates and timezones, interval anchoring, regimen version transitions, reporting cutoffs, adherence denominators, retry caps, idempotency keys, consent and permission evaluation, and approved questionnaire scoring.
- **Integration tests.** OTP and recovery, MFA and session expiry, invitation replay and duplicate accounts, RLS and attachment authorization, backup access, notification and token errors, user and caregiver revocation, interrupted video uploads, retention deletion, export and download permissions, and audit consistency. Use two organisations and multiple sites where relevant.
- **Device and accessibility tests.** Both mobile platforms, foreground/background and locked screen, push denial, denied camera access, silent recordings, limited storage and weak connectivity, large text, assistive navigation, error feedback, and offline state across restart. Confirm minimum OS, supported device mix, performance targets and distribution prerequisites.
- **Clinical and research acceptance.** Each site rehearses realistic schedules, unsupported coverage, dose responses and missed-dose guidance, video review and backup coverage, escalation and consent. The research team reconciles assessment scoring, timepoints, coverage, pseudonymisation and exports against fixtures.
- **Operational readiness.** Restore a backup into a controlled environment, verify rollback and alert routing, test limits and the new-invitation pause, rehearse incident response, validate capacity, and confirm who responds outside site hours. Confirm complete clinical, research, privacy, and institutional approval before real patient data enters the system.

## 8. Environments, observability, and costs

- **Environments.** Local development, shared staging with synthetic data, and production with approved data. Maintain separate credentials, buckets and test accounts. Use production-only participant information and approved operational access. Build and distribute both mobile platforms through the selected controlled channels and validate rollback before enrollment.
- **Observability.** Central operations monitors job backlog, push and SMS failures, interrupted uploads, sync conflicts, export and deletion failures, capacity and spend, application errors, backup health, and attempted unauthorised access. Site leads monitor overdue reviews and concerns within their facility. Define event fields, thresholds, deduplication, severity, escalation and service owners. Use aggregate counters and scoped operational IDs without clinical content in technical telemetry.
- **Cost model.** Budget is open. Estimate SMS sends and retry traffic, storage using videos per participant, clip size and retention, streaming traffic and signed access, database load, hosting, accounts, and recovery capacity. Quantify pharmacist time using expected submissions and review duration. Review quota, vendor fallback and alert thresholds before accepting real data. Near approved limits, pause new invitations and protect capacity for enrolled participants while the budget owner decides. Define the escalation and service behavior when the cap is reached.
- **Production scorecard.** Track on-time response rate, activation, recording coverage, upload success, video turnaround and queue age, clinical follow-up, research assessment completion, retention execution, and security and reliability incidents. Agree baselines, thresholds and owners before enrollment.

## 9. Assumptions and proposed defaults

| Item | Planning treatment |
| --- | --- |
| Cohort size | Plan for up to 100 participants across 2–3 organisations until recruitment targets and site commitments are approved. |
| Study structure | Provisionally support externally assigned groups and configurable timepoints. The supervisor and protocol determine design, comparator, group count, and analysis. |
| Reminders | Propose one retry after 30 minutes and one shared reporting-window rule. Confirm the cutoff duration, permitted response states, quiet hours, and snooze before live use. |
| Video | Propose up to 15 seconds and silent capture. Silent capture is agreed. Duration, format, maximum file size, review checklist and retention values require approval. |
| Patient billing and education | Plan for a pilot without participant billing and a clinically reviewed starter education library. Review content availability and the owner of publication and updates. |
| Technical defaults | Prefer Supabase private buckets and scoped realtime where suitable, using trusted endpoints for writes. Decide precise service and provider choices when their requirements, limits and costs are known. |

## 10. Decision and risk register

Keep this register current during implementation. Owners below are roles to confirm with the team.

| Area | Open decision or dependency | Suggested owner and when needed |
| --- | --- | --- |
| Study protocol and sites | Named organisations, signed site commitments, formal approvals, recruitment sample and eligibility, study design and primary endpoint, assignment, timepoints, and analysis. | Sponsor and research supervisor before real enrollment. |
| Assessment | Approved instrument, valid version and language, applicability to the population, rights and licensing, administration schedule, scoring specification, and approved export fields and format. | Research supervisor and statistician before participant assessment and dataset release. |
| Privacy and hosting | Approved cloud region, data-controller and processor responsibilities, data-sharing arrangements, privacy impact assessment, vendor terms, access disclosures, cross-border questions, and incident response. Consult the institution and qualified Nigerian privacy advisers. | Privacy lead and participating institutions before production data collection. |
| Research permissions and consent | Dashboard field list and access, study IDs and identity matching across sites, recruitment and consent wording, withdrawal handling for previously collected data, and export expiry and access. | Study and privacy leads before central dashboard live data or exports. |
| Retention | Exact windows and deletion verification for care data, uploads, unreviewed clips, reviewed clips, messages, research files, audit history, device caches and backups. Approve legal and study holds and permitted retained metadata. | Privacy and study leads before affected data collection. |
| Schedule and dose metrics | Reporting window duration, timezones, quiet hours, snooze, late entries and corrections, qualifying response states, holds, pauses, admissions, exceptions, and dashboard or clinical alert thresholds. Approve the on-time target. | Clinical lead and statistician before live reminders and reporting. |
| Video operating policy | Which medicines or opportunities the protocol selects, evidence criteria, duration approval, file size, quality and bandwidth, consent wording, review calendar, backup staffing, overdue behavior, and resubmission rules. | Clinical lead and site leads before first live clip. |
| Clinical operations | Site service hours and reply targets, emergency guidance, case ownership and access when staff change, referral boundaries, and educational review. | Site and clinical leads before active patient messaging. |
| Auth and providers | OTP provider, recovery steps, rate limits and outage response, identity matching and invitation rules, staff MFA setup, and mobile credentials. | Technical lead and site administrators before live account creation. |
| Device and service readiness | Stable Expo and NativeWind combination, minimum OS versions and slow-network targets, mobile distribution route, accessibility and device matrix, recovery objectives, performance benchmarks, and monitoring owners. | Technical lead and operations before release. |
| Funding and capacity | Actual pilot budget, vendor quotas and backup capacity, spend limits and escalation thresholds, named budget owner, and staffing capacity. | Sponsor and operations before live enrollment and before higher usage. |
| Expansion | Guardian verification and consent or assent rules, variable schedules, and cross-organisation transfers. | Product, clinical and privacy leads after pilot validation. |

## Source material

- Product scope and decision baseline. `Adhera_Product_Requirements_and_Developer_Handoff.docx` dated 10 December 2026 and the ten Adhera discovery interview batches. Later interview decisions govern the pilot where the draft proposed a different rollout or scope.
- Backend references for implementation. [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control)
- Institutional review references cited by the handoff. Confirm applicability, current versions, and institutional policies with the responsible reviewers. [Nigeria Data Protection Act](https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf) · [NDPC implementation directive](https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf) · [National health research ethics code](https://www.nhrec.net/nhrec/National_Code_for_Health_Research_Ethics_v7.0.pdf) · [OWASP MASVS](https://mas.owasp.org/MASVS/)
