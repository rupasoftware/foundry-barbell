# Implementation Plan: Prepare the Foundry Barbell 1.0.0 Release

**Branch** — `main` | **Date** — 2026-12-07 | **Feature** — `002-prepare-release` | [Specification](spec.md)

## Summary

Publish version 1.0.0 of the club site with reproducible evidence for existing visitor journeys, form security, and production operations. Reuse the project's tests, GitHub Actions, and Docker Compose to validate and promote artifacts from the same revision. The release decision depends on the five success criteria in the specification.

## Technical Context

| Aspect | Context |
| --- | --- |
| Language and runtime | JavaScript ESM. `.node-version` pins Node 24.23.0. Containers use Node 24, and the manifest also supports the Node 22 line starting with 22.18. Verify the declared range before release. |
| Application | Vue, Vue I18n, Sass, and Vite for building and prerendering. Nginx serves the HTML and proxies form requests to the Node service. The current adapter sends notifications through Mailtrap. |
| Data | Forms forward contact data by email. Rate limiting uses temporary in-memory state. Maintainers record release evidence without visitor data. |
| Verification | ESLint, Node Test Runner, Emailens, Playwright Chromium, tests against `dist`, dependency auditing, and CodeQL. Use browser tools for manual checks. |
| Platform and scope | Production runs in Linux containers with HTTPS at the edge and the API on a private network. CI runs on Linux and Windows. One site page, one error page, two endpoints, and three languages. |
| Targets | LCP ≤ 2.5 s, CLS ≤ 0.1, and interaction latency ≤ 200 ms as defined by SC-004. Gzip budgets of 75,000 bytes for JavaScript and 8,000 bytes for CSS. |
| Constraints | Preserve routes, section links, form contracts, languages, existing responsibilities, and project tools. Confirm domain, host, image registry, and Mailtrap access in phase 1. They are required for rehearsals and promotion. |

## Constitution Check

| Principle | Planned verification |
| --- | --- |
| I. Multilingual and Accessible Experience | Compare the three translations whenever text changes. Verify keyboard, touch, assistive technology, focus, reduced motion, and form states using the phase 4 matrix. |
| II. Static Delivery and SEO | Test HTML without scripts, interactivity after initialization, all three indexing profiles, and asset budgets in phases 3, 4, and 6. |
| III. Safe Submissions | Verify rejection contracts, limits, data minimization, privacy, and confirmation after acceptance. Replace live email in automated tests and run a controlled operational check in phases 5, 6, and 8. |
| IV. Clear Architecture and Stable Contracts | Check component and service responsibilities against the documentation and compare routes, section links, and responses with the [public contract](contracts/public-contract.md) in phases 1 and 2. |
| V. Verification at the Right Layer, Build and Deployment, and Change Review | Verify each rule in the appropriate suite, record the execution details, and require CI to pass. Reproduce the existing commands and recovery procedure in phases 6 through 8. |

The planning check clears the initial assessment. In the post-design review, the data model, contract, and verification guide preserve existing responsibilities and entry points. Candidate compliance checks belong to the phases below.

## Project Structure

### Documentation (this feature)

- [Research and decisions](research.md)
- [Data model](data-model.md)
- [Public contract](contracts/public-contract.md)
- [Validation guide](quickstart.md)

### Source Code (repository root)

~~~text
src/app/                  Layout, navigation, translations, and prerender entry point
src/domains/home/         Content, page, and reservation journey
src/shared/               Reusable UI, styles, and form client
server/submissions/       Validation, email, and provider integration
server/index.js           Form service entry point
scripts/                  Production build and SEO
public/                   Static assets and 404 page
test/                     Unit, integration, quality, and browser suites
.github/workflows/        Continuous integration checks
Dockerfile                Page and form service images
docker-compose.yml        Composition and availability check
nginx.conf                Static delivery and proxying
~~~

The phases follow this structure. Limit corrections to confirmed inconsistencies and work needed to meet the specification.

## Preparation Phases

The eight phases below guide implementation. Phases 3, 4, and 5 can proceed in parallel after phase 2. Phase 8 uses the same staging topology requirements as phases 4 and 5. A failed acceptance check returns to the responsible phase, and affected checks must be repeated on the resulting revision.

### 1. Analyze the Existing Implementation

- **Objective.** Establish the technical baseline for release. Record the revision, locked dependencies, Node, browser and Compose versions, current structure, and coverage for each requirement. Compare current behavior with the site specification and identify differences between local preview and production Compose.
- **Dependencies.** [Release specification](spec.md), [site specification](../001-club-website/spec.md), constitution, repository access, a local Node and Docker environment, and identification of the people responsible for hosting, domain, and email.
- **Completion criterion.** The inventory lists the revision, initial suite and build profile results, confirmed interfaces, and discrepancies. Maintainers identify the staging location and who supplies the domain, host, registry, and approved sender and recipient. Each discrepancy includes an observable condition, release impact, associated requirement, and responsible phase.

### 2. Correct Inconsistencies

