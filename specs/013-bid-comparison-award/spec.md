# Spec 013: Bid Comparison Matrix, Award Modal & Closed RFP View

**Status:** Draft (Pending Approval)
**Sources:** SOW §4 · ERD `bids`, `bid_declines`, `rfps` · Stitch `Bid Comparison & Award Matrix`, `Contract Award Confirmation Modal`, `2. Award Contract Modal & Closed RFP View`

## 1. User Stories
- As a PM, I can compare all submitted bids for an RFP side by side (total amount, timeline, warranty, inclusions, exclusions, attachments), see Low/High/Average/Spread stats, view any vendor declines, and record the winning award via a confirmation modal.

## 2. Acceptance Criteria
- **Given** an RFP with 1+ bids at `/pm/rfps/[id]/bids`, **when** rendered, **then** 4 `MetricTile` cards show `Lowest Bid`, `Highest Bid`, `Average Bid`, and `Spread` in `font-mono tabular-nums`, and each bid appears in a side-by-side comparison matrix.
- **Given** a PM clicking "Select Winner" on a bid, **when** the `Award Contract Modal` opens, **then** it displays the winning contractor, winning total, automated dispatch checklist (notify winner, notify unselected bidders, close RFP, lock portal), and optional award note.
- **Given** the PM confirms the award, **when** submitted, **then** the RFP status becomes `closed`, the winning bid shows `Awarded`, other bids show `Not Selected`, and further submissions are locked.
