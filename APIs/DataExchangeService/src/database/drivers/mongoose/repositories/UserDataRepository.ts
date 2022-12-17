import UserData, { IUserData } from '../model/UserData';

class UserDataRepository {
  private userDataRepository;

  constructor() {
    this.userDataRepository = UserData;
  }

  public async create({ userId, deviceId, content, delivered }: IUserData): Promise<IUserData> {
    return await this.userDataRepository.create({
      userId,
      deviceId,
      content,
      delivered
    });
  }
}

export default UserDataRepository;