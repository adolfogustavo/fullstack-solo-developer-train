import type { ProfileRepository } from '../domain/repositories/ProfileRepository';
import type { UserDTO } from '../../users/application/UserDTO';
import { UserDTOMapper } from '../../users/application/UserDTOMapper';

export class GetProfileUseCase {
  constructor(private profileRepository: ProfileRepository) {}

  async execute(): Promise<UserDTO> {
    const user = await this.profileRepository.getProfile();
    return UserDTOMapper.toDTO(user);
  }
}
