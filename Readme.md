# Alumni Social Network Visualization - Design Guidelines

## Design Approach: Material Design System (Data-Focused)
**Rationale**: This is a data-intensive visualization tool requiring clarity, hierarchy, and efficient information display. Material Design's structured approach to data presentation, elevation system, and component library perfectly suits this analytics-focused application.

**Key Principles**:
- Clarity over decoration: Let the network graph be the hero
- Efficient information density without clutter
- Scannable UI with clear visual hierarchy
- Professional, academic aesthetic suitable for institutional use

---

## Layout System

**Primary Layout Structure**: Dashboard-style with persistent controls
- Left Sidebar (280px): Fixed navigation, filters, and controls
- Main Content Area: Flexible graph canvas with floating control panels
- Right Panel (320px, collapsible): Alumni details and form inputs

**Spacing Primitives**: Use Tailwind units: 2, 3, 4, 6, 8, 12, 16
- Component padding: p-4 to p-6
- Section spacing: gap-6 or gap-8
- Card internal spacing: p-4 for compact, p-6 for emphasis
- Icon-to-text spacing: gap-2 or gap-3

---

## Typography Hierarchy

**Font Stack**: 
- Primary: Inter (Google Fonts) - clean, highly readable for data
- Monospace: Fira Code - for enrollment numbers, data fields

**Type Scale**:
- Page Title (H1): text-3xl font-bold (Graph title, "Alumni Network")
- Section Headers (H2): text-xl font-semibold (Filter categories, panel titles)
- Card Titles (H3): text-base font-semibold (Alumni names in tooltips)
- Body Text: text-sm font-normal (Descriptions, labels)
- Data Labels: text-xs font-medium uppercase tracking-wide (Field names)
- Metadata: text-xs (Connection counts, graduation year)

---

## Component Library

### Navigation & Core Structure

**Top Bar** (h-16, fixed):
- Logo/Institution name (left)
- Upload CSV button (prominent, elevated)
- View toggle (Graph/List/Stats)
- User profile (right)

**Left Sidebar** (Filters & Controls):
- Department filter checkboxes (color-coded pills)
- Skills multi-select dropdown
- Location filter
- Employer filter
- Connection range slider
- "Clear All Filters" text button
- Graph layout controls (force strength, spacing)
- Legend panel showing department colors and node size meanings

**Main Graph Canvas**:
- Full-height, flexible width container
- Floating zoom controls (bottom-right): +/-, Reset View, Fullscreen
- Floating stats card (top-right): Total nodes, Total connections, Selected department count
- Background: subtle grid pattern for spatial reference

### Graph Visualization Components

**Nodes**:
- Circular nodes sized by connection count (24px to 56px diameter)
- Department-based color coding (7-8 distinct colors from Material palette)
- Subtle glow effect on hover
- Selected state: stroke ring

**Edges**:
- Thin lines (1-2px) with opacity based on similarity strength
- Animated pulse on hover
- Color matches node color when hovering node

**Tooltips** (on node hover):
- Elevated card (shadow-lg)
- Alumni photo placeholder circle (top, 64px)
- Name (text-lg font-semibold)
- Job title at employer (text-sm)
- Department badge
- Skills as compact chips (3-4 visible, "+X more")
- Connection count with icon
- "View Full Profile" link

### Data Input & Forms

**CSV Upload Zone** (Initial state before data load):
- Center-positioned dashed border card (400px × 280px)
- Upload icon (48px)
- "Drag & drop CSV or click to browse"
- Supported format note (text-xs)
- Sample CSV download link

**Add Alumni Form** (Right panel):
- Sectioned form with clear labels
- Required field indicators (*)
- Input fields: text inputs with floating labels
- Multi-select for skills (tag input style)
- Department dropdown (matches graph colors)
- "Preview Connections" button (shows potential matches before submit)
- "Add to Network" primary button

### Information Display Cards

**Alumni Detail Panel** (appears on node click):
- Sticky header with close button
- Profile section: Avatar, Name, Enrollment number
- Info grid (2 columns):
  - Job Title | Department
  - Employer | Location
  - Graduation Year | Connections count
- Skills section: Chip grid
- Events attended: List items
- LinkedIn/Contact buttons (outlined)
- "Similar Profiles" section below

**Statistics Dashboard** (optional view toggle):
- Metric cards grid (3 columns on desktop):
  - Total Alumni count (large number, trend indicator)
  - Average connections
  - Most common skills (top 5 bar chart)
  - Department distribution (donut chart)
  - Top employers (horizontal bar chart)

### UI Controls & Interactions

**Filter Chips** (Active filters display):
- Small elevated pills with dismiss (×) button
- Appear below top bar when filters active
- Horizontal scrollable if many

**Department Legend**:
- Compact list in left sidebar
- Color dot + Department name
- Node count badge
- Click to isolate department

**Loading States**:
- Skeleton screens for graph area during CSV parse
- Spinner for form submission
- Progress bar for large CSV uploads

---

## Visual Patterns & Behavior

**Graph Interactions**:
- Smooth zoom with mouse wheel
- Drag canvas to pan
- Click-drag nodes to reposition (with physics bounce-back)
- Double-click node to focus (zoom + highlight connections)
- Click empty space to deselect

**Filtering Behavior**:
- Fade out non-matching nodes (opacity: 0.2)
- Highlight matching nodes with subtle pulse
- Show edge count changes in real-time

**Adding New Alumni**:
- Form validates in real-time
- Preview shows connection count prediction
- On submit: animate new node appearing in graph
- Auto-create edges with animation (growing from new node)
- Success toast notification

**Responsive Adaptations**:
- Tablet (768px-1024px): Collapsible sidebar, overlay detail panel
- Mobile (<768px): Bottom sheet for filters, stacked layout, simplified graph controls

---

## Accessibility & Performance

**Accessibility**:
- All interactive elements keyboard navigable
- Focus indicators (ring-2 ring-offset-2)
- ARIA labels for graph nodes
- Alt text for all icons
- Minimum touch target: 44px

**Performance Optimizations**:
- Virtualized rendering for large graphs (>500 nodes)
- Debounced filter updates
- Memoized graph layout calculations
- Canvas rendering for edges (not SVG at scale)

---

## Images

**No images required** for this application. The force-directed graph visualization is the primary visual element. Use:
- University/institution logo (SVG) in top bar
- Avatar placeholders (generic initials-based or Material icons)
- Icon set: Material Icons via CDN for all UI elements (upload, filter, zoom, etc.)

The design emphasizes data clarity and functional beauty through the network visualization itself rather than decorative imagery.