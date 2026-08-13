## ADDED Requirements

### Requirement: Configurable OTP email sender
The backend authentication system SHALL select the OTP email sender implementation from the `EMAIL_SENDER` environment variable.

#### Scenario: Console sender remains the default
- **GIVEN** `EMAIL_SENDER` is not configured
- **WHEN** the backend factory creates the login request use case
- **THEN** the system SHALL use the console email sender

#### Scenario: Console sender is explicitly selected
- **GIVEN** `EMAIL_SENDER` is `console`
- **WHEN** the backend factory creates the login request use case
- **THEN** the system SHALL use the console email sender

#### Scenario: SES sender is explicitly selected
- **GIVEN** `EMAIL_SENDER` is `ses`
- **AND** `AWS_REGION` is configured
- **AND** `AWS_SES_FROM_EMAIL` is configured
- **WHEN** the backend factory creates the login request use case
- **THEN** the system SHALL use the Amazon SES email sender

#### Scenario: Unknown sender configuration is rejected
- **GIVEN** `EMAIL_SENDER` has an unsupported value
- **WHEN** the backend factory creates the login request use case
- **THEN** the system SHALL fail with a clear configuration error

### Requirement: SES configuration validation
The backend authentication system SHALL require SES-specific configuration only when the SES email sender is selected.

#### Scenario: SES mode requires AWS region
- **GIVEN** `EMAIL_SENDER` is `ses`
- **AND** `AWS_REGION` is not configured
- **WHEN** the backend factory creates the SES email sender
- **THEN** the system SHALL fail with a clear configuration error

#### Scenario: SES mode requires source email
- **GIVEN** `EMAIL_SENDER` is `ses`
- **AND** `AWS_SES_FROM_EMAIL` is not configured
- **WHEN** the backend factory creates the SES email sender
- **THEN** the system SHALL fail with a clear configuration error

#### Scenario: Console mode does not require SES configuration
- **GIVEN** `EMAIL_SENDER` is `console`
- **AND** SES-specific environment variables are not configured
- **WHEN** the backend factory creates the login request use case
- **THEN** the system SHALL create the use case successfully

### Requirement: OTP delivery through Amazon SES
The Amazon SES email sender SHALL send OTP codes with the configured sender address, the user's email address as the destination, and simple plain text content indicating that the code is used for access.

#### Scenario: OTP email is sent to the requesting user
- **GIVEN** the Amazon SES email sender is configured
- **AND** a user requests login with an email address
- **WHEN** the authentication use case sends the OTP
- **THEN** the SES request SHALL use the configured `AWS_SES_FROM_EMAIL` value as the source
- **AND** the SES request SHALL use the user's email address as the destination
- **AND** the SES request SHALL include the OTP code in the message body

#### Scenario: OTP email explains the access purpose
- **GIVEN** the Amazon SES email sender is configured
- **AND** an OTP code is ready to send
- **WHEN** the authentication use case sends the OTP
- **THEN** the SES request SHALL include a simple subject and plain text body indicating that this is the user's code to access the application

### Requirement: Native SES retry behavior
The Amazon SES email sender SHALL use the AWS SDK native retry mechanism for transient SES or network failures.

#### Scenario: SES client is configured with bounded retry attempts
- **GIVEN** the Amazon SES email sender is created
- **WHEN** the SES client is configured
- **THEN** the SES client SHALL have a bounded maximum number of attempts greater than one

#### Scenario: Transient failures are delegated to the AWS SDK retry policy
- **GIVEN** the Amazon SES email sender sends an OTP
- **AND** SES or the network reports a transient failure
- **WHEN** the AWS SDK classifies the failure as retryable
- **THEN** the AWS SDK SHALL retry according to its native retry policy

### Requirement: Login failure on final SES delivery failure
The authentication system SHALL fail the login request when the Amazon SES email sender cannot deliver the OTP after the AWS SDK finishes its retry attempts.

#### Scenario: SES final failure prevents successful login request
- **GIVEN** `EMAIL_SENDER` is `ses`
- **AND** Amazon SES fails to send the OTP after all configured SDK retry attempts
- **WHEN** a user requests a login OTP
- **THEN** the login request SHALL fail
- **AND** the failure SHALL be propagated so the user can be notified that the code could not be sent

#### Scenario: Successful SES delivery keeps existing OTP flow
- **GIVEN** `EMAIL_SENDER` is `ses`
- **AND** Amazon SES accepts the OTP email
- **WHEN** a user requests a login OTP
- **THEN** the authentication system SHALL keep the existing OTP generation and login attempt persistence behavior
- **AND** the login request SHALL complete successfully
