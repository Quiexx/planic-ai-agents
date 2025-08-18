# UI Kit (Tailwind)

## AppShell
- Regions: Header, Sidebar, Content, RightPanel
- Header: title, route tabs, actions (ThemeSwitch)
- Sidebar: nav items
- A11y: `role="banner"` (Header), `role="navigation"` (Sidebar), `role="main"` (Content), `aria-live="polite"` for inline feedback
- Keyboard: `Tab` cycles focus regions Header → Sidebar → Content → RightPanel; `F6` jumps between major regions

## ThemeSwitch
- Toggles `data-theme` between `light` and `dark`
- Persists to localStorage
- Props: none
- A11y: `role="switch"`, `aria-checked` reflects current theme; accessible label "Toggle theme"
- Keyboard: `Space/Enter` toggles

## Gantt components
- WorkListItem(ref: string, title: string, level: 0|1|2, assigneeName?: string, status: 'planned'|'in_progress'|'done', selected: boolean)
  - A11y: `role="treeitem"`, `aria-level` = level+1, `aria-selected`
  - Keyboard: `ArrowUp/ArrowDown` move selection; `ArrowLeft/ArrowRight` collapse/expand on epics; `Enter` open Info Panel
- GanttTimeline(zoom: 'day'|'week'|'month', startDate: Date, endDate: Date)
  - Renders MonthHeader + DayHeader
  - A11y: headers with `role="columnheader"`; current day has `aria-current="date"`
  - Keyboard: `+/-` change zoom; `Shift+ArrowLeft/Right` shift range by 1 unit
- GanttBar(startDay: number, minDays: number, bufferDays: number, status: 'planned'|'in_progress'|'done', selected: boolean)
  - States: clamped-left, normal, selected, hover
  - A11y: `role="gridcell"` with `aria-describedby` pointing to dates and assignee; `aria-selected` when selected
  - Keyboard: `Enter` focuses bar from list; `Escape` returns focus to list
- DependencyArrow(fromRow: number, toRow: number, fromX: number, toX: number)
  - Style: elbowed, drawn under bars
  - A11y: decorative; `aria-hidden="true"`
- AbsenceLane(assignee: string, days: number[])
  - A11y: `role="row"`; holidays/weekends/absences have `aria-label`

States: loading / empty / error (skeletons on list and timeline; empty with hint; inline error alert)

## Resources components
- ResourceHeader(startDate: Date, endDate: Date)
  - A11y: `role="rowgroup"`; include "From"/"To" labels
- ResourceRow(assigneeName: string, weeklyNormHours: number, minHoursByDay: number[], bufferHoursByDay: number[])
  - Cell variants: normal(min value with optional buf badge) | weekend(🛌 icon only) | holiday(🎉 icon only) | absence(🚫 icon only)
  - Tooltips: on weekend/holiday/absence show tooltip; hours hidden in these cells
  - A11y: grid with `role="grid"`; cells `role="gridcell"` and `aria-label` like "2025-07-04: 6h +2h buffer"
- Legend(items: { icon: string, label: string }[])

States: default / loading / empty / error

## Settings components
- Tabs(values: ['General','Integrations','Reference'], value: string, onChange: (v)=>void)
  - A11y: `role="tablist"`, tabs with `role="tab"`, `aria-selected`, panels with `role="tabpanel"` and `aria-labelledby`
  - Keyboard: `ArrowLeft/Right` switch tabs; `Home/End` jump
- TaigaIntegrationForm(apiUrl: string, login: string, password: string, onSubmit)
  - A11y: labels bound via `for`/`id`; `aria-invalid` on errors
- TeamAvailabilityTable(executors: { login: string, fullName: string, weeklyHours: number }[], onEdit)
  - A11y: `role="table"` with headers; editable cells with `aria-readonly=false`

## Form (Upload)
- Dropzone (prototype only)
  - A11y: `role="button"`, `aria-label="Upload CSV"`, supports keyboard `Space/Enter`

## Feedback
- InlineAlert(kind: 'info'|'warning'|'error'|'success', children)
  - A11y: `role="status"|"alert"` accordingly; `aria-live` polite/assertive

## Tokens in use
- Colors: var(--bg,--surface,--text,--muted,--border,--primary,--success,--warning,--danger)
- Z-index: arrows under bars; bars above arrows
- Radius: 4–8 px
- Motion: ease.standard; duration.normal
- Focus: `outline: 2px solid var(--focus)`; `outline-offset: 2px`
