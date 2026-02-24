# Gravity Claw --- Frontend Architecture Specification

## Complete UI System Design, Structure, and Interaction Model

This document defines the full frontend architecture of Gravity Claw,
including layout system, component hierarchy, navigation logic, state
management, design tokens, authentication flow, dashboard structure,
responsive strategy, and UX error handling.

This is an implementation-grade specification.

------------------------------------------------------------------------

# 1. Frontend Technology Stack

Framework: - Next.js (App Router) - React 18+ - TypeScript (strict mode)

State Management: - Zustand (global runtime state) - React Query (server
state caching) - Context API (UI-scoped state)

UI Libraries: - TailwindCSS (utility styling) - Radix UI (accessible
primitives) - D3 (Canvas graph rendering) - xterm.js (Terminal emulator)

Communication: - REST API for mutations and queries - WebSocket for
real-time event streaming

------------------------------------------------------------------------

# 2. Folder Structure

    app/
      layout.tsx
      page.tsx
      dashboard/
      agents/
      agency/
      teams/
      canvas/
      providers/
      settings/
      feed/
      auth/

    src/
      ui/
        components/
          layout/
          navigation/
          dashboard/
          agents/
          agency/
          teams/
          canvas/
          live-feed/
          browser/
          terminal/
          modals/
          forms/
          common/
        hooks/
        stores/
        utils/
        theme/

Naming Conventions: - Components: PascalCase.tsx - Hooks:
useSomething.ts - Stores: something.store.ts - Utils: camelCase.ts -
Pages: kebab-case route folders

------------------------------------------------------------------------

# 3. Layout System

## 3.1 Root Layout

Three-panel adaptive layout:

Sidebar (collapsible) Main Content Optional Right Panel (contextual)

Sidebar contains: - Dashboard - Agents - Agencies - Canvas - Feed -
Providers - Settings

Layout Features: - Persistent sidebar collapse state - Dark/light theme
toggle - Top status bar (connected providers, system health)

------------------------------------------------------------------------

# 4. Component Tree Overview

App └── RootLayout ├── Sidebar │ ├── NavItem │ └── WorkspaceSwitcher ├──
TopBar │ ├── ProviderStatusWidget │ ├── GlobalPauseToggle │ └── UserMenu
└── PageContainer ├── DashboardPage ├── AgentsPage ├── AgencyPage ├──
CanvasPage ├── FeedPage ├── ProvidersPage └── SettingsPage

------------------------------------------------------------------------

# 5. Navigation Logic

Navigation handled via Next.js App Router.

Rules: - Workspace ID stored in route segment. - Agent ID nested under
workspace. - Agency/team nested under workspace.

Example routes:

/dashboard /agents /agents/{agentId} /agency /agency/{agencyId}
/agency/{agencyId}/team/{teamId} /canvas /feed /providers

Navigation State: - Current workspace stored in Zustand store. - Route
change triggers data refetch.

------------------------------------------------------------------------

# 6. State Management

## 6.1 Global Store (Zustand)

Stores: - workspaceStore - agentStore - providerStore - liveFeedStore -
uiStore (modals, sidebar state) - authStore

Example:

workspaceStore: - currentWorkspaceId - setWorkspace()

agentStore: - activeAgentId - agents list - spawnAgent() -
terminateAgent()

liveFeedStore: - events array - filters - pause/resume state

## 6.2 Server State (React Query)

-   Conversations
-   Agents list
-   Memory entries
-   Terminal history
-   Provider status

------------------------------------------------------------------------

# 7. Page Hierarchy

## 7.1 Dashboard Page

Sections: - System Health Overview - Connected Providers - Active Agents
Summary - Token Usage Graph - Recent Activity Snapshot

## 7.2 Agents Page

-   Agent Grid View
-   Spawn Agent Button
-   Agent Detail Drawer
-   Tabs:
    -   Chat
    -   Filesystem
    -   Terminal
    -   Browser
    -   Memory
    -   Settings

## 7.3 Agency Page

