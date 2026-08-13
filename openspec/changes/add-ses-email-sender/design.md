## Context

The backend authentication module already owns the OTP login flow. `RequestLoginUseCase` depends on the application port `EmailSender`, creates or finds the user, generates an OTP, stores the `LoginAttempt`, and delegates delivery through `sendOTP(email, otp)`.

The only current implementation is `ConsoleEmailSender` in `auth/infrastructure/adapters`, and the shared `Factory` always wires that adapter. This keeps the application layer clean, but it prevents production deployments from sending real OTP emails.

This change is backend-only. It keeps the existing vertical slice and dependency direction:

```text
shared/infrastructure/Factory
        │
        ▼
auth/infrastructure/adapters/AmazonSesEmailSender
        │ implements
        ▼
auth/application/ports/EmailSender
        │ uses
        ▼
auth/domain value objects: Email, OTPCode
```

## Goals / Non-Goals

**Goals:**

- Provide an Amazon SES implementation of the existing `EmailSender` application port.
- Keep `ConsoleEmailSender` available and selected by default for local development and tests.
- Select the email sender with `EMAIL_SENDER=console|ses`.
- Configure SES with `AWS_REGION` and `AWS_SES_FROM_EMAIL`.
- Use the AWS SDK default credential provider chain.
- Use the AWS SDK native retry mechanism for transient failures.
- Propagate final SES delivery failures so the login request fails and the user can be notified by the existing request error flow.
- Keep the OTP email content intentionally simple.

**Non-Goals:**

- Do not change the `EmailSender` interface or `RequestLoginUseCase` orchestration.
- Do not add custom retry loops, custom backoff code, or custom transient-error classification.
- Do not change frontend behavior or introduce new UI states.
- Do not introduce email templating, HTML emails, localization, or branding.
- Do not create a generic notification module; this remains part of the auth vertical slice.
- Do not introduce application-managed AWS credentials.

## Decisions

### Keep the existing `EmailSender` port unchanged

`EmailSender.sendOTP(email, otp)` already expresses the application need: send an OTP to an email address. The SES integration is a delivery detail, so it belongs in infrastructure.

Alternatives considered:

- **Add SES-specific parameters to the port**: rejected because it would leak infrastructure concerns into the application layer.
- **Create a new `OtpEmailSender` port**: rejected because the existing port already has the correct business meaning and no new application behavior is required.

### Add `AmazonSesEmailSender` under `auth/infrastructure/adapters`

The adapter will implement `EmailSender` and translate the domain value objects into an SES `SendEmailCommand`. It will own the simple subject and body for the OTP email.

Alternatives considered:

- **Place SES code in `shared`**: rejected because this adapter exists to satisfy the auth module's OTP delivery port.
- **Place SES code inside `RequestLoginUseCase`**: rejected because use cases must not depend on external SDKs or infrastructure.

### Use `@aws-sdk/client-ses`

The backend should add the AWS SDK SES client package and use `SESClient` with `SendEmailCommand`. This is enough for a plain text OTP email and works with the SDK's native credential and retry infrastructure.

Alternatives considered:

- **Use `@aws-sdk/client-sesv2`**: valid, but unnecessary for this simple email-sending use case.
- **Use SMTP**: rejected because the requirement is Amazon SES through AWS APIs.

### Select the adapter with `EMAIL_SENDER=console|ses`

The factory will choose `ConsoleEmailSender` by default and `AmazonSesEmailSender` only when `EMAIL_SENDER` is `ses`. Unknown values should fail fast with a clear configuration error.

Alternatives considered:

- **Infer SES from `NODE_ENV=production`**: rejected because production-like environments sometimes need console delivery during smoke testing, and local environments may need SES testing.
- **Infer SES from presence of SES variables**: rejected because implicit wiring can surprise operators.

### Require `AWS_REGION` and `AWS_SES_FROM_EMAIL` only for SES mode

When `EMAIL_SENDER=ses`, the factory should validate that both `AWS_REGION` and `AWS_SES_FROM_EMAIL` are present before creating the adapter. Console mode should not require SES configuration.

Alternatives considered:

- **Always require SES variables**: rejected because it would break local and test environments that intentionally use console delivery.
- **Hardcode a region or sender**: rejected because these are deployment-specific values.

### Use the AWS SDK default credential provider chain

The application will not read custom credential variables. The SDK will resolve credentials from supported AWS sources such as environment variables, shared profiles, container credentials, or IAM roles.

Alternatives considered:

- **Introduce `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` documentation as app config**: rejected because credentials are standard AWS runtime configuration and should not become application-level settings.
- **Accept credentials in the factory constructor**: rejected because the project uses an explicit static factory and runtime environment configuration.

### Use AWS SDK native retries

The SES client should be configured with a bounded `maxAttempts` value. The SDK will decide which failures are retryable and apply its standard backoff behavior.

Alternatives considered:

- **Custom retry wrapper**: rejected because it duplicates behavior already provided by the SDK and adds local complexity.
- **No retry configuration**: rejected because the requirement explicitly calls for retry handling for transient failures.

### Let final delivery failures bubble up

`RequestLoginUseCase` already awaits `emailSender.sendOTP`. If SES fails after all SDK retry attempts, the adapter should throw and the request should fail through the existing HTTP error handling path. The saved login attempt can be replaced by a subsequent login request.

Alternatives considered:

- **Swallow SES failures**: rejected because users would see a successful login request but never receive the code.
- **Delete the saved login attempt on send failure**: rejected for this change because it alters application orchestration and is not required for safe user behavior.

## Risks / Trade-offs

- **SES sandbox or unverified sender rejects delivery** → Mitigation: document that production deployments must verify `AWS_SES_FROM_EMAIL` and recipients as required by the SES account state.
- **Missing SES configuration breaks production login** → Mitigation: factory fails fast with a clear error when SES mode lacks required variables.
- **AWS credential misconfiguration causes send failures** → Mitigation: rely on AWS SDK error propagation so the login request fails instead of silently losing the OTP.
- **Integration tests against real SES could be slow or flaky** → Mitigation: keep automated tests focused on adapter command construction and factory wiring with test doubles; do not require real AWS access for normal validation.
- **OTP is stored before email delivery** → Mitigation: final send failure causes the request to fail; a subsequent request creates a new login attempt and replaces the previous code according to existing repository behavior.

## Migration Plan

1. Add the backend AWS SES SDK dependency.
2. Implement and test `AmazonSesEmailSender` in the auth infrastructure adapters folder.
3. Update the shared factory to select console or SES based on `EMAIL_SENDER`.
4. Update backend environment examples with `EMAIL_SENDER`, `AWS_REGION`, and `AWS_SES_FROM_EMAIL`.
5. Deploy with `EMAIL_SENDER=console` unchanged by default.
6. Enable SES in production-like environments by setting `EMAIL_SENDER=ses` and SES configuration.

Rollback: set `EMAIL_SENDER=console` or revert the deployment. No database migration or user data migration is required.

## Open Questions

- None. The Tech Lead confirmed explicit sender selection, environment variable names, default AWS credentials, native SDK retries, failing login on final send failure, and simple email content.
