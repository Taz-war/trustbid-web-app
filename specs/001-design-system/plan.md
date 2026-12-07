# Plan & Tasks: 001–006 Platform (M1)

## Routes
- Auth: `/pm/login`, `/vendor/login`, `/admin/login`, `/operator/login`, `/request-access`, `/forgot-password`, `/reset-password`, `/verify-email`, `/suspended`
- Zero-404 App Routes:
  - PM: `/pm/rfps`, `/pm/properties`, `/pm/vendors`, `/pm/training`, `/pm/profile`
  - Vendor: `/vendor/opportunities`, `/vendor/bids`, `/vendor/profile`, `/vendor/training`
  - Admin: `/admin/dashboard`, `/admin/members`, `/admin/members/import`, `/admin/categories`, `/admin/training`, `/admin/billing`, `/admin/sync`, `/admin/settings/email-templates`
  - Operator: `/operator`

## Tasks
1. [ ] `DataTable` component (`src/components/shared/DataTable.tsx`)
2. [ ] `localStorage`-persisted MSW store + role isolation in `handlers.ts`
3. [ ] Auth pages (`/forgot-password`, `/reset-password`, `/verify-email`, `/operator/login`)
4. [ ] `AppShell` Stitch topbar (breadcrumbs, tenant badge, user pill) + role `403` & `/suspended` guards
5. [ ] Zero-404 route pages for all sidebar links
6. [ ] `FileUpload` (`005`) and `RichTextEditor` (`006`) shared components
7. [ ] Verify `npx tsc --noEmit`, `npm run lint`, and `npm run build`
