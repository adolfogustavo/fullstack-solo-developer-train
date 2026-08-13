import { UserRepository } from '../../users/domain/repositories/UserRepository';
import { LoginAttemptRepository } from '../domain/repositories/LoginAttemptRepository';
import { EmailSender } from './ports/EmailSender';
import { OTPGenerator } from './ports/OTPGenerator';
import { Email } from '../../users/domain/value-objects/Email';
import { LoginAttempt } from '../domain/entities/LoginAttempt';
import { User } from '../../users/domain/entities/User';
import { UserRole } from '../../users/domain/value-objects/UserRole';

export class RequestLoginUseCase {
  constructor(
    private userRepository: UserRepository,
    private loginAttemptRepository: LoginAttemptRepository,
    private emailSender: EmailSender,
    private otpGenerator: OTPGenerator,
    private adminEmail?: string
  ) {}

  async execute(email: string): Promise<void> {
    const emailVO = Email.create(email);
    const maybeUser = await this.userRepository.findByEmail(emailVO);
    if (maybeUser.isNone()) {
      const role = this.adminEmail === emailVO.value ? UserRole.admin() : UserRole.default();
      const user = User.create(emailVO, '', role);
      await this.userRepository.save(user);
    }
    const otpCode = this.otpGenerator.generate();
    const attempt = LoginAttempt.create(emailVO, otpCode);
    await this.loginAttemptRepository.save(attempt);
    await this.emailSender.sendOTP(emailVO, attempt.otpCode);
  }
}
