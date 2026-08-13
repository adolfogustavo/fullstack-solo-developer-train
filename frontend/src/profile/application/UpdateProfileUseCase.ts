import type { ProfileRepository } from '../domain/repositories/ProfileRepository';
import type { UserDTO } from '../../users/application/UserDTO';
import { UserDTOMapper } from '../../users/application/UserDTOMapper';

export class UpdateProfileUseCase {
  constructor(private profileRepository: ProfileRepository) {}

  async execute(name: string): Promise<UserDTO> {
    const user = await this.profileRepository.updateProfile(name);
    return UserDTOMapper.toDTO(user);
  }
}