- **Objective.** Correct only reproduced discrepancies. Review obsolete options in the reusable workflow and their known consumers, including `test:static`, legacy EmailJS and Puppeteer options, and `PLAYWRIGHT_PREBUILT`. Check the difference between the Node range declared in the manifest and the versions exercised in CI. Add targeted coverage for regressions the current suites would miss.
- **Dependencies.** Inventory and reproduction cases from phase 1.
- **Completion criterion.** Release-blocking discrepancies are resolved, and every correction has a reproducible check. Existing journeys, public inputs, and entry points pass the relevant checks (FR-001, FR-008).

### 3. Optimize Performance

- **Objective.** Measure the production build before changing assets. Use budget tests and the browser Performance panel. Investigate the cost of images, fonts, scripts, styles, and initial execution where measurements reveal bottlenecks. Remeasure under identical conditions to assess each change.
- **Dependencies.** Stable build from phase 2 and documented mobile and desktop profiles with browser, network, CPU, device, and cache.
- **Completion criterion.** Gzip budgets pass. For each profile, the median of at least five cold-cache loads meets LCP and CLS thresholds. The median of at least five repetitions of each representative menu, language, and form interaction meets the visual latency threshold. Results and traces are linked to the revision. Field monitoring applies once enough data is available (FR-007, SC-004).

### 4. Validate SEO and Accessibility

- **Objective.** Validate the indexable build, preview with its own HTTPS address, and build without an origin. Check title, description, canonical URL, social metadata, structured data, `robots.txt`, sitemap, and 404. Combine automated HTML and interface checks with a manual WCAG 2.2 AA review using keyboard and screen reader. Exercise all three languages at 320, 768, and 1440 CSS pixels, 400% zoom from 1280 pixels, mobile orientation, and reduced motion.
- **Dependencies.** Stable phase 2 build, phase 1 browser matrix, and a staging URL for deployed checks. Repeat affected checks if phase 3 changes fonts, layout, or rendering.
- **Completion criterion.** All matrix scenarios are recorded with no applicable level A or AA violations, missing controls, or horizontal scrolling. All three SEO profiles pass. Phase 8 repeats the output checks at the official domain (FR-004 through FR-006, SC-001 and SC-003).

### 5. Audit Security

- **Objective.** Use `npm audit` and CodeQL, review Nginx and service configuration, and verify form service isolation, TLS, proxy trust, effective per-client quotas, log privacy, and absence of secrets from history, artifacts, and images. Run defensive rejection checks with synthetic data in a controlled environment.
- **Dependencies.** Phase 2 build, staging topology equivalent to production, CI report, and test email configuration.
- **Completion criterion.** Zero open applicable critical or high findings, zero leaks of credentials or submitted data, and no email generated by rejected inputs. Evidence includes independent client quotas, recovery after the window, and an API exposure review (FR-002, FR-003, and SC-002).

### 6. Run Automated Tests

- **Objective.** Run a clean installation, lint, unit tests, integration, build quality including email compatibility, browser tests in CI mode against production output, and required security checks. Reuse the CI matrix and verify the declared Node 22 range. Complete evidence for success, rejection, failure, and retry on both forms and for existing journeys. Confirm required GitHub checks and that failure blocks promotion.
- **Dependencies.** Phases 2 through 5, SEO build profiles, and an email substitute for tests. Compose tests complement Vite preview.
- **Completion criterion.** 100% of required checks pass on the same revision, and every automatable requirement has adequate evidence. CI retains applicable reports. A later change affecting the deliverables requires repeating checks on the final commit (FR-008, FR-011, and SC-005).

### 7. Review Documentation

- **Objective.** Review the README, `.env.example`, changelog, and operational instructions. Document installation, tests, SEO profiles, deployment, verification, recovery, and the public contract. Explain what belongs to the static build, what is server configuration, and how to confirm email delivery.
- **Dependencies.** Commands and conditions confirmed in phase 6, the [public contract](contracts/public-contract.md), and the promotion strategy set out in the [research](research.md).
- **Completion criterion.** A maintainer reproduces the guide from a clean checkout and can identify required settings, blocking criteria, and rollback procedure. Examples and reports use fictitious values. The documented contract matches approved behavior (FR-009, SC-005).

### 8. Prepare the Release

- **Objective.** Set version `1.0.0` in the manifest, lockfile, and changelog. Use GitHub Actions to verify that commit, build the images, record the SHA and associated digests, record maintainer approval, and promote via Compose. Verify the non-indexable preview and rehearse the exact production static artifact with restricted access. Rehearse recovery before promotion, including safely removing public access for the first deployment.
- **Dependencies.** Phases 1 through 7 complete, final revision checks approved, HTTPS domain, image registry, host, deployment authorization, and approved sender and recipient. Maintainers configure and verify environment protections or the documented approval workflow.
- **Completion criterion.** Deployment uses approved digests without rebuilding. Public checks confirm HTTPS, the home page, indexability, sitemap, 404, and authorized receipt of one synthetic reservation and one synthetic newsletter request. Maintainers record the `v1.0.0` tag, notes, and artifacts for the same commit after acceptance. If the smoke test fails, mark promotion unsuccessful and use the rehearsed procedure to restore the prior version or remove public access. Publication closes with SC-001 through SC-005 approved (FR-010 through FR-012).
