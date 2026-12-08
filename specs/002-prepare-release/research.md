# Foundry Barbell 1.0.0 Release Research

## Build, Environments, and Promotion

- **Decision.** Keep GitHub Actions and Docker Compose. For each commit, build one form service image and one static image per publication profile, with the SEO arguments for each environment. The host pulls images by digest and starts Compose with `pull` and `up --no-build`. Record base and candidate image digests. The production host must support Compose, TLS at the edge, image registry access, and outbound access to Mailtrap. Maintainers select infrastructure that meets these conditions.
- **Rationale.** The build writes the canonical URL, robots directives, and sitemap into the HTML and output files. The preview with its own URL and the official domain require distinct output. Verify the exact official image digest in a restricted-access instance before promotion, using the approved page and API pairing. Configure email credentials at service runtime.
- **Alternatives considered.** Rewriting metadata at startup would increase the configuration surface. Rebuilding on the host would make it harder to prove that the published content was the validated output. [Project build](../../scripts/build.js) · [Dockerfile](../../Dockerfile) · [Docker references by digest](https://docs.docker.com/engine/containers/run/)

## Continuous Integration and Approval

- **Decision.** Reuse the checks workflow in CI and the release workflow, and make promotion depend on results for the same SHA. Record approval before promotion and limit concurrent runs for the same environment. Use native environment approvals where available. If the GitHub configuration does not provide them, keep manual promotion restricted to maintainers and record approval and SHA verification.
- **Rationale.** The main CI workflow already verifies Linux and Windows on Node 24. The manifest also declares support for Node 22.18 or later in the 22 line, which must be exercised. The reusable workflow includes an optional `test:static` step with no matching script, legacy EmailJS and Puppeteer references, and `PLAYWRIGHT_PREBUILT`, which the current Playwright configuration does not read. Confirm callers before correcting the workflow contract. Exercise the three SEO profiles, setting the intended result independently of the configuration the build loads. Use the version pinned in `.node-version` for publication.
- **Alternatives considered.** Automatic deployment on every push would increase the impact of misconfiguration. A separate CI tool would duplicate existing checks. [CI](../../.github/workflows/ci.yml) · [Reusable workflow](../../.github/workflows/website-checks.yml) · [GitHub Actions environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)

## Performance and Accessibility

- **Decision.** Use the existing gzip budgets and measure production output with Chrome DevTools. Use Playwright for automated checks of navigation, names, focus, language, and width. Complement them with browser auditing, a review of applicable WCAG criteria, and screen reader tests, for example NVDA on Windows and VoiceOver on Safari. Include Chrome for Android and Safari for iOS in the matrix on real devices or through a service with real browsers.
- **Rationale.** JavaScript and CSS budgets omit fonts and images. Use the Interactions track to measure latency from each interaction to the next visual update. Document lab and field metrics using their respective methods. Manual review covers contrast, reading order, zoom, touch, and form announcements that navigation tests alone cannot establish.
- **Alternatives considered.** A single audit score does not cover WCAG or every required interaction. Emulation supplements the viewport matrix, and real browsers verify platform-specific behavior. [Chrome DevTools Performance](https://developer.chrome.com/docs/devtools/performance/reference) · [Core Web Vitals](https://web.dev/articles/vitals) · [W3C accessibility evaluation](https://www.w3.org/WAI/test-evaluate/)

## Form API and Operational Verification

- **Decision.** Keep the Mailtrap adapter, internal API, and email delivery as the outcome of a submission. Use a substitute in automated tests, a sandbox inbox in operational staging, and an authorized recipient in the production smoke test. Keep the initial topology at one API instance and verify client identification behind the TLS edge. The current quota is held in memory per process.
- **Rationale.** A 405 from the availability check confirms that the service responds. Readiness also requires proving a verified sender, routing to an approved recipient, and receipt of both notifications. Check these with synthetic data and retain only rehearsal metadata.
- **Alternatives considered.** The health check alone does not observe delivery. Adding a queue, persistent storage, or a new provider would widen the release scope. [Compose](../../docker-compose.yml) · [Mailtrap Sandbox](https://docs.mailtrap.io/email-sandbox/overview) · [Mailtrap sending setup](https://docs.mailtrap.io/getting-started)

## Versioning and Recovery

- **Decision.** Record version 1.0.0 in metadata before final commit approval. Identify candidates by SHA and digests. After deployment and successful smoke tests, tag the revision `v1.0.0` and publish notes with the verified digests. Rehearse recovery with the previously approved Compose configuration and digests, or remove public access on the first deployment.
- **Rationale.** Maintainers need to restore a known browser and API pairing with its environment configuration. The tag and notes identify the first stable version of the contract.
- **Alternatives considered.** A mutable image tag alone makes approved content harder to identify. Overwriting a published version would break release immutability. [SemVer 2.0.0](https://semver.org/spec/v2.0.0.html)
