# Users Directory (Angular 19)

A small Angular 19 (standalone) application that lists users from ReqRes with pagination, user details page, instant header search by ID, in-memory caching, and a global loading bar for pending HTTP requests.

## Features

- Paginated users list from `GET https://reqres.in/api/users?page={page}`
- User details page from `GET https://reqres.in/api/users/{id}`
- Instant header search by user ID (debounced, no button)
- Deterministic navigation:
  - List: `/users?page=N`
  - Details: `/users/:id?page=N` (preserves list page)
- In-memory HTTP caching for GET requests (list pages + single user)
- Global top loading bar driven by HTTP interceptor

---

## Tech Stack

- Angular 19 (standalone, `app.config.ts`)
- RxJS for reactive flows (routing, search)
- SCSS with design tokens + utilities

---

## Architecture & Implementation Approach

### Overall Architecture

The application is built using **Angular 19 standalone components**, with a clear separation of concerns between **pages**, **shared UI**, **core services**, and **infrastructure concerns** (interceptors, caching, loading state).

The URL is treated as the **single source of truth** for navigation state (pagination and selected user), ensuring deterministic behavior and easy deep-linking.

```
src/
├─ app/
│ ├─ core/
│ │ ├─ services/ # API access, domain logic
│ │ ├─ interceptors/ # HTTP caching & loading bar
│ │ └─ models/ # Typed API models
│ │
│ ├─ pages/
│ │ ├─ users-list/ # Paginated users list page
│ │ └─ user-details/ # User details page
│ │
│ ├─ shared/
│ │ ├─ header/ # App header + instant search
│ │ ├─ user-card/ # Reusable user card component
│ │ └─ loading-bar/ # Global top loading indicator
│ │
│ ├─ app.routes.ts # Route configuration
│ └─ app.config.ts # Application providers
│
├─ styles/
│ ├─ tokens.scss # Design tokens (colors, spacing, radius)
│ ├─ utilities.scss # Utility classes
│ └─ base.scss # Base / reset styles
```

---

### Routing Strategy

Routing is explicit and deterministic:

- **Users List**  
  `/users?page=N`

- **User Details**  
  `/users/:id?page=N`

The `page` query parameter is always preserved when navigating from the list to details and back, ensuring consistent UX and predictable browser behavior.

---

### Data Flow & State Management

The application intentionally avoids global state libraries and instead relies on **RxJS streams**:

- `ActivatedRoute` observables (`paramMap`, `queryParamMap`) act as reactive inputs.
- Each page exposes a **single ViewModel stream (`vm$`)** consumed by the template via `AsyncPipe`.
- ViewModels explicitly represent UI states:
  - `loading`
  - `error`
  - `notFound`
  - `data`

This approach:

- Keeps templates simple and declarative
- Avoids manual subscriptions
- Works naturally with `OnPush` change detection

---

### HTTP Layer & Caching

All API requests are handled via a `UsersService`.

An **HTTP caching interceptor** is used to:

- Cache `GET /users?page=N` responses
- Cache `GET /users/:id` responses
- Prevent duplicate network requests during navigation and search

Caching characteristics:

- In-memory only
- Transparent to consumers
- Applied strictly to idempotent GET requests

---

### Global Loading Indicator

A **loading interceptor** tracks active HTTP requests and exposes a shared observable.

A global top loading bar:

- Appears whenever there are pending HTTP requests
- Preserves layout height to avoid content shifts
- Uses a subtle indeterminate animation for better perceived performance

---

### Instant Header Search

The header includes an **instant search by user ID**:

- Debounced input (300ms)
- No submit button
- Numeric ID validation
- Loading, not-found, and error states
- Direct navigation to user details
- Preserves current list page on navigation

Search UX behavior:

- Collapsed by default (icon-only)
- Smoothly expands on interaction
- Closes on blur or outside click

---

### Styling & UI Approach

Styling is implemented using **SCSS** with a small internal design system:

- Design tokens for colors, spacing, radius, and shadows
- Utility classes for common layout patterns
- Skeleton loaders for list and details pages (no layout shift)
- Subtle hover, focus, and motion enhancements
- `prefers-reduced-motion` respected for accessibility

---

### Performance & Best Practices

- `ChangeDetectionStrategy.OnPush` used throughout
- `AsyncPipe` for automatic subscription management
- `shareReplay` applied where appropriate to avoid duplicate HTTP calls
- No unnecessary global state or over-engineering

---

### Trade-offs & Notes

- No external state management library was introduced to keep the solution lightweight.
- Caching is in-memory and resets on page reload, which is sufficient for this scope.
- Search is intentionally limited to **ID-based lookup** to match the API capabilities.

## Setup

### Prerequisites

- Node.js LTS recommended
- Angular CLI optional (project uses `ng` scripts)

### Install

```bash
npm install
```
