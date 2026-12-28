# Authentication and sessions

## Purpose

Establish verified identities and application roles through a configured OpenID
Connect provider and use local sessions for study requests.

## Requirements

### Requirement: Verify and bind provider identity

Sign-in SHALL use the configured issuer and client, Authorization Code flow
with S256 PKCE, state and nonce, and verified ID tokens. The application SHALL
identify accounts by exact issuer and subject. Login transactions SHALL be
browser-bound, capacity-bounded, valid for ten minutes and single-use. Passwords
stay with the provider, and the application SHALL discard provider tokens.

#### Scenario: A callback is expired, already used or from another browser

- **WHEN** the callback has no valid matching login transaction
- **THEN** the browser must start sign-in again and receives no new application session

### Requirement: Authorize from the verified session

Only an exact `admin` entry in a valid `study_roles` array from the verified ID
token SHALL grant the application administrator role. The default SHALL be
student. Protected study APIs SHALL authenticate the current session and check
the browser's account binding before scoped work. Client identity and role
fields SHALL confer no authority.

#### Scenario: The browser submits a stale account binding

- **WHEN** the binding differs from the authenticated account
- **THEN** the API returns a workspace-changed response before any study mutation

### Requirement: Maintain and revoke durable local sessions

Application sessions SHALL store hashed opaque tokens with the verified role
and an eight-hour fixed expiry. Cookies SHALL be HttpOnly and SameSite=Lax and
use Secure over HTTPS. Fresh sign-in SHALL replace and revoke the browser's
prior session. Same-origin POST logout SHALL invalidate the local session even
if provider logout is unavailable. Operator revocation SHALL match exact issuer
and subject.

#### Scenario: The provider removes a role after sign-in

- **WHEN** an administrator's provider role changes while their application session remains valid
- **THEN** the stored role remains in effect until the session expires, is replaced or is revoked

#### Scenario: Revoke one account's sessions

- **WHEN** the operator revokes sessions for an exact issuer and subject
- **THEN** that account's sessions are invalidated and other accounts' sessions remain valid
