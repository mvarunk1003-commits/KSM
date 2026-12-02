# Kolar Sringeri Sri Shankara Math — Visual Design System

This document defines the unified visual language, design tokens, typography, layout rhythm, components, accessibility targets, and interaction guidelines for the Kolar Sringeri Sri Shankara Math portal and ERP.

---

## 1. Colour Palette

All colours are implemented as CSS custom properties in [`styles.css`](./styles.css) under `:root` (Light Parchment Theme) and `[data-theme="dark"]` (Sanctum Dark Theme).

### Light Theme (`:root`)
| Token | Hex / Value | Usage |
|---|---|---|
| `--primary` | `#721616` | Deep Kumkuma Maroon — primary headings, key actions, brand anchors |
| `--primary-light` | `#8E2323` | Hover accents and subtle gradients |
| `--primary-dark` | `#480C0C` | High-contrast top bar, deep accents |
| `--primary-subtle` | `#FAF3EB` | Soft tinted highlights & badges |
| `--secondary` | `#B85214` | Warm Saffron / Ochre — secondary devotional accents |
| `--accent` | `#C59B27` | Burnished Temple Gold — borders, hairlines, active indicators |
| `--accent-light` | `#F6E6B2` | Subtle gold highlights on dark surfaces |
| `--bg-primary` | `#FBF8F3` | Ivory Parchment page canvas |
| `--bg-secondary` | `#F4EDE2` | Warm Sandalwood band alternation & side panels |
| `--bg-card` | `#FFFFFF` | Pure readable surfaces for modals, forms, and interactive tables |
| `--text-primary` | `#23140B` | Deep Espresso body and heading ink (`> 12:1` contrast on ivory) |
| `--text-secondary` | `#543D2F` | Secondary descriptive prose (`> 7:1` contrast) |
| `--text-muted` | `#725D50` | Metadata, dates, captions (`>= 4.6:1` WCAG AA contrast on `#FFFFFF`/`#FBF8F3`) |
| `--border` | `#E4D6C3` | Hairline separators and structural rules |
| `--border-light` | `#EEE4D6` | Subtle list dividers and table row rules |

### Dark Theme (`[data-theme="dark"]`)
| Token | Value | Usage |
|---|---|---|
| `--primary` | `#E6C667` | Antique Champagne Gold for readable headings on dark surfaces |
| `--bg-primary` | `#110A06` | Deep Sanctum Bronze canvas |
| `--bg-secondary` | `#1B120C` | Alternate editorial bands and side panels |
| `--bg-card` | `#221710` | Elevated dark teak surfaces |
| `--text-primary` | `#F7EFE6` | Warm Ivory text |
| `--text-secondary` | `#D4C4B4` | Secondary body copy |
| `--text-muted` | `#B3A08F` | Metadata & labels (`>= 4.5:1` contrast on `#221710`) |

### Semantic Status Tokens
- **Success**: `--status-success-bg` / `--status-success-text` / `--status-success-border`
- **Warning / Important**: `--status-warning-bg` / `--status-warning-text` / `--status-warning-border`
- **Urgent / Error**: `--status-danger-bg` / `--status-danger-text` / `--status-danger-border`
- **Info / General**: `--status-info-bg` / `--status-info-text` / `--status-info-border`

---

## 2. Typography Scale

- **Display & Headings (`--font-heading`)**: `'Cinzel', 'Noto Serif Kannada', 'Noto Serif', Georgia, serif`
- **Kannada & Sanskrit (`--font-kannada`)**: `'Noto Serif Kannada', 'Mukta', 'Noto Serif', sans-serif`
- **UI & Body (`--font-primary`)**: `'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`

| Scale Token | Size | Typical Role |
|---|---|---|
| `--font-size-xs` | `0.75rem` (`12px`) | Eyebrow labels, metadata badges, timestamps |
| `--font-size-sm` | `0.875rem` (`14px`) | Secondary copy, navigation links, table cells, form inputs |
| `--font-size-base` | `1rem` (`16px`) | Primary body copy, descriptions (`line-height: 1.65`) |
| `--font-size-md` | `1.125rem` (`18px`) | Subsection titles, timeline headings, lead copy |
| `--font-size-lg` | `1.25rem` (`20px`) | Card/modal headers |
| `--font-size-xl` | `1.5rem` (`24px`) | Section subheadings |
| `--font-size-2xl` | `1.875rem` (`30px`) | Primary section titles |
| `--font-size-3xl` | `2.25rem` (`36px`) | Page titles (`h1`) |

---

## 3. Spacing & Layout Grid

- **Spacing Scale**: `4px` (`--spacing-xxs`), `8px` (`xs`), `12px` (`sm`), `16px` (`md`), `24px` (`lg`), `32px` (`xl`), `48px` (`xxl`), `64px` (`3xl`).
- **Max Container Width**: `--container-max: 1240px`, `--container-padding: 1.5rem`.
- **Homepage Asymmetric Grid**: `.home-workspace-grid` splits into `minmax(0, 1fr)` (editorial main flow) and `340px` (`Important Notices` sticky right rail) on viewports `> 1024px`, collapsing gracefully to a single vertical flow on tablets and phones.
- **Section Variety**: Alternates between clean borderless editorial prose, subtle warm sandalwood bands (`.section-band`), hairline-divided lists (`.editorial-list`), vertical chronological spine timelines (`.editorial-timeline`), and structured action strips rather than enclosing every element inside heavy cards.

---

## 4. Standardized Components & Icons

- **Minimal SVG Iconography (`components/Icons.js`)**: Clean `1.5px`-stroke line icons used sparingly for functional navigation/metadata cues (calendar dates, location pin, pinned notice indicator, search, filter, close). No decorative emojis before text.
- **Buttons**: Minimum `44px` touch target height on interactive controls on mobile and primary action rows, consistent `--radius-sm` (`6px`), gold focus ring (`2px solid var(--accent)`).
- **Badges & Priority Indicators**: Always pair semantic colour with explicit text labels (`Pinned`, `Urgent`, `Important`, `General`) so information is never conveyed by colour alone.
- **Modals**: Internally scrollable (`max-height: 90vh`), Escape-key dismissible, ARIA `role="dialog"`, `aria-modal="true"`, clear close button (`>= 44x44px`).

---

## 5. Responsive Breakpoints & Accessibility (WCAG 2.2 AA)

- **Breakpoints**: `1024px` (sidebar collapse / single-column home rail), `900px` (2-up grids), `768px` (mobile navigation drawer & stacked headers), `640px` (compact single-column stacks).
- **Accessibility**:
  - `prefers-reduced-motion: reduce` disables hover translations and pulse animations.
  - Supports text zoom up to `200%` without overlapping or clipped controls.
  - Logical heading hierarchy (`h1` -> `h2` -> `h3` -> `h4`), keyboard-accessible list items (`tabIndex="0"`, `Enter`/`Space` activation), and skip link (`#main-content`).
