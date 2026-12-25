---
version: alpha
name: Cloudflare
description: Modern enterprise design with vivid orange actions, clear
  typography and generous whitespace.
colors:
  primary: "#ff5e1f"
  primary-hover: "#ff7038"
  primary-muted: "#bf4c14"
  on-primary: "#ffffff"
  dark-accent: "#d63c01"
  on-accent: "#1f1f1f"
  secondary: "#0a95ff"
  secondary-subtle: "#0a95ff1a"
  on-secondary: "#ffffff"
  tertiary: "#00bd7d"
  tertiary-subtle: "#00bd7d1a"
  surface: "#ffffff"
  surface-subtle: "#fdfdfc"
  surface-tinted: "#f9f7f6"
  surface-muted: "#f5f5f5"
  surface-sidebar: "#fafafa"
  on-surface: "#262626"
  on-surface-secondary: "#707070"
  on-surface-tertiary: "#737373"
  border: "#e5e5e5"
  border-subtle: "#f0f0f0"
  border-medium: "#cccccc"
  error: "#b52831"
  error-subtle: "#b528311a"
  success: "#00c758"
  success-subtle: "#00bd7d1a"
  warning: "#f99c00"
  info: "#0a95ff"
  selection-bg: "#ffe9e0"
  selection-text: "#c33d08"
  compute: "#0a95ff"
  storage: "#ee0ddb"
  ai: "#00bd7d"
  media: "#9616ff"
  security: "#b52831"
  sase: "#0d9488"
  node-bg: "#fffbf5"
  node-border: "#e9d1bb"
  node-accent: "#ff5315"
typography:
  headline-display:
    fontFamily: STK Bureau Sans
    fontFallback: DM Sans
    fontSize: 3.5rem
    fontWeight: "500"
    lineHeight: 0.99
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: STK Bureau Sans
    fontFallback: DM Sans
    fontSize: 3rem
    fontWeight: "500"
    lineHeight: 1
    letterSpacing: -0.025em
  headline-md:
    fontFamily: STK Bureau Sans
    fontFallback: DM Sans
    fontSize: 2rem
    fontWeight: "500"
    lineHeight: 1
    letterSpacing: -0.025em
  headline-sm:
    fontFamily: STK Bureau Sans
    fontFallback: DM Sans
    fontSize: 1.3rem
    fontWeight: "400"
    lineHeight: 1.2
    letterSpacing: -0.025em
  title:
    fontFamily: STK Bureau Sans
    fontFallback: DM Sans
    fontSize: 1.125rem
    fontWeight: "500"
    lineHeight: 1.2
    letterSpacing: -0.025em
  body-lg:
    fontFamily: STK Bureau Sans
    fontFallback: DM Sans
    fontSize: 1.2rem
    fontWeight: "400"
    lineHeight: 1.5
    letterSpacing: -0.0025em
  body-md:
    fontFamily: STK Bureau Sans
    fontFallback: DM Sans
    fontSize: 1rem
    fontWeight: "400"
    lineHeight: 1.2
    letterSpacing: -0.0025em
  body-sm:
    fontFamily: STK Bureau Sans
    fontFallback: DM Sans
    fontSize: 0.875rem
    fontWeight: "400"
    lineHeight: 1.15
    letterSpacing: -0.01em
  label-lg:
    fontFamily: STK Bureau Sans
    fontFallback: DM Sans
    fontSize: 1rem
    fontWeight: "500"
    lineHeight: 1.5
    letterSpacing: 0em
  label-md:
    fontFamily: STK Bureau Sans
    fontFallback: DM Sans
    fontSize: 0.875rem
    fontWeight: "500"
    lineHeight: 1.5
    letterSpacing: 0em
  label-sm:
    fontFamily: STK Bureau Sans
    fontFallback: DM Sans
    fontSize: 0.8125rem
    fontWeight: "500"
    lineHeight: 1.5
    letterSpacing: 0em
  code:
    fontFamily: Apercu Mono Pro
    fontFallback: JetBrains Mono
    fontSize: 0.85em
    fontWeight: "500"
    lineHeight: 1.3
    letterSpacing: 0em
rounded:
  none: 0px
  sm: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  2xl: 1rem
  3xl: 1.5rem
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  gutter: 24px
  margin: 24px
