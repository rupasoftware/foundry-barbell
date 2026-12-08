---
description: "Tasks to prepare and validate the Foundry Barbell 1.0.0 release"
---

# Foundry Barbell 1.0.0 Release Tasks

**Basis.** [Approved plan](plan.md), [specification](spec.md), [research](research.md), [data model](data-model.md), [public contract](contracts/public-contract.md), and [validation guide](quickstart.md).

**Organization.** The eight plan phases define the work order. Labels `[US1]`, `[US2]`, and `[US3]` map tasks to the P1 stories in the specification. Unlabeled tasks are shared prerequisites or milestones. `[P]` means a task can proceed in parallel with another eligible track once its dependencies are met. Use separate checkouts or jobs for commands that generate `dist` and coordinate edits to the same files.

**Progress.** Use this file as the implementation record. When starting a task, add the date, task ID, and in-progress status to the history. If it becomes blocked, update the status and record what is needed to proceed. Mark a task complete only after verifying its criterion, and record the SHA, outcome, and evidence reference. If a change affects a completed check, reopen the task and record the rerun. Keep credentials and submitted data out of the evidence.

**Files.** Task paths are relative to the repository root. `docs/deployment.md`, `.github/workflows/release.yml`, and `docker-compose.release.yml` are proposed new files for implementation. Test tasks reuse existing suites and add coverage where it is missing.

## Phase 1 — Analyze the Existing Implementation

Establish the baseline, confirm the contracts, and collect initial results.

- [ ] T001 Pin the baseline revision and record the tool versions used in the inventory. Files — `.node-version`, `package.json`, `package-lock.json`, `playwright.config.js`, `docker-compose.yml`. Dependencies — none. Completion — The history in this file records the SHA, Node/npm, Playwright and browser versions, Docker/Compose, locked dependencies, and the browser, language, width, and input matrix.
- [ ] T002 [P] Compare the page and forms with the contract and functional specification. Files — `specs/001-club-website/spec.md`, `specs/002-prepare-release/contracts/public-contract.md`, `src/app/config/navigation.js`, `src/shared/api/submissions.js`, `server/submissions/handler.js`. Dependencies — T001. Completion — The inventory lists anchors, language variants, endpoints, response codes, and catalog mappings. Each discrepancy includes a reproduction condition or verifiable evidence.
- [ ] T003 [P] Run the baseline suites and build profiles and compare preview with Compose. Files — `package.json`, `playwright.config.js`, `.github/workflows/ci.yml`, `docker-compose.yml`, `nginx.conf`, `specs/002-prepare-release/quickstart.md`. Dependencies — T001. Completion — Baseline results for lint, unit, integration, quality on all three profiles, and browser tests in CI mode are identified by SHA. Results distinguish Vite Preview from Nginx delivery and record differences in availability and 404 behavior.
- [ ] T004 [P] Identify owners and environments for release rehearsals. Files — `docker-compose.yml`, `.env.example`, `specs/002-prepare-release/research.md`. Dependencies — T001. Completion — Owners and availability are recorded for the host, HTTPS staging, official domain, image registry, deployment access, sandbox, and sender and recipient configuration. Evidence references omit credentials.
- [ ] T005 Consolidate coverage and prioritize baseline discrepancies. Files — `specs/002-prepare-release/spec.md`, `specs/002-prepare-release/plan.md`, `specs/002-prepare-release/tasks.md`. Dependencies — T002, T003, T004. Completion — A table in the history maps FR-001 through FR-012 to existing checks or gaps, with impact, reproduction, responsible phase, and applicable release blockers.

**Checkpoint.** T005 delivers priorities and evidence for phase 2.

## Phase 2 — Correct Inconsistencies

Stabilize shared checks and preserve existing contracts.

