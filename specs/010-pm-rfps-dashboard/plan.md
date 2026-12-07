# Plan & Tasks: M2 PM Core Loop (010–013)

## Components & Routes
- `src/components/shared/CalendarExport.tsx` (Google Calendar URL + `.ics` download)
- `src/components/pm/RfpFormDrawer.tsx` (Slide-over drawer for Create & Edit Draft RFP, Tiptap, FileUpload, vendor targeting count)
- `src/app/(app)/pm/rfps/page.tsx` (4 MetricTiles, search + status filter, DataTable, Create drawer trigger)
- `src/app/(app)/pm/rfps/[id]/page.tsx` (Detail, attachments, CalendarExport, ConfirmDialog for Close/Cancel, Edit drawer)
- `src/app/(app)/pm/rfps/[id]/bids/page.tsx` (Low/High/Avg/Spread tiles, side-by-side matrix, declines list, Award Contract Modal)

## Tasks
1. [x] Approve M2 specs (`010`–`013`)
2. [ ] Build `CalendarExport` (`012`)
3. [ ] Build `RfpFormDrawer` (`011`) + add `PATCH /api/v1/pm/rfps/:id` to MSW
4. [ ] Upgrade `/pm/rfps` (`010`) and `/pm/rfps/[id]` (`012`)
5. [ ] Build `/pm/rfps/[id]/bids` Bid Comparison & Award Modal (`013`)
6. [ ] Verify `tsc`, `lint`, and `build`
