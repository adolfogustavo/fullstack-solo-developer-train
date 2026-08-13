import { Health } from './health';
import { Factory } from '../../../../shared/infrastructure/factory';
import { HealthUseCasesProvider } from '../../context/HealthUseCases.context';

const healthUseCases = {
  health: Factory.createHealthUseCase(),
};

export function HealthPage() {
  return (
    <HealthUseCasesProvider value={healthUseCases}>
      <Health />
    </HealthUseCasesProvider>
  );
}
