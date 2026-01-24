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

## Setup

### Prerequisites

- Node.js LTS recommended
- Angular CLI optional (project uses `ng` scripts)

### Install

```bash
npm install
```
