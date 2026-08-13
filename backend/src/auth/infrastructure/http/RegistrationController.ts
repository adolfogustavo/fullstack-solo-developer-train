import { Context } from 'hono';
import { RegisterUserUseCase } from '../../application/RegisterUserUseCase';
import { Logger } from '../../../shared/application/ports/Logger';
import { handleError } from '../../../shared/infrastructure/http/handleError';

export class RegistrationController {
  constructor(
    private registerUserUseCase: RegisterUserUseCase,
    private logger: Logger
  ) {}

  async register(context: Context): Promise<Response> {
    try {
      const { email, name } = await context.req.json();
      if (!email || typeof email !== 'string') {
        return context.json({ error: 'email is required' }, 400);
      }
      if (!name || typeof name !== 'string') {
        return context.json({ error: 'name is required' }, 400);
      }
      const result = await this.registerUserUseCase.execute(email, name);
      return context.json(result, 201);
    } catch (error) {
      return handleError(error, context, this.logger, 'Registration');
    }
  }
}
