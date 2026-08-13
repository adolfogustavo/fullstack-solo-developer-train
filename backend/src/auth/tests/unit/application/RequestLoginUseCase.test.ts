import { RequestLoginUseCase } from '../../../application/RequestLoginUseCase';
import { InMemoryUserRepository } from '../../../../users/domain/repositories/UserRepository';
import { InMemoryLoginAttemptRepository } from '../../../domain/repositories/LoginAttemptRepository';
import { User } from '../../../../users/domain/entities/User';
import { Email } from '../../../../users/domain/value-objects/Email';
import { EmailSender } from '../../../application/ports/EmailSender';
import { OTPCode } from '../../../domain/value-objects/OTPCode';
import { RandomOTPGenerator } from '../../../application/ports/OTPGenerator';

class StubEmailSender implements EmailSender {
  private sentEmails: { email: Email; otp: OTPCode }[] = [];

  async sendOTP(email: Email, otp: OTPCode): Promise<void> {
    this.sentEmails.push({ email, otp });
  }

  hasSentOTP(): boolean {
    return this.sentEmails.length > 0;
  }

  getSentCount(): number {
    return this.sentEmails.length;
  }
}

class FailingEmailSender implements EmailSender {
  async sendOTP(): Promise<void> {
    throw new Error('Email delivery failed');
  }
}

describe('The Login Request', () => {
  it('initiates login and sends OTP for registered user', async () => {
    const userRepository = new InMemoryUserRepository();
    const loginAttemptRepository = new InMemoryLoginAttemptRepository();
    const emailSender = new StubEmailSender();
    const user = User.create(Email.create('test@example.com'), 'John Doe');
    await userRepository.save(user);
    const useCase = new RequestLoginUseCase(
      userRepository,
      loginAttemptRepository,
      emailSender,
      new RandomOTPGenerator()
    );

    await useCase.execute('test@example.com');

    const attempt = await loginAttemptRepository.findByEmail(Email.create('test@example.com'));
    expect(attempt.isSome()).toBe(true);
    expect(emailSender.hasSentOTP()).toBe(true);
  });

  it('auto-creates user with member role on first login', async () => {
    const userRepository = new InMemoryUserRepository();
    const loginAttemptRepository = new InMemoryLoginAttemptRepository();
    const emailSender = new StubEmailSender();
    const useCase = new RequestLoginUseCase(
      userRepository,
      loginAttemptRepository,
      emailSender,
      new RandomOTPGenerator()
    );

    await useCase.execute('new@example.com');

    const user = await userRepository.findByEmail(Email.create('new@example.com'));
    expect(user.isSome()).toBe(true);
    expect(user.getOrThrow().getRole().value).toBe('member');
    expect(emailSender.hasSentOTP()).toBe(true);
  });

  it('auto-creates user with admin role when email matches ADMIN_EMAIL', async () => {
    const userRepository = new InMemoryUserRepository();
    const loginAttemptRepository = new InMemoryLoginAttemptRepository();
    const emailSender = new StubEmailSender();
    const useCase = new RequestLoginUseCase(
      userRepository,
      loginAttemptRepository,
      emailSender,
      new RandomOTPGenerator(),
      'admin@example.com'
    );

    await useCase.execute('admin@example.com');

    const user = await userRepository.findByEmail(Email.create('admin@example.com'));
    expect(user.getOrThrow().isAdmin()).toBe(true);
  });

  it('uses existing user on subsequent login', async () => {
    const userRepository = new InMemoryUserRepository();
    const loginAttemptRepository = new InMemoryLoginAttemptRepository();
    const emailSender = new StubEmailSender();
    const existingUser = User.create(Email.create('test@example.com'), 'Existing');
    await userRepository.save(existingUser);
    const useCase = new RequestLoginUseCase(
      userRepository,
      loginAttemptRepository,
      emailSender,
      new RandomOTPGenerator()
    );

    await useCase.execute('test@example.com');

    const user = await userRepository.findByEmail(Email.create('test@example.com'));
    expect(user.getOrThrow().getName()).toBe('Existing');
  });

  it('rejects when email sender fails', async () => {
    const userRepository = new InMemoryUserRepository();
    const loginAttemptRepository = new InMemoryLoginAttemptRepository();
    const emailSender = new FailingEmailSender();
    const useCase = new RequestLoginUseCase(
      userRepository,
      loginAttemptRepository,
      emailSender,
      new RandomOTPGenerator()
    );

    await expect(useCase.execute('test@example.com')).rejects.toThrow('Email delivery failed');
  });
});
