# UI Kit (Tailwind)

## AppShell
- Regions: Header, Sidebar, Content, RightPanel
- Header: title, route tabs, actions (ThemeSwitch)
- Sidebar: nav items

## ThemeSwitch
- Toggles `data-theme` between `light` and `dark`
- Persists to localStorage

## Gantt
- Left hierarchical list (ref, title, assignee, status badge)
- Timeline header: sticky months row + sticky days row (with weekday abbreviations)
- Bars: min segment (status color), buffer segment (amber, high contrast)
- Today indicator: vertical line
- Absence ticks on bars (red) + Absence lanes below timeline per assignee
- Dependency arrows: elbowed connectors drawn beneath bars
- Selection: row highlight + orange outline on bar

## Resources
- Calendar grid by day with sticky month/day headers
- Cells: background gradient based on min hours only; buffer hours in a small badge
- Weekend/holiday/absence: prominent neutral highlight; tooltip/title
- Legend: text (min/bg, buf badge, grey cells meaning)
- DatePicker: start date input to jump range

## Feedback
- InlineAlert: info / warning / error / success
- Toast (not implemented in proto)

## Form (Upload)
- Dropzone (prototype only), note that real import uses project CSV URLs

## Badges / Tags
- Colors: neutral / success / warning / danger
- Sizes: sm / md
