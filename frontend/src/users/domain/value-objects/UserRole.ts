import { DomainError } from '../../../shared/domain/DomainError';

export class UserRole {
  static readonly ADMIN = 'admin';
  static readonly MEMBER = 'member';

  private constructor(readonly value: string) {}

  static create(value: string): UserRole {
    const validRoles = [UserRole.ADMIN, UserRole.MEMBER];
    if (!validRoles.includes(value)) {
      throw DomainError.createValidation(`Invalid role: ${value}`);
    }
    return new UserRole(value);
  }

  static default(): UserRole {
    return new UserRole(UserRole.MEMBER);
  }

  static admin(): UserRole {
    return new UserRole(UserRole.ADMIN);
  }

  isAdmin(): boolean {
    return this.value === UserRole.ADMIN;
  }

  equals(other: UserRole): boolean {
    return this.value === other.value;
  }
}
