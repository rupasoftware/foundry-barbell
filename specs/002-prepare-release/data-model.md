# Release Data Model and Evidence

Release preparation documents the existing entities and the execution record. The forms forward requests to Mailtrap. The repository keeps the submission rate limit in memory by process, form, and client. Release records are operational evidence and require no persistence changes.

| Entity | Fields and relationships | Validation |
| --- | --- | --- |
| Reservation request | Name, email, optional phone and notes, and indices for the plan, track, coach, and time window. The reference links the confirmation shown on the site to the email sent to the club. | Trimmed name of 1 to 120 characters, valid email of up to 254, phone of up to 40, notes of up to 2,000, and integer indices from zero through the last item in each catalog. |
| Newsletter request | Visitor's email. The service forwards it to club staff in a signup request notification. | Valid email of up to 254 characters after trimming. |
| Release candidate | Git SHA, intended version, digest of each image, SEO profile, environment configuration reference without secret values, and check results. | Results belong to the same SHA, and the profile and digests match the target environment. The static build contains only public data. |
| Deployment record | Approved candidate, responsible person, timestamps, stable tag, smoke test result, report references, and recovery outcome when applicable. | Publication closes only after a successful execution. A failure record identifies the recovery action and final state. The evidence excludes email addresses, tokens, and submitted fields. |

## States and Relationships

- **Reservation.** Editing → pending submission → confirmation with reference after provider acceptance. On failure, the form reopens with values preserved. Reopening a confirmation retains values and lets the visitor submit a new request.
- **Newsletter.** Editing → pending submission → confirmation after acceptance. On failure, the visitor can retry with the address preserved. Confirmation prevents another submission from that form.
- **Candidate.** Built → verified → approved → promoted → validated. A failure before promotion blocks publication. A failure after promotion triggers recovery and closes the record as unsuccessful.
- **Delivery.** Provider acceptance determines the form response. Receipt in the authorized inbox is verified during the deployment rehearsal. The reservation reference identifies the request sent to staff.

The [interface reference](contracts/public-contract.md) describes observable formats and outcomes.
