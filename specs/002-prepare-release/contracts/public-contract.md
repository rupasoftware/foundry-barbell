# Foundry Barbell 1.0.0 Public Contract

Use this reference to compare the candidate with current behavior. The [validation guide](../quickstart.md) documents publication channels and the three SEO profiles.

## Page and Navigation

- `GET /` returns 200. The initial HTML includes content in `pt-BR` and section links available without scripts.
- Stable home page anchors include `#club`, `#spaces`, `#tracks`, `#philosophy`, `#members`, `#coaches`, `#plans`, and `#booking`.
- With JavaScript enabled, visitors switch between Brazilian Portuguese, English, and Spanish on the same URL. The document language and text, including form feedback, follow the selected language. Plan and track links prefill the corresponding selection and retain the other choice.
- Unknown URLs return 404 with a `noindex` directive and a link back to the home page. `/robots.txt` is present in each environment. `/sitemap.xml` is present in the indexable environment and uses the same HTTPS origin as the canonical URL. The preview with its own HTTPS address retains social metadata and the `noindex` directive.

## Forms

The routes accept `POST` with `Content-Type: application/json` from an allowed origin, with a body of up to 8 KiB. Responses include `Cache-Control: no-store`. The [data model](../data-model.md) describes limits, states, and relationships.

| Endpoint | Accepted body | Success after acceptance by the email service |
| --- | --- | --- |
| `/api/reservation` | `name` and `email` as text, and `plan`, `track`, `coach`, and `window` as zero-based integer indices into the site's catalogs. `phone` and `notes` are optional text fields. | HTTP 201 with a JSON string field `reference` shown to the visitor and in the notification. Treat the reference as an opaque identifier. |
| `/api/newsletter` | `email` as text. | HTTP 204 with an empty body. |

The page and API in the same release must use the same catalog options and indices. The service forwards only necessary data. On recoverable failures, the interface displays a translated error and preserves values. While a submission is pending, the interface prevents repeated activation.

| Error result | Meaning |
| --- | --- |
| 400 | Invalid body or fields outside the rules. |
| 403 | Rejected origin. |
| 405 + `Allow: POST` | Method unavailable on these endpoints. |
| 413 | Request body exceeds the limit. |
| 415 | Unsupported content type. |
| 429 + `Retry-After` | Rate limit reached. The current policy allows eight valid requests per client, per form, and per 60-second window. |
| 502 | Email service failure. |
| 503 | Email configuration unavailable. |
| 500 | Internal failure with a generic response. |

Classify changes to the public contract according to SemVer. Compatible fixes use patch, compatible additions or deprecations use minor, and breaking changes use major. [SemVer 2.0.0](https://semver.org/spec/v2.0.0.html)
