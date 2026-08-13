## Why

The authentication flow already generates OTP codes through the `EmailSender` port, but the only available adapter prints codes to the backend console. Production deployments need to deliver OTP codes to users through a real email provider while preserving the existing hexagonal boundary.

This change adds an Amazon SES-backed email sender with configurable activation and native AWS SDK retry behavior so transient delivery failures are handled before the login request fails.

## What Changes

- Add a backend infrastructure adapter that implements the existing `EmailSender` port by sending OTP emails through Amazon SES.
- Add configuration to select the email sender implementation with `EMAIL_SENDER=console|ses`, keeping `console` as the safe default for local development and tests.
- Add SES configuration through environment variables for AWS region and verified sender address.
- Use the AWS SDK default credential provider chain instead of introducing application-specific secret variables.
- Configure the AWS SDK native retry policy for transient SES/network failures.
- Fail the login request when SES delivery still fails after retries, allowing the user-facing flow to report that the code could not be sent.
- Keep the OTP email content simple: a short subject and body indicating that this is the user's access code.

## Non-goals

- Do not change the `EmailSender` port contract.
- Do not change OTP generation, verification, expiration, attempt limits, or session creation behavior.
- Do not introduce frontend UI changes beyond relying on the existing failed-request behavior.
- Do not add email templates, localization, HTML rendering, branding, or tracking.
- Do not add custom retry/backoff logic outside the AWS SDK native retry mechanism.
- Do not manage AWS credentials in application code or commit secret values.
- Do not add support for SMTP or non-SES email providers.

## Capabilities

### New Capabilities

- `ses-otp-email-delivery`: Covers delivery of authentication OTP emails through an Amazon SES adapter, sender selection, required configuration, and failure behavior.

### Modified Capabilities

- None.

## Impact

- **Workspace affected**: `backend` only.
- **Modules affected**: `auth` for the `EmailSender` infrastructure adapter and adapter tests; `shared` for factory wiring and environment-based selection.
- **Workspaces not affected**: `common` and `frontend` remain unchanged.
- **Dependencies**: add the AWS SES SDK package to the backend workspace.
- **Configuration**: document `EMAIL_SENDER`, `AWS_REGION`, and `AWS_SES_FROM_EMAIL` in `backend/.env.example`.
- **Runtime systems**: production deployments must provide AWS credentials through the default AWS provider chain and ensure the sender address is verified in SES.
