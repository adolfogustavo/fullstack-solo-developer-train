import { Context } from 'hono';
import { CreateUserUseCase } from '../../application/CreateUserUseCase';
import { ListUsersUseCase } from '../../application/ListUsersUseCase';
import { ChangeUserRoleUseCase } from '../../application/ChangeUserRoleUseCase';
import { DeleteUserUseCase } from '../../application/DeleteUserUseCase';
import { Logger } from '../../../shared/application/ports/Logger';
import { handleError } from '../../../shared/infrastructure/http/handleError';

export class UsersController {
  constructor(
    private createUserUseCase: CreateUserUseCase,
    private listUsersUseCase: ListUsersUseCase,
    private changeUserRoleUseCase: ChangeUserRoleUseCase,
    private deleteUserUseCase: DeleteUserUseCase,
    private logger: Logger
  ) {}

  async createUser(context: Context): Promise<Response> {
    try {
      const { email, name, role } = await context.req.json();
      if (!email || typeof email !== 'string') {
        return context.json({ error: 'email is required' }, 400);
      }
      const result = await this.createUserUseCase.execute(email, name || '', role);
      return context.json(result, 201);
    } catch (error) {
      return handleError(error, context, this.logger, 'Admin');
    }
  }

  async listUsers(context: Context): Promise<Response> {
    try {
      const result = await this.listUsersUseCase.execute();
      return context.json(result, 200);
    } catch (error) {
      return handleError(error, context, this.logger, 'Admin');
    }
  }

  async changeRole(context: Context): Promise<Response> {
    try {
      const id = context.req.param('id') as string;
      const { role } = await context.req.json();
      if (!role || typeof role !== 'string') {
        return context.json({ error: 'role is required' }, 400);
      }
      const result = await this.changeUserRoleUseCase.execute(id, role);
      return context.json(result, 200);
    } catch (error) {
      return handleError(error, context, this.logger, 'Admin');
    }
  }

  async deleteUser(context: Context): Promise<Response> {
    try {
      const id = context.req.param('id') as string;
      await this.deleteUserUseCase.execute(id);
      return context.body(null, 204);
    } catch (error) {
      return handleError(error, context, this.logger, 'Admin');
    }
  }
}
