# Feature Specification: Foundry Barbell Club Website

**Feature Branch** — `main`  
**Created** — 2026-12-07  
**Status** — Draft  
**Input** — "Define requirements and expected behavior."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Explore the club and compare options (Priority: P1)

A prospective member wants to understand what the club offers and compare training tracks and
membership plans before deciding whether to request a reservation.

**Why this priority** — Visitors need enough information to choose a plan and training track.

**Independent Test** — Open the home page, compare plans in the default language, and use the
mobile menu to reach the same information in English and Spanish.

**Acceptance Scenarios**

1. **Given** a fresh visit, **when** the visitor opens the home page, **then** the club overview,
   spaces, training tracks, philosophy, member stories, coaches, plans, and contact information
   are available in Brazilian Portuguese, with plan prices and benefits visible for comparison.
2. **Given** a narrow screen, **when** the visitor uses the keyboard to open the menu and choose a
   destination, **then** the menu closes and the destination is visible below the header. Pressing
   Escape also closes the open menu.
3. **Given** the visitor is viewing the site, **when** they select English, Spanish, or Brazilian
   Portuguese, **then** the page content and form labels use that language, the document language
   matches, and the control identifies the active choice.
4. **Given** a supported desktop, tablet, or mobile viewport, **when** the visitor navigates and
   reaches either form, **then** the controls are available by keyboard, have visible focus and
   accessible names, and the page fits the viewport without horizontal scrolling.

### User Story 2 - Request a training reservation (Priority: P1)

A prospective member wants to send the club their training preferences and contact details, then
receive a reference they can use when following up.

**Why this priority** — The reservation request is the site's primary way to connect prospective
members with the club.

**Independent Test** — Choose a plan and training track from their cards, review the booking
summary, complete the form, and exercise rejection, temporary failure, and successful acceptance.

**Acceptance Scenarios**

1. **Given** the visitor selects a plan or track from its card, **when** the booking form opens,
   **then** that selection is carried into the form without replacing the other choice. Changes to
   plan, track, coach, or preferred time appear in the summary before submission.
2. **Given** valid selections, a name, and a valid email address, **when** the visitor submits the
   request and the club's notification service accepts it, **then** the notification sent to the club
   includes the submitted preferences and contact details. The visitor sees an acknowledgment with a
   reservation reference and selected plan, track, and coach. The acknowledgment receives focus.
3. **Given** required information is missing or the email or choices are invalid, **when** the
   visitor tries to submit, **then** the request is rejected and no notification is sent.
4. **Given** a valid request is in progress, **when** the visitor tries to submit again, **then**
   the form prevents a second submission while the first is pending. If the service rejects the
   request or is unavailable, the site presents an accessible error, keeps the entered details,
   and allows the visitor to retry once the cause clears.
5. **Given** the acknowledgment is visible, **when** the visitor chooses to edit, **then** the form
   reopens with its previous values and focus returns to the name field. Sending it again creates
   a new request.

### User Story 3 - Request to join the newsletter (Priority: P2)

A visitor wants to share an email address with the club to request its newsletter.

**Why this priority** — The newsletter gives visitors a way to stay in touch before deciding
whether to train at the club.

**Independent Test** — Submit a newsletter email from the footer, exercise a temporary failure
and retry, then verify that the form acknowledges acceptance.

**Acceptance Scenarios**

1. **Given** a visitor enters a valid email address in the footer, **when** the club's notification
   service accepts the request, **then** the club is notified and the visitor sees an accessible
   acknowledgment that the request was received. The form prevents another submission from that
   completed form state.
2. **Given** the email is blank or invalid, **when** the visitor tries to submit, **then** the
   request is rejected and no notification is sent.
3. **Given** a valid newsletter request is pending or fails, **when** the visitor observes the
   form, **then** it indicates progress and prevents repeat submissions while pending. On failure,
   it displays an accessible error and keeps the address so the visitor can retry.
4. **Given** either form receives a submission with an invalid origin, excessive size, or too many
   recent attempts, **when** the site processes it, **then** it rejects the submission before
   generating a club notification. In accepted notifications, only the required request details
   are conveyed, submitted markup is shown as text, and public errors and logs omit private data.

### User Story 4 - Reach the published site from search or a shared link (Priority: P2)

A visitor wants to identify the official club site from a search result or shared link and read
its main content even when interactive controls have yet to load.

**Why this priority** — Search and link sharing help prospective members find the club. Keeping
preview deployments out of search results directs visitors to the public site.

**Independent Test** — Inspect a public deployment and a preview, open the landing page with
scripting disabled, and visit an unknown URL.

**Acceptance Scenarios**

1. **Given** the landing page's interactive controls have yet to load, **when** the visitor opens
   the page, **then** the primary content is readable in Brazilian Portuguese and links to page
   sections still work.
2. **Given** an indexable deployment with a configured public HTTPS address, **when** a crawler or
   sharing service reads it, **then** the preferred page address, share preview, and sitemap point
   to that deployment.
3. **Given** a preview deployment, **when** a crawler checks it, **then** the site declares that
   it should stay out of search results and publishes no sitemap. A preview with its own HTTPS
   address still supports link previews.