shadows:
  sm: 0 1px 2px 0 rgba(0,0,0,0.05)
  md: 0 2px 12px 0 rgba(0,0,0,0.08)
  lg: 1px 6px 6px 0 rgba(255,255,255,0.2) inset, 0 0 0px 0 rgba(255,255,255,0.35)
    inset, 0 4px 12px 0 rgba(0,0,0,0.02), 0 2px 12px 0 rgba(0,0,0,0.03)
  xl: 0 20px 40px -8px rgba(0,0,0,0.12)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.full}"
    padding: 6px 12px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.full}"
    padding: 12px 24px
  button-secondary-hover:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
  button-ghost:
    backgroundColor: transparent
    textColor: "{colors.on-surface-secondary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.lg}"
    padding: 16px 12px
  button-ghost-focus:
    backgroundColor: transparent
    textColor: "{colors.primary}"
  nav-link:
    backgroundColor: transparent
    textColor: "{colors.on-surface}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    padding: 6px 12px
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.xl}"
  card-node:
    backgroundColor: "{colors.node-bg}"
    rounded: "{rounded.lg}"
  input-field:
    backgroundColor: transparent
    textColor: "{colors.on-surface}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.none}"
    padding: unset
  badge-compute:
    backgroundColor: "{colors.secondary-subtle}"
    textColor: "{colors.compute}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
  badge-ai:
    backgroundColor: "{colors.tertiary-subtle}"
    textColor: "{colors.tertiary}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
  badge-security:
    backgroundColor: "{colors.error-subtle}"
    textColor: "{colors.error}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
---

# ReadMor Design System

Based on the Cloudflare-inspired **DESIGN.md** provided by the project owner:
- **Primary (Orange):** `#ff5e1f` (`--color-primary`), hover `#ff7038`
- **Secondary (Blue / DB cache):** `#0a95ff`
- **Tertiary (Green / AI):** `#00bd7d`
- **Surfaces (Light):** `#ffffff`, `#fdfdfc`, `#f9f7f6`, `#f5f5f5`
- **Foreground (Light):** `#262626`, secondary `#707070`, subtle `#737373`
- **Borders (Light):** `#e5e5e5`, subtle `#f0f0f0`, medium `#cccccc`
- **Typography:** `DM Sans` (display/UI/body fallback for STK Bureau Sans) + `JetBrains Mono` (code/logs fallback for Apercu Mono Pro)
- **Shape signature:** `rounded-full` pill primary/secondary CTAs, `rounded-xl` cards

## Layout and typography

Keep the reader focused on the word and its meaning. Center pages within 56rem, with 24px mobile margins and column gutters. Use a 4px base unit, an 8px rhythm and 24–32px between sections. Allow long translations and Indic scripts to wrap naturally.

Use STK Bureau Sans when installed and load DM Sans for the interface. Reserve Apercu Mono Pro and JetBrains Mono for technical output and configuration. Use weights 400, 500 and 700 only. Keep display headings at 500 with tight tracking. Scale headings down on narrow screens.

## Color and interaction

Use orange for primary actions, hover borders and visible keyboard focus. Use muted orange for links on white. Check contrast on tinted backgrounds. Secondary text and metadata use on-surface-secondary. Keep warm and cool recessed surfaces in separate sections.

Use blue badges for database results and green badges for AI results. Include the source in text. Reserve other category colors for their respective product icons, headings and badges. Use error for failures, warning for cautions and success for healthy states.

## Components and elevation

- Keep both action button styles fully rounded. Compact toolbars may reduce padding. Use transparent navigation links with 6px corners.
- Let the surrounding search card frame the transparent input. Give standalone fields a thin border and 6px corners. Checked controls use secondary blue.
- Use medium shadows for cards and small shadows for chips. Reserve the inset large shadow for showcases and the extra-large shadow for overlays. Transition interactive shadows over 100ms with ease-in-out.
- Use warm node backgrounds and node borders for diagrams. Keep raw tables and code blocks square.

The light palette is defined above. ReadMor retains its dark mode through CSS variable overrides in src/app/globals.css. Tailwind maps the shared RGB channels to utilities in tailwind.config.ts.
