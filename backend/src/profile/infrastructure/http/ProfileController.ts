import { Context } from 'hono';
import { GetCurrentUserUseCase } from '../../application/GetCurrentUserUseCase';
import { UpdateUserNameUseCase } from '../../application/UpdateUserNameUseCase';
import { Logger } from '../../../shared/application/ports/Logger';
import { handleError } from '../../../shared/infrastructure/http/handleError';

export class ProfileController {
  constructor(
    private getCurrentUserUseCase: GetCurrentUserUseCase,
    private updateUserNameUseCase: UpdateUserNameUseCase,
    private logger: Logger
  ) {}

  async me(context: Context): Promise<Response> {
    try {
      const userId = context.get('userId');
      const result = await this.getCurrentUserUseCase.execute(userId);
      return context.json(result, 200);
    } catch (error) {
      return handleError(error, context, this.logger, 'Profile');
    }
  }

  async updateMe(context: Context): Promise<Response> {
    try {
      const userId = context.get('userId');
      const { name } = await context.req.json();
      if (!name || typeof name !== 'string') {
        return context.json({ error: 'name is required' }, 400);
      }
      const result = await this.updateUserNameUseCase.execute(userId, name);
      return context.json(result, 200);
    } catch (error) {
      return handleError(error, context, this.logger, 'Profile');
    }
  }
}