- [ ] T006 Correct obsolete reusable workflow interfaces after checking their consumers. Files — `.github/workflows/website-checks.yml`, `.github/workflows/ci.yml`, `package.json`, `playwright.config.js`. Dependencies — T005. Completion — Identified consumers remain valid. The `test:static` option has a supported execution path or was removed after checking its use. EmailJS, Puppeteer, and `PLAYWRIGHT_PREBUILT` were reviewed, and E2E in CI uses `dist` through `CI` mode.
- [ ] T007 Align the CI matrix with supported Node versions. Files — `.github/workflows/ci.yml`, `.github/workflows/website-checks.yml`, `.node-version`, `package.json`. Dependencies — T006. Completion — The matrix exercises Linux and Windows and includes Node 22 from the declared minimum and Node 24. The Node version pinned for release builds is recorded.
- [ ] T008 [P] [US1] Cover the reservation contract and its limits with a substitute provider. Files — `test/integration/submissions.test.js`, `server/submissions/handler.js`, `src/domains/home/data/content.js`. Dependencies — T005. Completion — Valid cases preserve indices and return HTTP 201 with the reference also in the notification. Rejections and delivery failures prevent confirmation. Cases cover the [data model](data-model.md) definitions of `Reservation request.Name`, `Reservation request.email`, `Reservation request.phone`, `Reservation request.notes`, `Reservation request.plan`, `Reservation request.track`, `Reservation request.coach`, `Reservation request.time window`, and `Reservation request.reference` (FR-001 and FR-002).
- [ ] T009 [US1] Cover the newsletter contract with a substitute provider. Files — `test/integration/submissions.test.js`, `server/submissions/handler.js`. Dependencies — T008. Completion — Tests verify HTTP 204 after acceptance, rejection without notification, and delivery failure without confirmation. Validation and minimization follow `Newsletter request.email` in the [data model](data-model.md) (FR-002).
- [ ] T010 [P] [US1] Complete missing browser scenarios for both forms. Files — `test/e2e/submissions.spec.js`, `test/e2e/home.spec.js`, `playwright.config.js`. Dependencies — T005. Completion — Against the production build, simulated responses cover success, rejection, unavailability, and retry. Tests verify retained values, prevention of repeat submissions while pending, reopening the reservation form, and the completed newsletter state (FR-008).
- [ ] T011 [US1] Resolve reproduced discrepancies in existing visitor journeys. Files — `src/domains/home/sections/BookTraining.vue`, `src/app/layouts/components/NewsletterSignup.vue`, `src/shared/api/submissions.js`, `server/submissions/handler.js`, `src/app/i18n/locales/pt-BR.json`, `src/app/i18n/locales/en.json`, `src/app/i18n/locales/es.json`. Dependencies — T008, T009, T010. Completion — Each correction has a reproducible case. If no discrepancy is found, record the verification outcome. Selection, confirmation, recovery, and translation pass with existing contracts and responsibilities (FR-001).
- [ ] T012 Confirm the stable revision for phases 3 through 5. Files — `package.json`, `scripts/build.js`, `test/integration/submissions.test.js`, `test/e2e/submissions.spec.js`, `specs/002-prepare-release/tasks.md`. Dependencies — T006, T007, T011. Completion — Checks related to the corrections pass and the inventory identifies the stable SHA. Pending performance, accessibility, SEO, and security items point to their respective phases.

**Checkpoint.** T012 confirms that the revision is ready for the three validation tracks.

## Phase 3 — Optimize Performance

Measure the candidate, address confirmed bottlenecks, and verify SC-004.

- [ ] T013 [P] [US2] Measure the production build performance baseline. Files — `scripts/build.js`, `test/quality/performance/budgets.test.js`, `specs/002-prepare-release/quickstart.md`. Dependencies — T012. Completion — Traces and results record SHA, CPU, network, cache, device, browser, and at least five cold-cache loads and five repetitions per representative interaction in each profile. The report identifies medians and assets that limit performance.
- [ ] T014 [US2] Address bottlenecks supported by measurements. Files — `src/main.js`, `src/domains/home/pages/HomePage.vue`, `src/domains/home/styles/_home.scss`, `scripts/build.js`. Dependencies — T013. Completion — Every adjustment refers to a baseline measurement and preserves prerendered HTML, interactivity, and reduced motion. If the baseline already passes the limits, record that outcome and close with the evidence.
- [ ] T015 [US2] Apply final performance thresholds and document field monitoring. Files — `test/quality/performance/budgets.test.js`, `specs/002-prepare-release/spec.md`, `specs/002-prepare-release/quickstart.md`. Dependencies — T014. Completion — Using the same protocol, medians meet LCP ≤ 2.5 s, CLS ≤ 0.1, and visual latency ≤ 200 ms for menu, language, and form interactions. Total gzip sizes meet script ≤ 75,000 bytes and CSS ≤ 8,000 bytes. Record p75 monitoring by device class when enough field data is available (FR-007 and SC-004).