4. **Given** an unknown page address, **when** a visitor opens it, **then** the site returns a
   not-found response with an error page that is excluded from search indexing.

### Edge Cases

- A name containing only spaces does not satisfy the reservation form's name requirement.
- Out-of-range choices, unexpected request origins, oversized requests, and submissions exceeding
  the abuse limit are rejected without sending a club notification.
- Markup entered in optional notes is displayed as plain text in the club's notification.
- An unavailable or unconfigured notification service must yield a retryable failure instead of a
  receipt. The site displays a booking reference only after acceptance.
- A deployment without a configured public HTTPS address remains non-indexable and omits
  absolute sharing URLs and the sitemap.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — The site MUST present the club's overview, spaces, tracks, philosophy, member
  stories, coaches, membership prices and benefits, and contact information.
- **FR-002** — The site MUST open in Brazilian Portuguese and let visitors switch to English or
  Spanish and back. The selected locale MUST apply to visitor-facing text and form status
  messages, and the document MUST identify that language.
- **FR-003** — Visitors MUST be able to reach the advertised sections from navigation links.
  Destinations MUST remain visible below the header. The mobile menu MUST close after a section
  is selected or Escape is pressed.
- **FR-004** — Navigation and both forms MUST support keyboard operation, visible focus, and
  accessible control names on mobile and desktop. Progress, errors, and confirmations MUST be
  available to assistive technology.
- **FR-005** — Selecting a plan or track from its card MUST open the reservation section with that
  choice selected. The summary MUST reflect the current plan, monthly price, track, coach, and
  preferred time window as choices change.
- **FR-006** — A reservation MUST require a nonblank name, valid email, and offered choices for
  plan, track, coach, and preferred time. Phone and training notes MUST be optional. The accepted
  name, email, phone, and notes MUST be limited to 120, 254, 40, and 2,000 characters respectively.
- **FR-007** — On acceptance, the club MUST receive the reservation details and a reference. The
  site MUST show the same reference and a summary to the visitor. Reopening the form MUST preserve
  its values, and resubmitting it MUST create a new request.
- **FR-008** — The footer MUST accept a newsletter request with a valid email of at most 254
  characters, notify the club, and acknowledge receipt only after the notification is accepted.
  The completed form MUST prevent repeat submission.
- **FR-009** — Both forms MUST show progress and prevent repeat submission while pending. On a
  rejected or unavailable submission, they MUST present an error, retain the entered information,
  and allow another attempt.
- **FR-010** — The site MUST reject invalid, oversized, disallowed-origin, and rate-limited
  submissions before notifying the club. Notifications MUST include only data needed for the
  request and treat submitted text as text. Public output and user-facing errors MUST exclude
  credentials and internal delivery details. Logs MUST exclude contact details and notes.
- **FR-011** — The primary Portuguese content and section links MUST be available before
  interactive controls load, and the page MUST fit supported mobile, tablet, and desktop widths.
- **FR-012** — The public indexable deployment MUST expose a preferred URL and share metadata
  consistent with its HTTPS address and publish a sitemap for that address. Previews and
  deployments without a public HTTPS address MUST be non-indexable and omit the sitemap.
- **FR-013** — Unknown page addresses MUST return a not-found response and an error page that
  tells search engines to exclude it.

### Key Entities *(include if feature involves data)*

- **Membership plan** — A tier with a name, monthly price, and included benefits.
- **Training option** — A training track, coach, or preferred time window available in the
  reservation form. Tracks describe the type and duration of training.
- **Reservation request** — The visitor's selections, name, email, optional phone and notes, and
  an acknowledgment reference issued on acceptance.
- **Newsletter request** — The visitor's email address and the outcome of notifying the club.
- **Publication setting** — The deployment's public HTTPS address and whether it is indexable.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — At viewport widths of 320, 768, and 1,440 pixels, the landing page fits without
  horizontal scrolling and visitors can reach both forms. In all three offered languages,
  the page language and selected control agree.
- **SC-002** — In an acceptance test, each published plan and track links to the form with the
  matching selection, and all four training choices are reflected in the booking summary.
- **SC-003** — For each successful reservation tested, the visitor and club see the same
  reference. For each successful newsletter request tested, the club is notified and the
  visitor sees a receipt. In each simulated temporary failure, the form retains its data and
  permits a successful retry without displaying a receipt during the failed attempt.
- **SC-004** — No tested invalid, oversized, disallowed-origin, or rate-limited request sends a
  notification. Repeated activation while a submission is pending results in a single request.
- **SC-005** — Primary content and section links remain available with interactive loading
  disabled. The publication checks correctly distinguish an indexable public site, a
  non-indexable preview, an unconfigured deployment, and an unknown page.

## Assumptions

- This specification establishes the baseline for the existing public landing page and its two
  submission flows. Accounts, payments, real-time availability, and mailing-list management are
  outside its scope.
- A reservation reference confirms receipt of a request. The club handles scheduling and
  membership follow-up. The newsletter acknowledgment likewise confirms receipt of a request.
- Successful submission depends on a configured notification service and a club recipient.
  Acceptance checks use controlled submissions and test contact details.
