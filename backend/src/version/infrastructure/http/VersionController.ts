import { Context } from 'hono';
import { GetVersionUseCase } from '../../application/GetVersionUseCase';
import { Logger } from '../../../shared/application/ports/Logger';
import { handleError } from '../../../shared/infrastructure/http/handleError';

export class VersionController {
  constructor(
    private getVersionUseCase: GetVersionUseCase,
    private logger: Logger
  ) {}

  async show(context: Context): Promise<Response> {
    try {
      const result = await this.getVersionUseCase.execute();
      return context.json(result, 200);
    } catch (error) {
      return handleError(error, context, this.logger, 'Version');
    }
  }
}
