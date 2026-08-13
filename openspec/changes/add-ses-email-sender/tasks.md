## 1. Preparation and Dependencies

- [x] 1.1 Create feature branch `feat/add-ses-email-sender` from the main branch.
- [x] 1.2 Add the backend AWS SES SDK dependency `@aws-sdk/client-ses` using the workspace package manager.
- [x] 1.3 Run `bun install` if the dependency change did not already update the lockfile.
- [x] 1.4 Inspect the existing `EmailSender` port, `ConsoleEmailSender`, `RequestLoginUseCase`, and shared `Factory` before changing code.

## 2. Amazon SES Email Sender Adapter

- [x] 2.1 RED: Add a unit test case list for `AmazonSesEmailSender` covering command construction, simple email content, propagated failures, and SDK retry configuration.
- [x] 2.2 RED: Write the first failing unit test proving the SES adapter sends an OTP with the configured source email and the user's email as destination.
- [x] 2.3 GREEN: Implement the minimal `AmazonSesEmailSender` class in `backend/src/auth/infrastructure/adapters/` so the destination/source test passes.
- [x] 2.4 COMMIT: Commit the green state with a conventional commit message.
- [x] 2.5 REFACTOR: Improve names and remove duplication in the adapter/test while keeping the test green.
- [x] 2.6 COMMIT: Commit the refactor if production or test code changed.
- [x] 2.7 RED: Write a failing unit test proving the SES email subject and plain text body include a simple access-code message and the OTP value.
- [x] 2.8 GREEN: Implement the minimal subject/body mapping required by the test.
- [x] 2.9 COMMIT: Commit the green state with a conventional commit message.
- [x] 2.10 REFACTOR: Extract only intention-revealing private methods/constants that improve readability without over-engineering templates.
- [x] 2.11 COMMIT: Commit the refactor if production or test code changed.
- [x] 2.12 RED: Write a failing unit test proving SES client send failures are propagated from `sendOTP`.
- [x] 2.13 GREEN: Keep error propagation explicit by not swallowing SES client errors.
- [x] 2.14 COMMIT: Commit the green state with a conventional commit message.
- [x] 2.15 REFACTOR: Review the adapter against design-principles naming, function size, and dependency boundaries.
- [x] 2.16 COMMIT: Commit the refactor if production or test code changed.

## 3. AWS SDK Native Retry Configuration

- [x] 3.1 RED: Write a failing unit test proving the SES client factory/configuration uses a bounded `maxAttempts` value greater than one.
- [x] 3.2 GREEN: Configure the SES client with native AWS SDK retry attempts and no custom retry loop.
- [x] 3.3 COMMIT: Commit the green state with a conventional commit message.
- [x] 3.4 REFACTOR: Make retry-attempt configuration clear and local to SES infrastructure wiring.
- [x] 3.5 COMMIT: Commit the refactor if production or test code changed.
- [x] 3.6 Verify no application or domain code classifies transient errors or implements retry/backoff logic.

## 4. Factory Configuration and Sender Selection

- [x] 4.1 RED: Add a unit test case list for factory email-sender selection covering default console, explicit console, explicit SES, missing SES configuration, and unsupported sender values.
- [x] 4.2 RED: Write a failing test proving missing `EMAIL_SENDER` selects `ConsoleEmailSender`.
- [x] 4.3 GREEN: Implement the minimal factory selection path that preserves console as the default.
- [x] 4.4 COMMIT: Commit the green state with a conventional commit message.
- [x] 4.5 REFACTOR: Keep factory helper names explicit and avoid leaking configuration parsing outside the factory.
- [x] 4.6 COMMIT: Commit the refactor if production or test code changed.
- [x] 4.7 RED: Write a failing test proving `EMAIL_SENDER=console` selects `ConsoleEmailSender`.
- [x] 4.8 GREEN: Add explicit console-mode handling.
- [x] 4.9 COMMIT: Commit the green state with a conventional commit message.
- [x] 4.10 RED: Write a failing test proving `EMAIL_SENDER=ses` creates the Amazon SES email sender when `AWS_REGION` and `AWS_SES_FROM_EMAIL` are configured.
- [x] 4.11 GREEN: Wire `AmazonSesEmailSender` from the shared factory using SES configuration.
- [x] 4.12 COMMIT: Commit the green state with a conventional commit message.
- [x] 4.13 RED: Write a failing test proving `EMAIL_SENDER=ses` without `AWS_REGION` fails with a clear configuration error.
- [x] 4.14 GREEN: Add fail-fast region validation for SES mode only.
- [x] 4.15 COMMIT: Commit the green state with a conventional commit message.
- [x] 4.16 RED: Write a failing test proving `EMAIL_SENDER=ses` without `AWS_SES_FROM_EMAIL` fails with a clear configuration error.
- [x] 4.17 GREEN: Add fail-fast source-email validation for SES mode only.
- [x] 4.18 COMMIT: Commit the green state with a conventional commit message.
- [x] 4.19 RED: Write a failing test proving unsupported `EMAIL_SENDER` values fail with a clear configuration error.
- [x] 4.20 GREEN: Add unsupported sender validation.
- [x] 4.21 COMMIT: Commit the green state with a conventional commit message.
- [x] 4.22 REFACTOR: Review factory caching behavior so changing environment variables between tests does not create order-dependent failures.
- [x] 4.23 COMMIT: Commit the refactor if production or test code changed.

## 5. Auth Flow Failure Behavior

- [x] 5.1 RED: Add or update a `RequestLoginUseCase` unit test proving email-sender failure causes the login request use case to reject.
- [x] 5.2 GREEN: Keep the existing `await emailSender.sendOTP(...)` behavior and make only the minimal change needed if the test exposes swallowed errors.
- [x] 5.3 COMMIT: Commit the green state with a conventional commit message.
- [x] 5.4 REFACTOR: Confirm the use case remains application-layer only and does not import SES or infrastructure details.
- [x] 5.5 COMMIT: Commit the refactor if production or test code changed.
- [x] 5.6 Run the auth unit test suite with `bun run test:unit` from the backend workspace.

## 6. Environment Documentation and Operational Defaults

- [x] 6.1 Update `backend/.env.example` with `EMAIL_SENDER=console`, `AWS_REGION`, and `AWS_SES_FROM_EMAIL` examples without adding secret values.
- [x] 6.2 Document in comments or README-style text only if an existing backend environment documentation location already exists; do not create broad new documentation unless needed.
- [x] 6.3 Verify local and test defaults do not require SES variables.
- [x] 6.4 COMMIT: Commit configuration documentation changes with a conventional commit message.

## 7. Specification Coverage Verification

- [x] 7.1 Verify `ses-otp-email-delivery` scenarios are covered by unit tests or justified as SDK behavior in test names/descriptions.
- [x] 7.2 Verify no frontend, common workspace, database schema, or HTTP contract changes were introduced.
- [x] 7.3 Verify the `EmailSender` port signature remains unchanged.
- [x] 7.4 Verify the AWS SDK default credential provider chain is used and no application-specific AWS credential variables were added.
- [x] 7.5 Verify no custom retry loop or custom backoff code was implemented.

## 8. Final Validation and Reviews

- [x] 8.1 Run `bun run test` from the backend workspace.
