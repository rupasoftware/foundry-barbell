<!--
Sync Impact Report
Version: 1.0.0 → 1.1.0
Existing principles modified: none.
Principle added: VI. English for Spec Kit Artifacts.
Sections added or removed: none.
Dependent artifacts: existing Spec Kit documents translated in place.
Template alignment: the existing templates are already in English.
Follow-up TODOs: none.
-->

# Foundry Barbell Constitution

## Core Principles

### I. Multilingual and Accessible Experience

- Changes to visitor-facing text must update the `pt-BR`, `en`, and `es` locale files together,
  including labels, validation errors, and success messages. The document language must match
  the selected locale. Brazilian Portuguese is the default for the prerendered page.
- Navigation, reservation requests, and newsletter signup must work at mobile and desktop widths
  and with a keyboard. Interactive controls must have accessible names and visible focus.
  Forms must expose submission outcomes to assistive technology.

### II. Static Delivery and SEO

- The production build must render the landing page's primary content into HTML so visitors and
  crawlers can read it before JavaScript runs. Changes must preserve client interactivity when
  Vue starts on the prerendered page.
- Indexable builds must publish canonical and social metadata and a sitemap for the configured
  public HTTPS origin. Preview builds must emit `noindex` and omit the sitemap. Changes to assets
  or rendering must pass the repository's compressed asset budget checks.

### III. Safe Submissions

- The server must validate reservation and newsletter inputs, enforce request size limits and
  origin checks, and forward only the fields needed to process each request. Secrets must stay
  on the server. Logs and client errors must exclude submitted personal data and credentials.
- The interface must show success only after the API confirms acceptance and allow another attempt
  after a recoverable failure. Integration and browser tests must use test data and replace live
  email delivery with a controlled substitute.

### IV. Clear Architecture and Stable Contracts

- Shared layout, navigation, and translations belong in `src/app/`. Landing-page content and
  behavior belong in `src/domains/home/`. Reusable UI and the browser-side API client belong in
  `src/shared/`. Request handling and provider integrations belong in `server/submissions/`.
- Reuse existing components, styles, and adapters where they meet the requirement. A new runtime
  dependency or architectural layer must solve a documented problem. Changes to public URLs or
  submission contracts must be intentional and document their impact on existing callers.

### V. Verification at the Right Layer

- Every behavior change must have a reproducible acceptance check. Use unit tests for isolated
  rules, integration tests for submission contracts, production-output tests for generated HTML
  and assets, and Playwright for visitor journeys. Reuse existing coverage where it verifies
  the behavior, and cover a regression when the existing suite would miss it.
- Reviews must record the relevant checks and their results. Changes affecting the production
  build or a visitor journey must be verified against production output before merge.

### VI. English for Spec Kit Artifacts

- Spec Kit must generate and maintain every project artifact in English, regardless of the
  language used in user instructions. This applies to specifications, plans, tasks, research,
  checklists, the constitution, and other Spec Kit design and validation documents.
- Translate existing non-English Spec Kit artifacts into English while preserving their meaning,
  structure, and requirements. Use English when revising them and recording implementation
  progress.
- This rule applies exclusively to Spec Kit artifacts. Application source code, external
  documentation, website content, and communication language remain outside its scope.

## Build and Deployment

- Changes must preserve the documented local development, production build, preview, and Docker
  Compose entry points. Update the README and `.env.example` when configuration or operator
  steps change, using placeholders for credentials.
- Treat the public origin and indexability as deployment settings. Verify both indexable and
  non-indexable output when changing SEO generation or deployment configuration that affects it.

## Change Review

- Specifications must describe observable outcomes. Plans must identify applicable principles
  in their Constitution Check and record how each will be verified. Tasks must carry the checks
  needed for the affected journeys or contracts.
- Reviews must verify applicable principles and require the relevant CI checks to pass before
  merge. A deviation must be recorded in the plan or pull request with its impact, justification,
  verification, and maintainer approval.

## Governance

- This constitution governs project specifications, plans, implementation, and review. The README
  documents the operational commands used to apply it.
- A proposed amendment must identify the changed rules, explain why they are needed, and describe
  the impact on active work and dependent guidance. A maintainer must approve the amendment before
  it takes effect. The amendment must update the version and last-amended date.
- Use semantic versioning for amendments. A major version removes or incompatibly redefines a
  rule. A minor version adds a rule or materially expands guidance. A patch clarifies wording
  while preserving obligations.

**Version**: 1.1.0 | **Ratified**: 2026-12-07 | **Last Amended**: 2026-12-07
