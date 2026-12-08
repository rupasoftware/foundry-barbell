# Foundry Barbell 1.0.0 Candidate Validation Guide

## Prerequisites

Use a clean checkout of the candidate SHA, the Node version in [`.node-version`](../../.node-version), npm, Docker Compose, and Playwright Chromium. Record versions and SHA. To check advertised compatibility, repeat the suites on the supported Node 22 range in a separate checkout or job. Staging requires an HTTPS URL, a sandbox account, and the browsers in the matrix. Publication uses the authorized sending configuration specified in [phase 8](plan.md#8-prepare-the-release).

## 1. Run Existing Checks

Run these commands in PowerShell from the repository root. Use a validation checkout without local .env files or live sending credentials in the environment. The quality command includes email compatibility and asset budgets.

~~~powershell
function Invoke-ProjectNpm {
    & npm.cmd @args
    if ($LASTEXITCODE -ne 0) {
        throw "Failed: npm $args"
    }
}

git rev-parse HEAD
node --version
Invoke-ProjectNpm ci
Invoke-ProjectNpm run lint
Invoke-ProjectNpm run test:unit
Invoke-ProjectNpm run test:integration
Invoke-ProjectNpm exec -- playwright install chromium
~~~

Lint, isolated tests, and service tests are expected to pass. On Linux without browser dependencies, use the installation already documented in the [workflow](../../.github/workflows/website-checks.yml). The `npm audit --audit-level=low` report and the CI CodeQL result complete phase 5 evidence.

## 2. Validate Three SEO Profiles

In the same terminal, run each build followed by its suite. The build writes to `dist`, so run profiles sequentially or in separate checkouts. The example domains illustrate local output. Remote tests use the approved addresses.

~~~powershell
$env:VITE_SITE_URL = 'https://foundry-barbell.example'
$env:VITE_SITE_INDEXABLE = 'true'
Invoke-ProjectNpm run build
Invoke-ProjectNpm run test:quality
$env:CI = '1'
Invoke-ProjectNpm run test:e2e
Remove-Item Env:CI

$env:VITE_SITE_URL = 'https://preview.foundry-barbell.example'
$env:VITE_SITE_INDEXABLE = 'false'
Invoke-ProjectNpm run build
Invoke-ProjectNpm run test:quality

Remove-Item Env:VITE_SITE_URL
Invoke-ProjectNpm run build
Invoke-ProjectNpm run test:quality
Remove-Item Env:VITE_SITE_INDEXABLE
~~~

For each profile, verify the intended configuration and expected output independently from the suite. Inspect the HTML and headers served in staging using a browser or `curl`.

| Profile | Expected evidence |
| --- | --- |
| Production | Portuguese HTML and section links without scripts, 200, official canonical HTTPS URL, title, description, JSON-LD, consistent social metadata and image, reachable sitemap with the official URL, and no search exclusion directive. |
| Preview with its own HTTPS address | `noindex` visible to crawlers, social metadata for the preview, no sitemap in the build, and HTTP 404 for it in the deployment. |
| No public origin | `noindex`, no sitemap, and no absolute public URLs generated for SEO. |
| Unknown URL served by the candidate | HTTP 404, `noindex`, and a link back to the home page. |

`CI=1` makes browser tests use production output through Vite Preview. To test the existing Compose setup locally, run `docker compose up --build -d` with test values, open `http://127.0.0.1:8080`, and verify the page, 404, and API availability. With the approved sandbox configuration, also confirm both submissions in the test inbox. Run `docker compose down` when the local rehearsal ends.

## 3. Verify Visitor Experience and Protection

- **Accessibility and responsiveness.** Run the specification matrix on desktop Chromium, Firefox, and Safari, Chrome for Android, and Safari for iOS. Record versions, language, width, orientation, and input method. At 320, 768, and 1440 CSS pixels, check all three languages, navigation, and forms. Review 400% zoom from 1280 pixels, focus and contrast, reduced motion, keyboard navigation, screen reader behavior, and the 404 page. Confirm that errors, progress, and confirmations are perceivable and that fields and controls remain available.
- **Performance.** Serve the candidate and record network, CPU, browser, viewport, device, cache, and load conditions. For each mobile and desktop profile, use DevTools to measure at least five cold-cache loads and five repetitions of each representative menu, language, and form interaction. Record medians and traces and compare them with SC-004. Record local visual latency and any available field metric using their respective methods.
- **Forms.** With a substitute for live delivery in the suites, verify success, rejection, recoverable errors, preserved values, and retry. In staging, use the authorized proxy to check limits, separation between clients, and absence of notifications for rejected submissions. Check `no-store`, status codes and data in the [contract](contracts/public-contract.md), log privacy, and absence of credentials from public files. The expected result is zero applicable critical or high findings still open.

## 4. Rehearse Promotion, Smoke Checks, and Recovery

1. In the planned release workflow, identify the approved SHA and the page digests for each profile and the API digest. Check origin and indexability per build, server settings per environment, and deployment access to the registry. Use a sandbox to rehearse the preview and verify the official image digest in a restricted-access instance.
2. Before release, rehearse restoring prior digests in staging or removing public access for a first deployment. Verify the final state with the same page and API checks.
3. For an authorized deployment, promote the digests without rebuilding. Check HTTPS, 200 on the home page, canonical URL, social image, sitemap, 404, and record privacy. Send one synthetic reservation and one synthetic newsletter request to the authorized recipient. Verify the reservation reference on the site and in email, newsletter confirmation, and receipt of both notifications.
4. Record revision, version, digests, approval, timestamps, and outcome. Close the release with the tag and release notes after acceptance. If deployment fails, follow the rehearsed recovery procedure and record publication as unsuccessful.

Promotion and recovery by digest are part of future plan implementation. The commands above use existing entry points to validate the candidate baseline.
