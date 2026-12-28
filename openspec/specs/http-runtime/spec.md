# HTTP runtime and static serving

## Purpose

Serve the browser and API through the Nest application with explicit admission,
request ownership and safe startup and shutdown.

## Requirements

### Requirement: Admit and authorize before consuming study requests

The application SHALL validate the original request target, Host and origin
before routing and use the admitted normalized URL for dispatch. It SHALL accept
plain HTTP origins only on loopback and require HTTPS for remote origins. It SHALL
derive authority from configured origin and verified session, without trusting
forwarding headers. Protected endpoints SHALL authenticate and validate workspace
binding before scoped work or bounded JSON parsing.

#### Scenario: A protected request is denied

- **WHEN** admission or authentication rejects a request
- **THEN** study body parsing and personal database work do not run

### Requirement: Keep public and API response contracts separate

The server SHALL expose dedicated health, session and sign-in entry points, and
return JSON for API and authentication errors with appropriate status and sanitized
messages. Production web serving SHALL support GET and HEAD, root index and
extensionless client routes. Both the build and production startup SHALL reject
asset trees containing hidden entries, symlinks or special files.

#### Scenario: Request a client route or an unsupported API route

- **WHEN** an approved browser requests an extensionless client route, or an authenticated user requests an unknown API route
- **THEN** the client route can receive the SPA shell and the unknown API route receives a JSON 404

### Requirement: Own acquired resources through request completion

One configured runtime SHALL own the reusable application roots. Startup SHALL
finish preparation and recovery before announcing readiness and unwind on
failure. Shutdown SHALL stop admission, unblock partial HTTP input and wait for
owned controller work and scope cleanup before closing the shared roots.

#### Scenario: A connection drops during awaited study work

- **WHEN** a client disconnects while its request still owns study work
- **THEN** the private connection remains valid until the operation settles
- **AND** shutdown waits for request cleanup before closing its roots
