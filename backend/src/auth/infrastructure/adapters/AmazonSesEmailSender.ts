import { EmailSender } from '../../application/ports/EmailSender';
import { Email } from '../../../users/domain/value-objects/Email';
import { OTPCode } from '../../domain/value-objects/OTPCode';
import { SendEmailCommand, SESClient } from '@aws-sdk/client-ses';

type SendCommand = (command: SendEmailCommand) => Promise<unknown>;

export class AmazonSesEmailSender implements EmailSender {
  private readonly client: { send: SendCommand };
  private readonly fromEmail: string;

  constructor(
    region: string,
    fromEmail: string,
    sendCommand: SendCommand = AmazonSesEmailSender.createDefaultSend(region)
  ) {
    this.fromEmail = fromEmail;
    this.client = { send: sendCommand };
  }

  private static createDefaultSend(region: string): SendCommand {
    const retryAttempts = 3;
    const client = new SESClient({ region, maxAttempts: retryAttempts });
    return client.send.bind(client);
  }

  async sendOTP(email: Email, otp: OTPCode): Promise<void> {
    const command = this.buildSendEmailCommand(email, otp);
    await this.client.send(command);
  }

  private buildSendEmailCommand(email: Email, otp: OTPCode): SendEmailCommand {
    const subject = 'Your access code';
    return new SendEmailCommand({
      Source: this.fromEmail,
      Destination: { ToAddresses: [email.value] },
      Message: {
        Subject: { Data: subject },
        Body: { Text: { Data: `${subject} is: ${otp.value}` } },
      },
    });
  }
}