-   Agency List View
-   Create Agency Modal
-   Agency Detail View
    -   Team Grid
    -   Agency Task Board
    -   Agency Feed

## 7.4 Canvas Page

Three Panels: - Agent Grid - D3 Graph - Live Feed Sidebar

## 7.5 Feed Page

Full-screen virtualized live feed with filters.

## 7.6 Providers Page

-   Provider Cards
-   OAuth Connection Section
-   API Key Input
-   Model Selection
-   Token Usage Stats

------------------------------------------------------------------------

# 8. Modals

Global modal system controlled via uiStore.

Modal Types: - ConfirmToolExecutionModal - CreateAgentModal -
CreateAgencyModal - ProviderOAuthModal - ClearBrowserSessionModal -
DeleteWorkspaceModal - ForgeReviewModal

Modal Behavior: - Accessible (aria attributes) - ESC to close -
Confirmation modals require explicit typing for destructive actions

------------------------------------------------------------------------

# 9. Authentication Flow

Local-first token-based auth.

Flow:

1.  On first launch, backend generates AUTH_TOKEN.
2.  Login page prompts user to enter token.
3.  Token stored in localStorage.
4.  All API calls include Authorization header.
5.  WebSocket connection validates token.

------------------------------------------------------------------------

# 10. User Dashboard Structure

Dashboard sections:

System Status: - Active agents count - Provider health - Memory size -
CPU/memory usage

Activity: - Latest 10 live feed events

Quick Actions: - Spawn agent - Create agency - Open canvas

------------------------------------------------------------------------

# 11. Error Handling UX

Error Types: - API failure - Provider failure - Tool execution failure -
Network disconnect - OAuth failure

UX Strategy: - Toast notifications for minor issues - Inline error
banners for page-level failures - Retry buttons for provider or network
errors - WebSocket reconnect with exponential backoff - Visual indicator
for degraded mode

------------------------------------------------------------------------

# 12. Responsive Strategy

Breakpoints:

-   Desktop (\>= 1280px): full 3-panel layout
-   Tablet (768px -- 1279px): collapsible sidebar, feed overlay
-   Mobile (\< 768px): stacked layout, bottom navigation

Canvas on mobile: - Graph collapses to list mode - Live feed full-screen
toggle

Terminal on mobile: - limited functionality, read-only recommended

------------------------------------------------------------------------

# 13. Design System Tokens

Theme Tokens:

Colors: - Primary: #00C2FF - Background: #0B0F14 - Surface: #111827 -
Success: #10B981 - Warning: #F59E0B - Danger: #EF4444

Spacing: - 4px grid system

Radius: - 8px default - 16px large containers

Typography: - Font: Inter - Headings: semibold - Body: regular

Motion: - 200ms ease transitions - 150ms hover effects

------------------------------------------------------------------------

# 14. UI Interaction Flows

Spawn Agent Flow: User clicks Spawn Agent → Open CreateAgentModal →
Submit form → POST /api/agents → Update agentStore → Navigate to agent
detail

Tool Confirmation Flow: Agent requests high-risk tool → WebSocket event
tool.confirmation.required → Show ConfirmToolExecutionModal → User
approves → Tool executes

Provider OAuth Flow: User clicks Connect → POST
/api/providers/auth/google/initiate → Redirect to OAuth URL → Poll
status endpoint → Update providerStore on success

------------------------------------------------------------------------

# 15. Accessibility and UX Rules

-   All buttons keyboard accessible
-   Focus trap in modals
-   High contrast mode option
-   Screen-reader labels for dynamic elements
-   Live feed aria-live region

------------------------------------------------------------------------

# 16. Performance Strategy

-   Virtualized lists for feed and logs
-   Memoized heavy components
-   Suspense boundaries for data loading
-   Lazy load heavy modules (D3, xterm.js)

------------------------------------------------------------------------

# 17. Frontend-Backend Contract Rules

-   No frontend mutation without backend confirmation
-   All API responses validated with zod schemas
-   Strict typing for WebSocket event payloads
-   Centralized API client wrapper

------------------------------------------------------------------------

# End of Frontend Architecture Specification
