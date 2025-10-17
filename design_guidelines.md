# PlotCRM Design Guidelines

## Design Approach: Material Design with Modern SaaS Influence

**Selected Approach:** Design System (Material Design) with inspiration from modern real estate and CRM platforms like HubSpot, Salesforce, and Notion's clean data presentation.

**Rationale:** PlotCRM is a data-heavy, enterprise application requiring excellent information architecture, clear data visualization, and efficient workflows. Material Design provides robust patterns for tables, forms, and dashboards while maintaining visual appeal.

**Key Principles:**
- **Clarity First:** Information hierarchy drives every design decision
- **Efficient Workflows:** Minimize clicks, maximize productivity
- **Data Confidence:** Clear visual feedback for all actions and states
- **Professional Trust:** Enterprise-grade aesthetics for real estate business

---

## Core Design Elements

### A. Color Palette

**Light Mode:**
- **Primary:** 211 85% 45% (Professional blue - trust and stability)
- **Primary Hover/Active:** 211 85% 38%
- **Secondary:** 211 25% 35% (Muted blue-grey for secondary actions)
- **Success:** 142 71% 45% (Booking confirmations, payments received)
- **Warning:** 38 92% 50% (Pending payments, follow-ups due)
- **Error:** 0 84% 60% (Failed actions, overdue payments)
- **Background:** 0 0% 98%
- **Surface:** 0 0% 100%
- **Border:** 214 20% 88%
- **Text Primary:** 222 47% 11%
- **Text Secondary:** 215 16% 47%

**Dark Mode:**
- **Primary:** 211 85% 55%
- **Primary Hover/Active:** 211 85% 48%
- **Secondary:** 211 20% 60%
- **Success:** 142 71% 55%
- **Warning:** 38 92% 60%
- **Error:** 0 84% 70%
- **Background:** 222 47% 7%
- **Surface:** 217 33% 12%
- **Border:** 217 20% 20%
- **Text Primary:** 210 40% 98%
- **Text Secondary:** 215 20% 65%

### B. Typography

**Font Stack:**
- **Primary:** 'Inter' via Google Fonts CDN (modern, excellent readability for data)
- **Monospace:** 'JetBrains Mono' for IDs, numbers, codes

**Hierarchy:**
- **Page Titles:** text-3xl (30px) font-semibold
- **Section Headers:** text-xl (20px) font-semibold
- **Card Headers:** text-lg (18px) font-medium
- **Body Text:** text-base (16px) font-normal
- **Table Data:** text-sm (14px) font-normal
- **Captions/Meta:** text-xs (12px) font-normal text-secondary
- **Numbers/Metrics:** text-2xl-4xl font-bold (dashboard stats)

### C. Layout System

**Spacing Primitives:** Use Tailwind units of **2, 4, 6, 8, 12, 16** (e.g., p-4, m-6, gap-8, py-12)

**Grid Structure:**
- **Dashboard:** 12-column grid with responsive breakpoints
- **Forms:** 2-column on desktop (md:grid-cols-2), single column mobile
- **Tables:** Full-width with horizontal scroll on mobile
- **Cards:** Grid with 1/2/3 columns (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)

**Container Widths:**
- **Max Content:** max-w-7xl mx-auto px-4 sm:px-6 lg:px-8
- **Full Dashboard:** w-full with sidebar navigation

### D. Component Library

**Navigation:**
- **Sidebar (Desktop):** Fixed left sidebar, 256px width, collapsible to icon-only (64px)
- **Top Bar:** Sticky header with breadcrumbs, search, notifications, user profile
- **Mobile:** Bottom navigation bar with key actions

**Dashboard Components:**
- **Stat Cards:** Clean white/dark surface cards with large numbers, icons, trend indicators (↑↓)
- **Charts:** Use Recharts with primary color scheme, subtle grid lines, clear legends
- **Recent Activity:** Timeline-style list with icons and timestamps

