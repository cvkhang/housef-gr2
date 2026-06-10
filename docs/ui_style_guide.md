# Housef — UI Style Reference

> Extracted from live codebase. Use this as the single source of truth when building new UI components.
> Last updated: 2026-04-19

---

## 1. Color Tokens (from `index.css` @theme)

### Surfaces (dark theme — layered from darkest to lightest)
| Token | Hex | Usage |
|---|---|---|
| `surface-container-lowest` | `#000000` | Deepest background |
| `surface` / `surface-dim` | `#0e0e0e` | Base page background |
| `surface-container-low` | `#131313` | Card backgrounds, panels |
| `surface-container` | `#191a1a` | Secondary panels, hover states |
| `surface-container-high` | `#1f2020` | Elevated elements, column headers |
| `surface-container-highest` | `#252626` | Highest elevation, input fields |
| `surface-bright` | `#2b2c2c` | Bright surface accent |

### Text
| Token | Hex | Usage |
|---|---|---|
| `on-surface` | `#e7e5e5` | Primary text |
| `on-surface-variant` | `#acabab` | Secondary/muted text |

### Accent — Primary (Gold)
| Token | Hex | Usage |
|---|---|---|
| `primary` | `#e1c299` | Primary accent, active states, CTA |
| `primary-dim` | `#d2b48c` | Hover variant of primary |
| `on-primary` | `#513d1e` | Text on primary bg |
| `primary-container` | `#584324` | Primary container bg |
| `on-primary-container` | `#ebcba2` | Text on primary container |

### Accent — Error (Red)
| Token | Hex | Usage |
|---|---|---|
| `error` | `#ee7d77` | Error text, overdue indicators |
| `error-dim` | `#bb5551` | Muted error |
| `error-container` | `#7f2927` | Error container bg |
| `on-error` | `#490106` | Text on error bg |

### Borders
| Token | Hex | Usage |
|---|---|---|
| `outline-variant` | `#474848` | Subtle borders (usually at /10 opacity) |
| `outline` | `#757575` | Standard borders, axis lines |

---

## 2. Typography

| Font | Usage |
|---|---|
| **Manrope** | Display, headlines, body default (set on `<body>`) |
| **Inter** | Data-heavy areas where legibility is critical |

### Common Text Patterns
| Pattern | Classes | Used in |
|---|---|---|
| Section header | `text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-[0.2em]` | ProjectDetail info cards |
| Chart title | `text-[0.6875rem] uppercase tracking-[0.2em] font-black text-on-surface` | BurndownChart, GanttChart |
| Chart subtitle | `text-[10px] text-on-surface-variant uppercase tracking-widest` | BurndownChart |
| Badge/label | `text-[10px] font-bold uppercase tracking-widest` | Badge, KanbanColumn count |
| Legend item | `text-[9px] uppercase tracking-widest font-bold text-on-surface-variant` | BurndownChart, GanttChart |
| Card body text | `text-sm text-on-surface` | ProjectDetail |
| Small metadata | `text-[11px] font-medium text-on-surface/90` | GanttChart rows, TaskCard |

---

## 3. Task Status Colors

Used consistently across KanbanBoard, SortableTaskCard, Badge, and GanttChart:

| Status | Bar Color | Text Class | Semantic Source |
|---|---|---|---|
| `TODO` | `#474848` | `text-on-surface-variant` | Neutral — outline-variant hex |
| `IN_PROGRESS` | `#e1c299` | `text-primary` | Primary gold accent |
| `PENDING_REVIEW` | `#f59e0b` | `text-on-surface` | Amber — distinct from primary|
| `DONE` | `#34d399` | `text-emerald-400` | Emerald — Badge `success` variant |
| `CANCELLED` | `#252626` | `text-on-surface-variant` | Muted surface-container-highest |
| Overdue | `#ee7d77` | `text-error` | Error token |

### Priority Colors (from SortableTaskCard)
| Priority | Classes |
|---|---|
| `URGENT` | `bg-error/20 text-error` |
| `HIGH` | `bg-error/10 text-error` |
| `MEDIUM` | `bg-primary/20 text-primary` |
| `LOW` | `bg-outline-variant/20 text-on-surface-variant` |

---

## 4. Component Patterns

### Card (base container)
```
bg-surface-container-low p-6 border border-outline-variant/10
```
Hover variant adds: `hover:bg-surface-container-high bezier-transition group cursor-pointer`

### Badge
```
inline-flex items-center px-2 py-1 text-[10px] font-bold uppercase tracking-widest
```
Variants:
- `default`: `bg-surface-container-highest text-on-surface`
- `primary`: `bg-primary/20 text-primary border border-primary/20`
- `error`: `bg-error/10 text-error border border-error/10`
- `success`: `bg-emerald-500/10 text-emerald-400 border border-emerald-500/20`

### Chart Tooltip (from BurndownChart)
```js
{
  backgroundColor: '#131313',     // surface-container-low
  border: '1px solid #474848',    // outline-variant
  borderRadius: '0px',            // no rounding
  padding: '12px',
  color: '#e7e5e5',               // on-surface
}
```
Label: `text-[10px] uppercase tracking-widest text-on-surface-variant`
Value: `text-xs font-bold text-on-surface`

### Kanban Column
```
bg-surface-container-high/80 rounded-xl outline outline-1 outline-outline-variant/10 shadow-sm
```
Header: `text-[11px] font-bold uppercase tracking-widest`

### Button (primary CTA)
```
bg-primary text-on-primary px-6 py-3 text-xs font-bold uppercase tracking-widest hover:brightness-110
```

---

## 5. Layout Rules

- **The "No-Line" Rule:** Prefer background shifts and spacing over 1px borders. When borders are needed, use `border-outline-variant/10` (very subtle).
- **Tonal Layering:** Depth via ambient shadow `shadow-sm` or `0 20px 40px rgba(44, 52, 55, 0.06)`.
- **Transitions:** Use `bezier-transition` (0.6s cubic-bezier) for layout transitions, `transition-colors` for hover states.
- **Scrollbar:** Custom 4px scrollbar via `::-webkit-scrollbar` in `index.css`.

---

## 6. Do / Don't

| Do | Don't |
|---|---|
| Use CSS variable tokens from `index.css` | Hardcode random hex colors |
| Match tooltip style to BurndownChart's `TOOLTIP_STYLE` | Use glassmorphism or rounded-lg for tooltips |
| Use emerald for "success/done" states | Use generic green (#22c55e) |
| Use `text-[10px] font-bold uppercase tracking-widest` for labels | Use default font sizes without tracking |
| Use `border border-outline-variant/10` for containers | Use visible solid borders |
| Keep bar color indicators as flat rectangles | Use rounded-full circles for bar legend |