**Checkpoint.** T015 records final metrics and budgets.

## Phase 4 — Validate SEO and Accessibility

Verify page discovery, accessibility, and responsiveness.

- [ ] T016 [P] [US2] Validate all three SEO build profiles and correct confirmed discrepancies. Files — `scripts/seo.js`, `scripts/build.js`, `test/unit/seo.test.js`, `test/quality/seo/static-html.test.js`, `public/404.html`. Dependencies — T012. Completion — Build each profile in isolation. Verify generation changes for regressions. The suite checks Portuguese HTML without scripts, anchors, title, description, canonical URL, social metadata, JSON-LD, robots directives, and sitemap according to the explicit profile intent, including HTTPS preview with `noindex` and build without an origin (FR-006).
- [ ] T017 [US2] Verify SEO and 404 on the staging server. Files — `docker-compose.yml`, `nginx.conf`, `public/404.html`, `test/e2e/landing.spec.js`. Dependencies — T016. Completion — The HTTPS preview serves expected HTML and social image, exposes readable `noindex`, and returns 404 for the sitemap and an unknown URL. The error page has `noindex` and a return link. Correct confirmed delivery discrepancies and keep status and response evidence (SC-003).
- [ ] T018 [P] [US1] Audit the page, forms, and 404 against WCAG 2.2 A and AA. Files — `src/app/App.vue`, `src/app/layouts/components/TopBar.vue`, `src/domains/home/sections/BookTraining.vue`, `src/app/layouts/components/NewsletterSignup.vue`, `src/shared/styles/base/_base.scss`, `public/404.html`. Dependencies — T012. Completion — Record applicable criteria, automated and manual results, contrast, screen reader behavior, keyboard, focus, names, language, errors, form states, and reduced motion. Each failure includes a scenario and evidence (FR-004).
- [ ] T019 [P] [US1] Run the responsive matrix with the specified languages and input methods. Files — `test/e2e/landing.spec.js`, `test/e2e/home.spec.js`, `src/app/layouts/styles/_header.scss`, `src/app/layouts/styles/_footer.scss`, `src/domains/home/styles/_home.scss`. Dependencies — T012. Completion — Results identify browser, device, language, and input method. All three languages pass at 320, 768, and 1440 CSS px. Cover portrait and landscape, 400% zoom from 1280 px, touch, and keyboard where applicable, with no horizontal scrolling, lost action, or obscured destination (FR-005).
- [ ] T020 [US1] Correct confirmed accessibility and responsive failures and repeat affected matrix cases. Files — `src/app/layouts/components/TopBar.vue`, `src/app/layouts/components/LanguageSwitch.vue`, `src/app/layouts/components/NewsletterSignup.vue`, `src/domains/home/sections/BookTraining.vue`, `src/shared/styles/base/_base.scss`, `src/domains/home/styles/_home.scss`, `public/404.html`. Dependencies — T015, T018, T019. Completion — Review records zero applicable A or AA violations, lost controls, or horizontal scrolling in the required conditions. If a change affects rendering, repeat the corresponding phase 3 measurement (SC-001).
- [ ] T021 Consolidate SEO, accessibility, and responsive evidence for the resulting revision. Files — `test/quality/seo/static-html.test.js`, `specs/002-prepare-release/spec.md`, `specs/002-prepare-release/tasks.md`. Dependencies — T015, T017, T020. Completion — Record results for the three profiles, journey matrix, and deployment rehearsal. Revalidate changes affecting SEO or performance. The official domain check remains part of the phase 8 smoke test (SC-001, SC-003, and SC-004).

**Checkpoint.** T021 consolidates the SEO, WCAG, and responsive review.

## Phase 5 — Audit Security

Verify dependencies, code, data, and staging configuration.

