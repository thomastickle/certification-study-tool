# Development and delivery

## Purpose

Keep the supported development, build, test and Docker workflows reproducible
using the same application boundaries as the delivered server.

## Requirements

### Requirement: Separate type checking, server emit and frontend build

Development SHALL support the Node 24 engine range declared in `package.json`.
Native TypeScript 7 SHALL type-check the project. TypeScript 6 SHALL provide
the JavaScript API for ESLint and decorator-capable server emit. The server
build SHALL emit ESM with rewritten relative imports and copy the bank schema.
Vite SHALL build the browser assets separately.

#### Scenario: Build and start a production checkout

- **WHEN** the project is built and started with production configuration and prepared storage
- **THEN** the compiled Nest server serves the built React frontend and its APIs without a Vite process

### Requirement: Own the development processes and recover watched changes

Development SHALL run the compiled backend on an ephemeral loopback listener
and stock Vite in a public-facing child with the configured origin and API/auth
proxy. Readiness SHALL wait for both. Frontend hot reload SHALL be Vite-owned;
watched backend, shared or schema changes SHALL trigger the outer rebuild and
restart. A failed generation SHALL release owned processes and leave the outer
supervisor waiting for a watched change.

#### Scenario: Fix a backend build failure

- **WHEN** a developer corrects a failed build by changing a watched file
- **THEN** the existing supervisor builds and starts a fresh generation

### Requirement: Test production boundaries with synthetic data

The check pipeline SHALL run formatting, lint, tests and the production build.
Tests SHALL include native TypeScript helpers and compiled Nest integration
tests using synthetic inputs. Docker delivery SHALL package only runtime
dependencies, compiled server, bank schema and static assets, and use externally
prepared storage. CI SHALL exercise the packaged app with a fresh prepared
volume and a Keycloak-backed smoke check.

#### Scenario: Run the Docker smoke path

- **WHEN** CI builds the image and prepares a fresh volume through external administration
- **THEN** the packaged server starts from that volume and serves health, frontend and authenticated study traffic

### Requirement: Keep CI dependency updates reviewable

CI SHALL use pinned action revisions and the exact Node version in `.nvmrc`.
The Docker base image SHALL match that version, within the engine range in
`package.json`. Dependabot SHALL group GitHub Actions updates on its weekly
schedule. The same build and smoke workflow SHALL run on proposed changes.

#### Scenario: A grouped GitHub Actions update opens a pull request

- **WHEN** Dependabot proposes new action revisions
- **THEN** the pull request runs Check and build and the Docker build and smoke test
