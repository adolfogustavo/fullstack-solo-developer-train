import { AmazonSesEmailSender } from '../../../../infrastructure/adapters/AmazonSesEmailSender';
import { Email } from '../../../../../users/domain/value-objects/Email';
import { OTPCode } from '../../../../domain/value-objects/OTPCode';
import { SESClient } from '@aws-sdk/client-ses';
import { beforeEach } from 'vitest';

vi.mock('@aws-sdk/client-ses', () => ({
  SESClient: vi.fn(function () {
    this.send = vi.fn().mockResolvedValue({});
  }),
  SendEmailCommand: vi.fn(function (input) {
    this.input = input;
  }),
}));

function createAmazonSesEmailSender(sendMock = vi.fn().mockResolvedValue({})) {
  return new AmazonSesEmailSender('us-east-1', 'sender@example.com', sendMock);
}

function createEmailAddress(value: string) {
  return Email.create(value);
}

function createOtpCode(value: string) {
  return OTPCode.create(value);
}

describe('The AmazonSesEmailSender', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sends an OTP with the configured source email and the user email as destination', async () => {
    const sendMock = vi.fn().mockResolvedValue({});
    const sender = createAmazonSesEmailSender(sendMock);
    const email = createEmailAddress('user@example.com');
    const otp = createOtpCode('123456');

    await sender.sendOTP(email, otp);

    expect(sendMock).toHaveBeenCalledTimes(1);
    const command = sendMock.mock.calls[0][0];
    expect(command.input.Source).toBe('sender@example.com');
    expect(command.input.Destination.ToAddresses).toContain('user@example.com');
  });

  it('includes a simple access-code message with the OTP value in the subject and plain text body', async () => {
    const sendMock = vi.fn().mockResolvedValue({});
    const sender = createAmazonSesEmailSender(sendMock);
    const email = createEmailAddress('user@example.com');
    const otp = createOtpCode('123456');

    await sender.sendOTP(email, otp);

    const command = sendMock.mock.calls[0][0];
    expect(command.input.Message.Subject.Data).toContain('access code');
    expect(command.input.Message.Body.Text.Data).toContain('123456');
  });

  it('propagates SES client send failures', async () => {
    const sendError = new Error('SES delivery failed');
    const sendMock = vi.fn().mockRejectedValue(sendError);
    const sender = createAmazonSesEmailSender(sendMock);
    const email = createEmailAddress('user@example.com');
    const otp = createOtpCode('123456');

    await expect(sender.sendOTP(email, otp)).rejects.toThrow('SES delivery failed');
  });

  it('uses a bounded maxAttempts retry configuration on the SES client', () => {
    new AmazonSesEmailSender('us-east-1', 'sender@example.com');

    expect(SESClient).toHaveBeenCalledWith(
      expect.objectContaining({
        maxAttempts: expect.any(Number),
      })
    );
    const config = vi.mocked(SESClient).mock.calls.at(-1)?.[0];
    expect(config.maxAttempts).toBeGreaterThan(1);
  });
});