- [ ] T022 [P] [US3] Audit candidate dependencies and code. Files — `package-lock.json`, `.github/workflows/ci.yml`, `.github/workflows/website-checks.yml`. Dependencies — T012. Completion — Record `npm audit` and CodeQL runs, applicability, severity, and status of each finding using results from the same revision (FR-003).
- [ ] T023 [P] [US1] Verify isolation, TLS, and effective form protection in staging. Files — `docker-compose.yml`, `nginx.conf`, `server/index.js`, `server/submissions/http.js`, `server/submissions/handler.js`, `test/integration/submissions.test.js`. Dependencies — T012. Completion — The authorized topology demonstrates valid TLS, no direct public API exposure, trust restricted to the proxy, separate quotas per client and form, and quota recovery after the window. Defensive rejection tests use synthetic data and verify that no notifications are sent (FR-002 and FR-003).
- [ ] T024 [P] [US3] Review privacy in history, static output, images, and operations. Files — `.gitignore`, `.dockerignore`, `Dockerfile`, `test/quality/seo/static-html.test.js`, `server/submissions/email.js`. Dependencies — T012. Completion — Authorized inspections and redacted records show no credentials in the reviewed channels and no submitted data in logs, reports, or error responses. Reports omit sensitive values (FR-003).
- [ ] T025 [US3] Correct applicable findings that block the release. Files — `package-lock.json`, `Dockerfile`, `nginx.conf`, `docker-compose.yml`, `server/submissions/http.js`, `server/submissions/handler.js`. Dependencies — T022, T023, T024. Completion — Each correction or finding deemed inapplicable links to evidence. If the audit is clean, record the result. Repeat affected checks and preserve the topology and contracts (FR-002 and FR-003).
- [ ] T026 Consolidate audit acceptance and check effects on other phases. Files — `test/integration/submissions.test.js`, `.github/workflows/ci.yml`, `specs/002-prepare-release/tasks.md`. Dependencies — T025. Completion — Zero open applicable critical or high findings, no identified exposure, and zero notifications for rejection cases. Repeat any phase 3 and 4 checks affected by the corrections (SC-002).

**Checkpoint.** T026 closes the findings and records evidence for FR-002 and FR-003.

## Phase 6 — Run Automated Tests

Run the candidate suites and confirm required checks.

- [ ] T027 [P] [US1] Run lint, unit, integration, and E2E checks on the stable revision. Files — `package.json`, `playwright.config.js`, `test/unit/seo.test.js`, `test/integration/submissions.test.js`, `test/e2e/home.spec.js`, `test/e2e/submissions.spec.js`. Dependencies — T021, T026. Completion — Clean installation, suites, and E2E in CI mode pass. The report links the SHA to journey checks, form outcomes, and exclusive use of synthetic data with substitute delivery (FR-008).
- [ ] T028 [P] [US2] Run build quality and deployed service checks in a test environment. Files — `test/quality/seo/static-html.test.js`, `test/quality/performance/budgets.test.js`, `test/quality/email/compatibility.test.js`, `docker-compose.yml`, `nginx.conf`. Dependencies — T021, T026. Completion — All three builds, email compatibility, and asset budgets pass quality checks. Compose confirms the page, 404, and API availability. Run in a checkout separate from T027 (FR-008).
- [ ] T029 [P] [US3] Confirm the CI matrix, integration protection, and report retention. Files — `.github/workflows/ci.yml`, `.github/workflows/website-checks.yml`. Dependencies — T021, T026. Completion — Identify required checks and evidence of GitHub protections. Results cover Node 22 and 24, Linux and Windows, CodeQL, and auditing, with applicable reports linked to runs. Failed promotion is rehearsed in T037 (FR-008 and FR-011).
- [ ] T030 Consolidate automated coverage and reports for the same revision. Files — `specs/002-prepare-release/spec.md`, `specs/002-prepare-release/tasks.md`, `.github/workflows/ci.yml`. Dependencies — T027, T028, T029. Completion — All required checks pass on the same revision, and each case intended for automation has a test and run reference. The record identifies which checks must be repeated if the release deliverables change (SC-005).

**Checkpoint.** T030 consolidates the CI matrix and the revision's coverage.

## Phase 7 — Review Documentation

Document operations and contracts and reproduce the guide from a clean installation.

