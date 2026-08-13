import { createContext, useContext } from 'react';
import type { GetProfileUseCase } from '../../application/GetProfileUseCase';
import type { UpdateProfileUseCase } from '../../application/UpdateProfileUseCase';

export interface ProfileUseCases {
  getProfile: GetProfileUseCase;
  updateProfile: UpdateProfileUseCase;
}

const ProfileUseCasesContext = createContext<ProfileUseCases | null>(null);

export const ProfileUseCasesProvider = ProfileUseCasesContext.Provider;

export function useProfileUseCases(): ProfileUseCases {
  const ctx = useContext(ProfileUseCasesContext);
  if (!ctx) throw new Error('Missing ProfileUseCasesProvider');
  return ctx;
}
