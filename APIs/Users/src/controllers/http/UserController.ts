import { Request, Response } from 'express';
import * as Yup from 'yup';
import ip from "ip";

import UpdateUserAvatarService from '@services/UpdateUserAvatarService';
import AuthenticateUserService from '@services/AuthenticateUserService';
import UpdateProfileService from '@services/UpdateProfileService';
import ShowProfileService from '@services/ShowProfileService';
import CreateUserService from '@services/CreateUserService';
import GenerateToken from '@services/GenerateTokens';

class UserController{

  public async createSession(request: Request, response: Response): Promise<Response>{
    const schema = Yup.object().shape({
      email: Yup.string().email().required(),
      password: Yup.string().required().min(6)
    });

    if(!(await schema.isValid(request.body))){
      return response.status(400).json({error: 'Validation fails'});
    }

    const { email, password } = request.body;
    const authenticateUser = new AuthenticateUserService();

    const { user, userToken, refreshUserToken } = await authenticateUser.execute({
      email,
      password
    });

    const avatar_url = user.avatar ? `http://${ip.address(process.env.NETWORK_INTERFACE_NAME)}:${process.env.HTTP_PORT}/files/${user.avatar}` : null;

    delete user.password;
    delete user.avatar;

    return response.status(200).json({ user: { ...user, avatar_url }, userToken, refreshUserToken });
  }

  public async showProfile(request: Request, response: Response): Promise<Response>{
    const user_id = request.user.id;

    const showProfile = new ShowProfileService();

    const { user } = await showProfile.execute({ user_id });

    const avatar_url = user.avatar ? `http://${ip.address(process.env.NETWORK_INTERFACE_NAME)}:${process.env.HTTP_PORT}/files/${user.avatar}` : null;

    delete user.password;
    delete user.avatar;

    return response.status(200).json({ user: { ...user, avatar_url } });
  }

  public async updateProfile(request: Request, response: Response): Promise<Response>{
    const schema = Yup.object().shape({
      name: Yup.string().required(),
      email: Yup.string().email().required(),
      password: Yup.string(),
      newPassword: Yup.string(),
      confirmPassword: Yup.string().when("newPassword", (newPassword, field) => newPassword ? field.oneOf([Yup.ref('newPassword')]) : field)
    });

    if(!(await schema.isValid(request.body))){
      return response.status(400).json({error: 'Validation fails'});
    }

    const user_id = request.user.id;

    const { name, email, password, newPassword } = request.body;

    const createUser = new UpdateProfileService();

    const { user } = await createUser.execute({
      user_id,
      name,
      email,
      password,
      newPassword,
    });

    const avatar_url = user.avatar ? `http://${ip.address(process.env.NETWORK_INTERFACE_NAME)}:${process.env.HTTP_PORT}/files/${user.avatar}` : null;

    delete user.password;
    delete user.avatar;

    return response.status(200).json({ user: { ...user, avatar_url } });
  }

  public async createUser(request: Request, response: Response): Promise<Response>{
    const schema = Yup.object().shape({
      name: Yup.string().required(),
      email: Yup.string().email().required(),
      password: Yup.string().required(),
    });

    if(!(await schema.isValid(request.body))){
      return response.status(400).json({error: 'Validation fails'});
    }

    const { name, email, password } = request.body;

    const createUser = new CreateUserService();

    const { user } = await createUser.execute({
      name,
      email,
      password,
    });

    delete user.password;
    delete user.avatar;

    return response.status(201).json({ user: { ...user, avatar_url: null } });
  }

  public async updateAvatar(request: Request, response: Response): Promise<Response>{
    const updateUserAvatar = new UpdateUserAvatarService();

    const { user } = await updateUserAvatar.execute({
      user_id: request.user.id,
      avatarFilename: request.file!.filename,
    });


    const avatar_url = user.avatar ? `http://${ip.address(process.env.NETWORK_INTERFACE_NAME)}:${process.env.HTTP_PORT}/files/${user.avatar}` : null;

    delete user.password;
    delete user.avatar;

    return response.status(200).json({ user: { ...user, avatar_url }});
  }

  public async refreshSessionToken(request: Request, response: Response): Promise<Response>{
    const refreshUserToken = await new GenerateToken().refreshSessionToken(request.body.refreshUserToken);

    return response.status(200).json(refreshUserToken);
  }

  public async generateAssociationToken(request: Request, response: Response): Promise<Response>{
    const deviceAssociationToken = await new GenerateToken().generateDeviceAssociationToken(request.user.id);

    return response.status(200).json(deviceAssociationToken);
  }
}

export default UserController;
