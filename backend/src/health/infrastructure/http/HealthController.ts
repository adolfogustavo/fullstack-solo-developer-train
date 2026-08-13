import { Context } from 'hono';
import { HealthUseCase } from '../../application/HealthUseCase';
import { Logger } from '../../../shared/application/ports/Logger';
import { handleError } from '../../../shared/infrastructure/http/handleError';

export class HealthController {
  constructor(
    private healthUseCase: HealthUseCase,
    private logger: Logger
  ) {}

  async check(context: Context): Promise<Response> {
    try {
      const result = await this.healthUseCase.execute();
      return context.json(result, 200);
    } catch (error) {
      return handleError(error, context, this.logger, 'Health');
    }
  }
}
