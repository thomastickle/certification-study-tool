# Local and home-network access

## Purpose

Offer optional HTTPS access from devices on the home network to the existing
installation and preserve the same URL and account identities in local mode.

## Requirements

### Requirement: Switch listener exposure without changing identity

The standard install SHALL start with loopback access. After HTTPS setup,
`access:local` SHALL publish only loopback listeners and `access:lan` SHALL
add the selected private interface address and its local hostname announcement.
Both modes SHALL retain the same HTTPS hostname, trusted CA, issuer, accounts
and volumes. The app and Keycloak backend ports and provider administration
SHALL stay local.

#### Scenario: Return to local-only access

- **WHEN** an operator switches an HTTPS deployment from LAN to local mode
- **THEN** other devices lose access through the LAN listener and the host retains its HTTPS URL and account state

### Requirement: Enroll devices using the public CA only

The local HTTPS profile SHALL use a private CA and hostname certificate. The
certificate setup listener SHALL serve the public certificate and setup guidance
only. Status SHALL report mode, URLs, CA fingerprint and Docker status.
Renewal SHALL reuse the CA and preserve an already configured access mode.

#### Scenario: A phone joins the home network

- **WHEN** its user installs the matching public CA and opens the configured HTTPS hostname
- **THEN** the device connects to the existing application and uses its normal sign-in flow

### Requirement: Complete the initial issuer cutover under a restart gate

Initial HTTPS adoption SHALL use the supported local Keycloak realm and existing
named data volume. It SHALL preserve internal account IDs, subjects and history,
extend allowed callback and logout URLs, revoke existing app sessions and retain
a verified central backup. It SHALL hold the operation's restart gate through
identity preparation and release it only after verifying the persisted activation
configuration belongs to that operation.

#### Scenario: The activation configuration is missing or changed

- **WHEN** identity preparation committed but the saved configuration cannot be verified
- **THEN** the application remains gated pending operator recovery
