# PahaMIn Agent Instructions

Before changing project code, read and follow the complete coding and architecture standard in [`docs/panduan/.cursorrules`](docs/panduan/.cursorrules). That document is the single source of truth for shared project rules.

Follow any more specific `AGENTS.md` found in the directory being changed. Do not duplicate the shared coding standard in this file.

## Installed UI/UX Skills

Project-scoped frontend design and audit skills are installed at the repository root:

- [`impeccable`](.agent/skills/impeccable/SKILL.md) — Use for UI/UX critique, accessibility/performance/responsive audits, polish, and component hardening.
- [`web-design-guidelines`](.agents/skills/web-design-guidelines/SKILL.md) — Use to audit Next.js/React views and components for accessibility, focus states, dark mode, forms, and hydration safety.

When applying either skill, [`docs/panduan/.cursorrules`](docs/panduan/.cursorrules) remains authoritative: preserve the approved visual design in [`docs/panduan/UI_DESIGN_REFERENCE.md`](docs/panduan/UI_DESIGN_REFERENCE.md), [`docs/design-reference/design-brief.md`](docs/design-reference/design-brief.md), and `docs/design-reference/figma-exports/` instead of inventing a new design system, and follow all project rules (no descriptive code comments, Zustand for shared state, Zod validation, Sonner error notifications, and the 200-line `.tsx` component limit).
