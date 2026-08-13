import { createContext, useContext } from 'react';
import type { HealthUseCase } from '../../application/HealthUseCase';

export interface HealthUseCases {
  health: HealthUseCase;
}

const HealthUseCasesContext = createContext<HealthUseCases | null>(null);

export const HealthUseCasesProvider = HealthUseCasesContext.Provider;

export function useHealthUseCases(): HealthUseCases {
  const ctx = useContext(HealthUseCasesContext);
  if (!ctx) throw new Error('Missing HealthUseCasesProvider');
  return ctx;
}
