# Feature Specification: Prepare the Foundry Barbell 1.0.0 Release

**Feature Branch** — `main`  
**Created** — 2026-12-07  
**Status** — Draft  
**Input** — Define the requirements for publishing version 1.0.0 of the existing site while preserving its features and architecture.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Explore the club and submit requests safely (Priority P1)

Visitors need to learn about the club, compare training tracks and plans, request a reservation, and ask to join the newsletter in Brazilian Portuguese, English, or Spanish.

**Why this priority** — Reservations and newsletter requests connect visitors with club staff and collect personal data.

**Independent Test** — Use a release candidate in staging to navigate, switch languages, and use the reservation and newsletter forms at the specified widths and in the specified browsers, with a keyboard and screen reader. Simulate acceptance, rejection, and email service unavailability.

**Acceptance Scenarios**

1. **Given** the site is open at a reference width, **when** a visitor navigates by keyboard or touch, switches languages, and selects a plan or track, **then** content and controls remain accessible, the choice carries over to the reservation form, the other selection is preserved, and the summary reflects the current values. On narrow screens, the menu closes when the visitor selects a destination or presses Escape.
2. **Given** a valid submission accepted by the email service, **when** processing finishes, **then** club staff receive the notification and the visitor receives an accessible confirmation in the selected language, with a reference for a reservation. The reservation can be reopened with its previous values, and the newsletter stays in the completed state.
3. **Given** an invalid or oversized submission, a submission from a disallowed origin, or a rate-limited submission, **when** it reaches the service, **then** the service rejects it before sending a notification and keeps submitted data private in the response. If the email service is unavailable, both forms display an error, retain their values, and allow another attempt after the failure clears.

### User Story 2 - Find and load the public page (Priority P1)

Visitors arriving from search results or shared links need to find the official page, read its content, and begin navigating quickly on a phone or computer.

**Why this priority** — Discovery and loading time affect access to every site journey.

**Independent Test** — Open the candidate with scripts disabled, inspect the public and staging addresses, and measure loading and interactions on mobile and desktop profiles.

**Acceptance Scenarios**

1. **Given** the official HTTPS deployment, **when** someone opens the page without running scripts, **then** they can read the primary content in Brazilian Portuguese and navigate by section links. The official address is consistent across the metadata and sitemap, the social sharing image is available, and unknown addresses return 404.
2. **Given** a preview accessible by URL, **when** a crawler requests it, **then** it finds the search exclusion directive and no sitemap.
3. **Given** the release candidate, **when** it is measured under the recorded conditions, **then** its loading, interaction response, and visual stability meet the release targets.

### User Story 3 - Approve, publish, and recover a traceable release (Priority P1)

Club maintainers need to approve an identifiable release, confirm it works under the actual configuration, and recover the service if deployment fails.

**Why this priority** — The release must be repeatable, and visitors must be able to submit requests after deployment.

**Independent Test** — Start from an identified revision, reproduce the documented checks in a clean installation, simulate candidate promotion, and rehearse recovery in staging.

**Acceptance Scenarios**

1. **Given** a candidate that fails a required check or has incomplete production configuration, **when** someone tries to promote it, **then** deployment is blocked and maintainers can identify the cause.
2. **Given** an approved candidate, **when** it is published, **then** the version, tag, changelog, and source revision identify the same set of deliverables. Checks at the public address confirm the home page, indexability, and controlled delivery of each type of request.
3. **Given** a failed deployment, **when** maintainers follow the documented procedure, **then** they can restore the last approved version or, for the first deployment, safely remove public access. They record the result with the revision and time.

### Edge Cases

