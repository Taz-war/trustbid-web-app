# Plan & Tasks: M4 Member MVP (014, 015, 016, 023, 030)

## Routes & Components
- `src/app/(app)/pm/properties/page.tsx` (`014`: Property CRUD + soft delete)
- `src/app/(app)/pm/vendors/page.tsx` (`015`: Search, category & geography filters, card/list toggle, sort, detail drawer)
- `src/components/shared/MemberProfileForm.tsx` (`016` & `023`: Shared profile, password, notification prefs + Vendor description/categories/geography)
- `src/app/(app)/pm/profile/page.tsx` (`016`) and `src/app/(app)/vendor/profile/page.tsx` (`023`)
- `src/components/shared/TrainingHubView.tsx` (`030`: Searchable resource cards + video embed)
- `src/app/(app)/pm/training/page.tsx` and `src/app/(app)/vendor/training/page.tsx`

## Tasks
1. [x] Approve M4 specs
2. [ ] Add `PATCH /api/v1/pm/properties/:id`, `POST /api/v1/profile/password`, `GET /api/v1/vendor/my-categories` to MSW
3. [ ] Implement `/pm/properties` (`014`) and `/pm/vendors` (`015`)
4. [ ] Implement `MemberProfileForm` (`016`, `023`) and `TrainingHubView` (`030`)
5. [ ] Verify `tsc`, `lint`, and `build`
