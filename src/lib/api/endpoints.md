# TrustedBid — Fastify API Contract

All endpoints are prefixed with `/api/v1` (or configured via `NEXT_PUBLIC_API_URL`).
Authentication uses **httpOnly session cookies** issued by Fastify (`credentials: "include"`).
Errors return `{ "code": string, "message": string, "fieldErrors"?: Record<string, string[]> }`.

## 1. Auth & Session
| Method | Path | Roles | Request | Response |
|---|---|---|---|---|
| `POST` | `/api/v1/auth/login` | Public | `{ email, password, role }` (`role` must match user's actual role for `/pm/login`, `/vendor/login`, `/admin/login`) | `200 SessionResponse` (sets httpOnly cookie) |
| `POST` | `/api/v1/auth/logout` | Any | — | `204` (clears cookie) |
| `GET` | `/api/v1/auth/session` | Any | — | `200 SessionResponse` or `401` |
| `POST` | `/api/v1/auth/request-access` | Public | `RequestAccessInput` | `201 AccessRequest` |
| `POST` | `/api/v1/auth/forgot-password` | Public | `{ email }` | `204` |
| `POST` | `/api/v1/auth/reset-password` | Public | `{ token, password }` | `204` |
| `POST` | `/api/v1/auth/verify-email` | Public | `{ token }` | `204` |

## 2. Property Manager (`/pm`)
| Method | Path | Request / Query | Response |
|---|---|---|---|
| `GET` | `/api/v1/pm/rfps` | `?status=draft\|active\|closed\|cancelled` | `RfpListItem[]` |
| `POST` | `/api/v1/pm/rfps` | `RfpFormInput` (saved as `draft`) | `201 RfpDetail` |
| `GET` | `/api/v1/pm/rfps/:id` | — | `RfpDetail` |
| `PATCH` | `/api/v1/pm/rfps/:id` | `Partial<RfpFormInput>` | `RfpDetail` |
| `POST` | `/api/v1/pm/rfps/:id/publish` | — | `RfpDetail` (sets `active`, emails matching vendors) |
| `POST` | `/api/v1/pm/rfps/:id/close` | — | `RfpDetail` |
| `POST` | `/api/v1/pm/rfps/:id/cancel` | — | `RfpDetail` (emails notified vendors) |
| `GET` | `/api/v1/pm/rfps/:id/bids` | — | `BidComparisonResponse` |
| `POST` | `/api/v1/pm/rfps/:id/award` | `{ bid_id }` | `RfpDetail` |
| `GET` | `/api/v1/pm/properties` | — | `Property[]` |
| `POST` | `/api/v1/pm/properties` | `PropertyInput` | `201 Property` |
| `PATCH` | `/api/v1/pm/properties/:id` | `Partial<PropertyInput>` | `Property` |
| `DELETE` | `/api/v1/pm/properties/:id` | — | `204` (soft delete) |
| `GET` | `/api/v1/pm/vendors` | `?q=&category_id=&geography=&sort=name\|recent` | `VendorDirectoryItem[]` |
| `GET` | `/api/v1/pm/vendors/:id` | — | `VendorDirectoryItem` |

## 3. Vendor (`/vendor`)
| Method | Path | Request / Query | Response |
|---|---|---|---|
| `GET` | `/api/v1/vendor/opportunities` | `?status=open\|responded` | `RfpListItem[]` (only matching vendor's categories) |
| `GET` | `/api/v1/vendor/opportunities/:id` | — | `RfpDetail` (includes `my_bid` / `my_decline`) |
| `POST` | `/api/v1/vendor/opportunities/:id/bid` | `SubmitBidInput` | `201 Bid` |
| `POST` | `/api/v1/vendor/opportunities/:id/decline` | `DeclineBidInput` | `201 BidDecline` |
| `GET` | `/api/v1/vendor/bids` | — | `(Bid & { rfp_title, property_name, due_date })[]` |

## 4. Shared Member Endpoints (PM & Vendor)
| Method | Path | Request | Response |
|---|---|---|---|
| `GET` | `/api/v1/categories` | `?active_only=true` | `ServiceCategory[]` |
| `GET` | `/api/v1/training` | `?q=` | `TrainingResource[]` (filtered by role) |
| `PATCH` | `/api/v1/profile` | `UpdateProfileInput` | `SessionResponse` |
| `POST` | `/api/v1/profile/password` | `{ current_password, new_password }` | `204` |
| `POST` | `/api/v1/attachments` | `multipart/form-data` (`file`, `owner_type`, `owner_id`) | `201 Attachment` |
| `DELETE` | `/api/v1/attachments/:id` | — | `204` |

## 5. BOMA Team Admin (`/admin`)
| Method | Path | Request / Query | Response |
|---|---|---|---|
| `GET` | `/api/v1/admin/dashboard` | — | `AdminDashboardResponse` |
| `GET` | `/api/v1/admin/access-requests` | `?status=pending\|approved\|declined\|all` | `AccessRequest[]` |
| `POST` | `/api/v1/admin/access-requests/:id/approve` | — | `200` |
| `POST` | `/api/v1/admin/access-requests/:id/decline` | — | `200` |
| `GET` | `/api/v1/admin/members` | `?role=&status=` | `(User & { organization_name })[]` |
| `POST` | `/api/v1/admin/members` | `{ ... }` | `201 User` |
| `PATCH` | `/api/v1/admin/members/:id` | `{ ... }` | `User` |
| `POST` | `/api/v1/admin/members/:id/deactivate` | — | `200` |
| `POST` | `/api/v1/admin/members/import-csv` | `multipart/form-data` (`file`) | `CsvImportResult` |
| `GET` | `/api/v1/admin/sync` | — | `SyncOverview` |
| `POST` | `/api/v1/admin/sync/run` | — | `202 SyncRun` |
| `GET` | `/api/v1/admin/categories` | — | `ServiceCategory[]` |
| `POST` | `/api/v1/admin/categories` | `{ name }` | `201 ServiceCategory` |
| `PATCH` | `/api/v1/admin/categories/:id` | `{ name?, is_active?, sort_order? }` | `ServiceCategory` |
| `GET` | `/api/v1/admin/billing` | — | `BillingOverview` |
| `POST` | `/api/v1/admin/billing/setup-intent` | — | `{ client_secret: string }` |
| `POST` | `/api/v1/admin/billing/cancel` | — | `200 Subscription` |
| `GET` | `/api/v1/admin/training` | — | `TrainingResource[]` |
| `POST` | `/api/v1/admin/training` | `{ ... }` | `201 TrainingResource` |
| `PATCH` | `/api/v1/admin/training/:id` | `{ ... }` | `TrainingResource` |
| `POST` | `/api/v1/admin/training/reorder` | `{ ids: string[] }` | `204` |
| `GET` | `/api/v1/admin/email-templates` | — | `EmailTemplate[]` |
| `PATCH` | `/api/v1/admin/email-templates/:id` | `{ subject, body_html, body_text }` | `EmailTemplate` |

## 6. Operator (`/operator`)
| Method | Path | Request | Response |
|---|---|---|---|
| `GET` | `/api/v1/operator/tenants` | — | `Tenant[]` |
| `PATCH` | `/api/v1/operator/tenants/:id` | `Partial<Tenant>` | `Tenant` |
