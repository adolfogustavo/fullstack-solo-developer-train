import { Id } from '../../../shared/domain/value-objects/Id';
import { Email } from '../value-objects/Email';
import { UserRole } from '../value-objects/UserRole';

export class User {
  private constructor(
    readonly id: Id,
    readonly email: Email,
    private name: string,
    private role: UserRole,
    private readonly createdAt: Date
  ) {}

  static create(email: Email, name: string, role?: UserRole): User {
    return new User(Id.generate(), email, name, role ?? UserRole.default(), new Date());
  }

  static reconstitute(id: Id, email: Email, name: string, role: UserRole, createdAt: Date): User {
    return new User(id, email, name, role, createdAt);
  }

  equals(other: User): boolean {
    return this.id.equals(other.id);
  }

  updateName(newName: string): void {
    this.name = newName;
  }

  getName(): string {
    return this.name;
  }

  isAdmin(): boolean {
    return this.role.isAdmin();
  }

  changeRole(newRole: UserRole): void {
    this.role = newRole;
  }

  getRole(): UserRole {
    return this.role;
  }

  displayName(): string {
    return this.name || this.email.value.split('@')[0];
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }

  toPrimitives(): { id: string; email: string; name: string; role: string; createdAt: string } {
    return {
      id: this.id.value,
      email: this.email.value,
      name: this.name,
      role: this.role.value,
      createdAt: this.createdAt.toISOString(),
    };
  }
}
