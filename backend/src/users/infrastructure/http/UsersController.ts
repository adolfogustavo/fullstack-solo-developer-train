import { Context } from 'hono';
import { Criteria } from '@app/common/src/criteria/Criteria';
import type { Filter } from '@app/common/src/criteria/Filter';
import type { Order, OrderType } from '@app/common/src/criteria/Order';
import { Maybe } from '@app/common/src/Maybe';
import { UserFilterField } from '@app/common/src/criteria/UserFilterField';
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
      const criteria = this.buildCriteria(context);
      const result = await this.listUsersUseCase.execute(criteria);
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

  private buildCriteria(context: Context): Criteria {
    const query = context.req.query();
    return Criteria.create(
      this.buildFilters(query),
      this.buildOrder(query),
      Number(query.page),
      Number(query.pageSize)
    );
  }

  private buildFilters(query: Record<string, string>): Filter[] {
    const filters: Filter[] = [];
    if (query.search) {
      filters.push({ field: UserFilterField.Search, operator: 'CONTAINS', value: query.search });
    }
    if (query.role) {
      filters.push({ field: UserFilterField.Role, operator: 'EQUAL', value: query.role });
    }
    return filters;
  }

  private buildOrder(query: Record<string, string>): Order {
    const validOrderTypes: OrderType[] = ['ASC', 'DESC'];
    const orderType = validOrderTypes.includes(query.orderType as OrderType) ? (query.orderType as OrderType) : 'NONE';
    return { orderBy: Maybe.fromNullable(query.orderBy), orderType };
  }
}