- [ ] T031 [P] [US3] Update installation, test, and configuration documentation. Files — `README.md`, `.env.example`, `specs/002-prepare-release/quickstart.md`. Dependencies — T030. Completion — Existing commands and fictitious examples show clean installation, development, tests, build, preview, and SEO profiles with public settings separate from runtime variables (FR-009).
- [ ] T032 [P] [US3] Document deployment, initial monitoring, and recovery. Files — `docs/deployment.md`, `docker-compose.yml`, `Dockerfile`, `specs/002-prepare-release/research.md`. Dependencies — T030. Completion — The document covers HTTPS checks, parameters, origin, Mailtrap mode, authorized sender and recipient, blocking, digest-based promotion, and rollback or removal of public access. Procedures that depend on the release workflow are exercised in T040 (FR-009).
- [ ] T033 [P] [US3] Validate and document the public contract and prepare the release changelog. Files — `specs/002-prepare-release/contracts/public-contract.md`, `CHANGELOG.md`, `server/submissions/handler.js`. Dependencies — T030. Completion — URLs, anchors, language, fields, 201/204 acceptance, reference, and errors match the candidate. The changelog lists verified changes for publication, and the contract records the SemVer rule (FR-009 and FR-012).
- [ ] T034 [US3] Reproduce the guide from a clean checkout with a maintainer review. Files — `README.md`, `.env.example`, `docs/deployment.md`, `specs/002-prepare-release/quickstart.md`. Dependencies — T031, T032, T033. Completion — A maintainer reproduces the available commands and locates required settings, the contract, blocking conditions, and the recovery procedure. T040 remains the full promotion rehearsal (SC-005).

**Checkpoint.** T034 confirms independent execution of the guide.

## Phase 8 — Prepare the Release

Set the version and rehearse, promote, and publish approved artifacts.

- [ ] T035 [P] [US3] Set version 1.0.0 in the project metadata. Files — `package.json`, `package-lock.json`, `CHANGELOG.md`. Dependencies — T034. Completion — The manifest, root lockfile version, and changelog identify 1.0.0 and the same deliverables. The resulting revision enters final approval (FR-012).
- [ ] T036 [P] [US3] Verify readiness of the target environment and sending configuration. Files — `docker-compose.yml`, `nginx.conf`, `.env.example`, `docs/deployment.md`. Dependencies — T034. Completion — Maintainers confirm the host, domain, certificate, registry, authorized access, internal API, origin and indexing mode, verified sender, and approved recipient. Preview and CI have their own configuration (FR-010).
- [ ] T037 [P] [US3] Prepare and test release workflow controls. Files — `.github/workflows/release.yml`, `.github/workflows/website-checks.yml`, `docs/deployment.md`. Dependencies — T034. Completion — A rehearsal without publication shows that a failed check, incomplete configuration, or missing approval blocks promotion. The workflow uses a verifiable SHA, restricts approval to maintainers, and prevents concurrent promotions to the same environment (FR-011).
- [ ] T038 [US3] Configure image promotion and recovery by digest. Files — `docker-compose.yml`, `docker-compose.release.yml`, `Dockerfile`, `.github/workflows/release.yml`, `docs/deployment.md`. Dependencies — T036, T037. Completion — Compose loads approved digests without rebuilding, keeps secrets in the service, and supports restoring the previous pair or removing public access on a first deployment. The development entry point remains available (FR-010 and FR-011).
- [ ] T039 [US3] Verify the final revision and build traceable artifacts. Files — `.github/workflows/release.yml`, `.github/workflows/website-checks.yml`, `.github/workflows/ci.yml`, `Dockerfile`, `.node-version`. Dependencies — T035, T038. Completion — The final SHA passes required checks and produces an API image and distinct static images for preview and production. The record verifies `Release candidate.Git SHA`, `Release candidate.intended version`, `Release candidate.digest of each image`, `Release candidate.SEO profile`, `Release candidate.environment configuration reference`, and `Release candidate.check results` using the [data model](data-model.md) (FR-011 and FR-012).
- [ ] T040 [US3] Rehearse the final artifacts and recovery in staging. Files — `docker-compose.release.yml`, `.github/workflows/release.yml`, `docs/deployment.md`, `specs/002-prepare-release/quickstart.md`. Dependencies — T039. Completion — The HTTPS preview stays out of indexing, the production digest passes validation in a restricted instance, and both submissions reach the test inbox. A controlled failure demonstrates rollback to prior digests or removal of public access. Verify final images contain no secrets. Record final state and approval of checks and rehearsals (FR-010 and FR-011).
- [ ] T041 [US3] Promote approved digests to production. Files — `.github/workflows/release.yml`, `docker-compose.release.yml`, `docs/deployment.md`. Dependencies — T040. Completion — Maintainer authorization, SHA, and digests match the approved rehearsal. The recorded run uses the official environment and starts artifacts without rebuilding (FR-011).
- [ ] T042 [US3] Run public smoke checks and trigger recovery on failure. Files — `docs/deployment.md`, `.github/workflows/release.yml`, `docker-compose.release.yml`, `specs/002-prepare-release/quickstart.md`. Dependencies — T041. Completion — HTTPS, 200, canonical URL, social image, indexability, sitemap, 404, and delivery of one synthetic reservation and newsletter request to the authorized recipient all pass. The reservation reference matches on the site and in email. If a check fails, record unsuccessful promotion, restore service, and leave completion pending (SC-002, SC-003, and SC-005).
- [ ] T043 [US3] Publish the stable tag and close the deployment record. Files — `CHANGELOG.md`, `package.json`, `package-lock.json`, `.github/workflows/release.yml`, `specs/002-prepare-release/tasks.md`. Dependencies — T042. Completion — The `v1.0.0` tag, notes, and artifacts point to the validated revision. The [data model](data-model.md) guides the record of `Deployment record.approved candidate`, `Deployment record.responsible person`, `Deployment record.timestamps`, `Deployment record.stable tag`, `Deployment record.smoke test result`, `Deployment record.report references`, and `Deployment record.recovery outcome`, when applicable. SC-001 through SC-005 are approved (FR-012).