**Data Tables:**
- **Design:** Bordered table with alternating row colors (zebra striping)
- **Headers:** Sticky, sortable with arrow indicators, filter icons
- **Actions:** Row-level action buttons (view/edit/delete) in rightmost column
- **Pagination:** Bottom-aligned with page size selector
- **Empty States:** Centered illustration + message + CTA button

**Forms:**
- **Layout:** Grouped sections with clear labels above inputs
- **Inputs:** Rounded-lg borders, focus ring in primary color, clear error states
- **File Upload:** Drag-drop zone with preview for KYC documents
- **Select/Dropdown:** Custom styled with Heroicons for arrows
- **Date Pickers:** Material Design inspired inline calendar

**Cards & Panels:**
- **Project Cards:** Image thumbnail + title + key metrics + status badge
- **Lead Cards:** Avatar/initials + name + status pill + last contact date
- **Booking Cards:** Customer info + plot details + payment progress bar

**Buttons:**
- **Primary:** Filled with primary color, rounded-lg, px-6 py-2.5
- **Secondary:** Outlined with border-2, same padding
- **Ghost:** Text-only with hover background
- **Icon Buttons:** Square p-2 with rounded-lg hover state
- **Sizes:** sm (py-1.5 px-4), md (py-2.5 px-6), lg (py-3 px-8)

**Badges & Status:**
- **Lead Status:** Rounded-full pills with distinct colors per stage
  - New: blue, Contacted: purple, Site Visit: orange, Negotiation: amber, Closed: green
- **Plot Status:** Available (green), Booked (yellow), Sold (red)
- **Payment Status:** Paid (green), Partial (orange), Pending (red)

**Modals & Dialogs:**
- **Overlay:** backdrop-blur-sm with semi-transparent background
- **Container:** Centered, max-w-2xl, rounded-xl shadow-2xl
- **Close:** Top-right X button with hover effect

**Search & Filters:**
- **Global Search:** Top bar with cmd+k shortcut, instant results dropdown
- **Filters:** Collapsible sidebar panel with checkboxes, date ranges, price sliders

### E. Icons

**Library:** Heroicons (via CDN) - outline for general UI, solid for active/selected states

**Usage:**
- **Navigation:** 24px icons with text labels
- **Cards/Headers:** 20px inline with titles
- **Buttons:** 16px-20px based on button size
- **Status Indicators:** 16px with colored backgrounds

### F. Animations

**Minimal & Purposeful:**
- **Page Transitions:** Subtle fade-in (200ms) for content loads
- **Hover States:** Scale to 1.02 on card hover, color transitions (150ms)
- **Loading:** Spinner or skeleton screens, no elaborate animations
- **Toast Notifications:** Slide-in from top-right with auto-dismiss

---

## Module-Specific Design Notes

**Dashboard:** 
- Hero stats row with 4 key metrics (Leads, Plots, Sales, Payments)
- 2-column chart layout (Sales trend + Lead funnel)
- Recent activity feed in right sidebar

**Lead Management:**
- Kanban board view option with drag-drop between status columns
- List view with advanced filtering and bulk actions

**Plot Management:**
- Visual plot layout with clickable SVG/image map (future enhancement)
- Grid view showing plot cards with availability status

**Booking & Payments:**
- Step-by-step wizard for new bookings
- Payment timeline showing all transactions with balance calculation

**Reports:**
- Filter panel on left, results/charts on right
- Export buttons (CSV/PDF) prominent in header

---

## Images

**Dashboard Hero:** Optional subtle background pattern or abstract real estate imagery (buildings/plots) at 20% opacity behind stats

**Empty States:** Custom illustrations for "No leads yet", "No plots available" - simple line art style in primary color

**Plot Layouts:** User-uploaded project layout images displayed in lightbox gallery

**KYC Documents:** Thumbnail previews with download/view options

**No large hero image required** - This is a utility application focused on data and functionality over marketing aesthetics.