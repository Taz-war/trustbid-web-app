# Plan & Tasks: M3 Vendor Core Loop (020–022)

## Routes & Components
- `src/app/(app)/vendor/opportunities/page.tsx` (`020`: 3 MetricTiles, search, DataTable)
- `src/app/(app)/vendor/opportunities/[id]/page.tsx` (`021`: RFP scope, CalendarExport, RichTextEditor, FileUpload, 6-reason Decline modal)
- `src/app/(app)/vendor/bids/page.tsx` (`022`: 4 ROI MetricTiles, status tabs, DataTable)

## Tasks
1. [x] Approve M3 specs (`020`–`022`)
2. [ ] Update `POST /api/v1/vendor/opportunities/:id/bid` in MSW to link `attachment_ids`
3. [ ] Upgrade `/vendor/opportunities` (`020`) and `/vendor/opportunities/[id]` (`021`)
4. [ ] Build `/vendor/bids` ROI Tracker (`022`)
5. [ ] Verify `tsc`, `lint`, and `build`