**Checkpoint.** T043 closes the deployment record after acceptance of SC-001 through SC-005.

## Dependencies and Execution Order

- Phases 1 and 2 establish the baseline candidate. After T012, phases 3, 4, and 5 can start in parallel. T020 waits for T015 because a layout correction may require remeasurement.
- Phase 6 starts when T021 and T026 are complete. If a correction changes a previous result, the responsible phase repeats that check on the resulting revision before T030.
- T030 unblocks documentation. T034 unblocks final preparation. T039 verifies the SHA with final metadata and workflow, and T040 validates the artifacts and recovery before authorized promotion.
- T041 requires maintainer approval, T042 verifies deployment, and T043 closes the release. A smoke test failure leaves T042 and T043 pending after recovery until a new promotion passes.

## Independent Validation by Story

| Story | Main tasks | Independent acceptance |
| --- | --- | --- |
| US1 — Explore the club and submit requests safely | T008–T011, T018–T020, T023, and T027 | In staging, navigate and switch languages by keyboard and touch, make a selection, and exercise acceptance, rejection, and retry in both forms. Confirm accessibility, the reservation reference, and no notification on rejection. |
| US2 — Find and load the public page | T013–T017 and T028 | Build all three profiles and check initial HTML, anchors, indexability, 404, and sharing. Measure mobile and desktop profiles and verify the SC-004 thresholds. |
| US3 — Approve, publish, and recover a traceable release | T022, T024–T025, T029, T031–T043 | In staging, demonstrate that a failure blocks promotion and that an approved SHA can be verified, promoted, and recovered by digest. Confirm publication with public smoke checks and link the tag to the same SHA. |

## Parallel Execution Examples

- **US1.** T008 covers the reservation API while T010 covers browser behavior. T009 waits for T008 because both edit the same integration suite.
- **US2.** T013 measures the stable version while T016 verifies SEO builds. Use separate checkouts and remeasure when an SEO correction affects rendering.
- **US3.** After T030, T031 documents local setup, T032 writes operational guidance, and T033 checks the contract and changelog. T034 brings the results together.

## Incremental Delivery Strategy

1. Validate US1 journeys first and demonstrate in staging that visitors can explore the site and use both forms. This is the suggested first increment.
2. Complete loading and discovery for US2 and consolidate shared checks in phase 6.
3. Complete US3 by reproducing the documentation, rehearsing recovery, and promoting the traceable final candidate. Publishing 1.0.0 requires acceptance of all three stories and SC-001 through SC-005.

## Progress History

| Date | Task | Status | SHA and evidence |
| --- | --- | --- | --- |
| 2026-12-07 | — | Planning recorded | 43 tasks pending implementation. |