- Repeated clicks or activation while a form is pending. Only the submission already in progress can generate a notification.
- Request limits through the actual production proxy. A rate-limited client receives an indication of when to retry, while another client within its quota retains access.
- Language switching, 400% zoom from an initial width of 1280 px, mobile landscape orientation, and reduced-motion preference. Content and actions remain available.
- A preview with its own HTTPS address that is still cached. The served preview retains the search exclusion directive and continues to omit the sitemap.
- The form service is running with missing or invalid credentials. The environment fails the release readiness check and visitors receive a recoverable error.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001 — Preservation.** The release must retain the club page, section links, content and offerings, plan and track selection, reservation summary, newsletter, all three languages, and existing public contracts. Comparison with the baseline revision must confirm that the page remains available as prerendered HTML with browser interactivity, and that the separate form service continues to handle requests through the existing email provider.
- **FR-002 — Form protection.** The service must validate the format, fields, selections, method, and origin on the server. It must retain the 8 KiB limit and the quota of eight valid requests per 60-second window, per client and per form, and forward only necessary fields. Text inputs must appear as text in email. Confirmation must follow acceptance by the email service. Tests must cover exceeding the limit, recovery after the window, and separation between clients in the deployed configuration.
- **FR-003 — Production security.** Public access to the page and forms must use HTTPS with a valid certificate. The form service must be reachable through the designated proxy, with trust restricted to authorized infrastructure. Credentials must remain in the authorized server environment and be absent from version history, public files, distributed images, and reports. Operational logs, error responses, and release evidence must omit submitted data and credentials. Dependency and code reviews must record zero open critical or high findings applicable to the candidate.
- **FR-004 — Accessibility.** The page and public error page must meet applicable WCAG 2.2 level AA criteria. Verification must combine automated checks and manual review, including keyboard use, visible and unobscured focus, contrast, document language, control names, reading order, labels, and screen reader announcements for errors and confirmations. The interface must respect reduced-motion preferences. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- **FR-005 — Responsiveness.** Navigation, language switching, and form completion must work with keyboard or touch as appropriate at widths of 320, 768, and 1440 CSS pixels, in portrait and landscape on the mobile profile, and at 400% zoom from 1280 CSS pixels. Verification must show no horizontal page scrolling, lost content, or obscured controls, including when following section links.
- **FR-006 — SEO.** The official address must return 200, expose the primary content in Brazilian Portuguese without scripts, and provide a title, description, canonical HTTPS URL, social metadata with an available image, structured data, and a sitemap consistent with the official domain. The public page must allow crawling and indexing. The preview must declare `noindex`, expose that directive to crawlers, and omit the sitemap. A preview with its own HTTPS address must retain sharing metadata. A build without a public origin must remain excluded from indexing. Unknown addresses must return 404 with an error page excluded from indexing. [Google Search technical requirements](https://developers.google.com/search/docs/essentials/technical) · [Canonicalization](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- **FR-007 — Performance.** The candidate must meet the existing total gzip budgets of 75,000 bytes for scripts and 8,000 bytes for stylesheets. Before publication, record reproducible measurements for initial loading, responses to menu, language, and form interactions, and visual stability on mobile and desktop profiles. SC-004 defines the thresholds and verification method.
- **FR-008 — Automated tests.** Each candidate must pass lint, unit tests, form integration tests, email compatibility, production build SEO and asset size checks, and end-to-end tests against production output. Tests must cover success, rejection, recoverable failure, and retry on both forms, as well as navigation, languages, reduced motion, responsiveness, and 404. Automated tests must use synthetic data and replace live email delivery. Verification of the deployed configuration must complement these tests.
- **FR-009 — Documentation.** Maintainers must be able to reproduce clean installation, development, tests, production build and preview, deployment, initial monitoring, and recovery using repository documentation. It must identify environments, parameters and secret-free examples, the verified sender, the authorized recipient, form behavior and data, release blocking criteria, and the public contract.
- **FR-010 — Production configuration.** Publication must require the official HTTPS domain, environment-appropriate indexability, isolation of the form service, valid production credentials, a verified sender, and a recipient approved by the club. Readiness checks must confirm service availability and delivery of both notification types to an authorized recipient using synthetic data. Preview and CI must use separate delivery and indexing settings.
- **FR-011 — CI/CD.** Required checks must run on candidate changes and block promotion on failure. Deployment must promote versioned artifacts traceable to the approved revision, with per-environment configuration and a record of maintainer approval. The workflow must verify the deployment at the public address and support rehearsed recovery. A post-deployment failure must mark promotion unsuccessful and trigger recovery.
- **FR-012 — Versioning.** The project version, dependency lockfile, `v1.0.0` tag, release notes, and distributed artifacts must refer to the same version and revision. The published version must be immutable. The initial public contract must document supported URLs and section links and the behavior of both submission types, including fields, outcomes, the reservation reference, and errors. Later changes must follow SemVer 2.0.0 according to their compatibility with that contract. [SemVer 2.0.0](https://semver.org/spec/v2.0.0.html)

### Key Entities

- **Reservation request** — Training preferences and contact details provided by the visitor, with a reference issued after acceptance.
- **Newsletter request** — Email address forwarded to club staff and acknowledgment of receipt.
- **Release candidate** — Source revision, artifacts, environment configuration, and check results.
- **Deployment record** — Version, tag, revision, approval, production checks, and recovery outcome when applicable.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001 — Journeys.** 100% of navigation, language switching, reservation, and newsletter journeys pass the acceptance matrix. Accessibility review records zero applicable level A or AA violations, and responsive testing records zero losses of content or actions at the specified widths and profiles. (FR-001, FR-004, FR-005)
- **SC-002 — Receipt and security.** Two valid synthetic submissions, one per form, are accepted and received by the authorized recipient during the production rehearsal. 100% of expected rejection cases generate no message. Checks find no exposed credentials, visitor data in logs or errors, or open critical or high findings applicable to the candidate. (FR-002, FR-003, FR-010)
- **SC-003 — Discovery.** 100% of checks for content without scripts, indexability, metadata consistency, and sitemap pass for the official domain. The preview with its own HTTPS address retains `noindex` and sharing metadata and returns 404 for the sitemap. A build without a public origin retains `noindex` and omits the sitemap. The test URL for an unknown address returns 404 with `noindex`. (FR-006)
- **SC-004 — Loading experience.** Before release, the median of at least five cold-cache loads in each lab profile must show LCP ≤ 2.5 s and CLS ≤ 0.1. Median latency from interaction to the next visual update must be ≤ 200 ms across at least five repetitions of every representative interaction per profile. This measurement informs pre-release acceptance. Once enough field data is available, track LCP ≤ 2.5 s, INP ≤ 200 ms, and CLS ≤ 0.1 at the 75th percentile by device class. Both compressed budgets must also pass. (FR-007) [Core Web Vitals](https://web.dev/articles/vitals)
- **SC-005 — Deployment.** 100% of required checks pass for the same revision, a maintainer can repeat the procedure from a clean installation, and a failure rehearsal confirms recovery. The final evidence links the tag and deployed artifacts to the validated commit. (FR-008 through FR-012)

## Assumptions

- The baseline revision is `dd2cfe9`. The [site specification](../001-club-website/spec.md) describes the functional behavior to preserve. The scope covers publication of the current features and verification of the requirements. Redesign, changing providers, new journeys, routes per language, and new architectural layers are outside scope.
- The initial matrix includes desktop Chromium, Firefox, and Safari, Chrome for Android, and Safari for iOS, using the stable versions identified at the start of validation. Maintainers may use manual verification where automation is unavailable and must record the browser, device, language, and journey. Publication requires all three languages at each of the three reference widths, with keyboard and touch coverage on the corresponding profiles.
- Acceptance uses WCAG 2.2 AA, the existing budgets, and the Core Web Vitals targets. Record browser, network, device or emulation, cache, and load conditions so lab measurements can be repeated.
- Maintainers will provide the domain, staging environment, deployment access, and approved email configuration. Confirm these before promotion. The choice of hosting provider and automation mechanisms belongs to planning and must fit the existing architecture.

## Review of the Existing Implementation

Static review of revision `dd2cfe9` and the functional specification in the workspace. The last column lists what remains to be demonstrated for release.

| Area | Repository evidence | Evidence pending for 1.0.0 |
| --- | --- | --- |
| Security | The service validates method, origin, format, and size, limits submissions by client, and returns non-cacheable responses. Integration tests cover rejection, input escaping, and provider failure. CI runs dependency auditing and CodeQL. [Handler](../../server/submissions/handler.js) · [Integration](../../test/integration/submissions.test.js) · [CI](../../.github/workflows/ci.yml) | Audit results for the candidate, TLS and actual proxy behavior, per-client limits, and privacy of artifacts, responses, and logs. |
| Accessibility | Navigation indicates the current section, styles provide visible focus, and forms expose feedback. Tests cover Escape and reduced motion. [Base styles](../../src/shared/styles/base/_base.scss) · [Reservation](../../src/domains/home/sections/BookTraining.vue) · [Newsletter](../../src/app/layouts/components/NewsletterSignup.vue) · [Page tests](../../test/e2e/home.spec.js) | WCAG 2.2 AA evaluation, contrast, complete keyboard journeys, assistive technology review, and feedback in all three languages. |
| SEO | The build generates Portuguese HTML, metadata, crawler rules, and a conditional sitemap. Static output and 404 have tests. [SEO generation](../../scripts/seo.js) · [Output tests](../../test/quality/seo/static-html.test.js) · [Landing page tests](../../test/e2e/landing.spec.js) | Verification at the official domain and at a preview with its own HTTPS address. Current CI checks the preview without an origin. |
| Performance | The CI quality suite includes compressed script and stylesheet budget tests. [Budget test](../../test/quality/performance/budgets.test.js) · [CI](../../.github/workflows/ci.yml) | Candidate loading, response, and visual stability measurements under reproducible conditions. |
| Responsiveness | An existing test checks for horizontal scrolling at widths of 320, 768, and 1440 pixels. Chromium tests cover the mobile menu and section links. [Landing page tests](../../test/e2e/landing.spec.js) · [Page tests](../../test/e2e/home.spec.js) | Complete journeys in the specified browser profiles, with zoom, mobile orientation, and languages with longer text. |
| Automated tests | The repository has unit, integration, quality (including email), and browser suites. Browser tests stub form responses. [Commands](../../package.json) · [Browser configuration](../../playwright.config.js) · [Retry test](../../test/e2e/submissions.spec.js) | Complete evidence for rejection, retry, and regressions in both forms, and validate the candidate in the deployed environment. |
| Documentation | The README covers installation, development, test commands, configuration, and running the containers. [README](../../README.md) · [Configuration example](../../.env.example) | Operational deployment and recovery procedures, release criteria, and the release's public contract. |
| Production configuration | Compose uses local forwarding, separate services, and an availability check that expects 405 from the reservation endpoint. Email delivery depends on provider configuration. [Compose](../../docker-compose.yml) · [Public server](../../nginx.conf) · [Email adapter](../../server/submissions/adapters/mailtrap.js) | Demonstrate the domain, TLS, verified sender, approved recipient, isolation, and delivery of both notification types. The 405 confirms that the service responds. |
| CI/CD | Versioned workflows run checks on Linux and Windows for every push and pull request. The main workflow uses Node 24. [CI](../../.github/workflows/ci.yml) · [Reusable workflow](../../.github/workflows/website-checks.yml) | Promotion workflow, post-deployment checks, and traceable recovery. Hosted protection rules have yet to be verified. |
| Semantic versioning | The manifest declares `0.0.0`, the changelog contains `Unreleased`, and the local tag list was empty. [Manifest](../../package.json) · [Changelog](../../CHANGELOG.md) | Initial public contract and consistent version information in metadata, tag, notes, and artifacts. |
