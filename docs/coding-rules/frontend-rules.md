# Frontend Coding Rules

> **Owner:** Frontend Engineer  
> **Last Reviewed:** 2026-11-20

## Next.js Specific

1. **Use App Router** (not Pages Router).
2. **Server Components by default.** Add `"use client"` only when the component needs interactivity (clicks, state, effects).
3. **Data fetching on the server** via `fetch()` in Server Components or Route Handlers. No `useEffect` for data loading.
4. **Use `loading.tsx` and `error.tsx`** for every route segment.
5. **Image optimization** with `next/image`.

## Component Rules

1. **One component per file.** File name matches component name in kebab-case.
2. **Props are typed with an interface** (not inline).
3. **No prop drilling beyond 2 levels.** Use context or composition.
4. **Use shadcn/ui components** as the base. Don't build custom buttons, modals, or forms from scratch.
5. **Accessible by default.** All interactive elements must have `aria-label` or visible text.

## Styling

1. **Tailwind CSS only.** No CSS modules, no styled-components, no inline styles.
2. **Use design tokens** via Tailwind config (colors, spacing, typography).
3. **Responsive:** mobile-first, all dashboards usable on tablet.
4. **Dark mode:** not required for MVP, but don't hardcode white backgrounds.

## State & Forms

1. **React Hook Form + Zod** for all forms.
2. **Optimistic updates** for quick actions (e.g., marking a document as reviewed).
3. **Loading states** for every async action — no buttons that do nothing when clicked.
4. **Error messages** must be human-readable, not raw API errors.

## File Upload UI

1. **Drag-and-drop** with click fallback.
2. **Show upload progress** (percentage bar).
3. **File type and size validation** on the client side before upload.
4. **Preview** for images, file name + icon for PDFs.
5. **Batch upload** — teacher uploads up to 30+ files at once.

## Testing

1. **Vitest + React Testing Library** for component tests.
2. **Visual snapshot tests** for key dashboard views (using Playwright or similar).
3. **Test user flows:** login → dashboard → upload → view results.
4. **No testing implementation details** — test what the user sees.
