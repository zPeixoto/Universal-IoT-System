import { Router } from 'express';
import multer from 'multer';
import * as Yup from 'yup';

import uploadConfig from '@config/upload';

import CreateUserService from '@services/CreateUserService';
import UpdateUserAvatarService from '@services/UpdateUserAvatarService';
import GenerateToken from '@services/GenerateTokens';

import ensureAuthenticated from '@middlewares/ensureAuthenticated';
import ip from "ip";

const usersRouter = Router();
const upload = multer(uploadConfig);

usersRouter.post('/', async (request, response) => {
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

  const user = await createUser.execute({
    name,
    email,
    password,
  });

  delete user.password;

  return response.json(user);
});

usersRouter.patch('/avatar', ensureAuthenticated, upload.single('avatar'),
  async (request, response) => {
    console.log();
    const updateUserAvatar = new UpdateUserAvatarService();

    const user = await updateUserAvatar.execute({
      user_id: request.user.id,
      avatarFilename: request.file.filename,
    });

    delete user.password;

    const avatar_url = user.avatar ? `http://${ip.address(process.env.NETWORK_INTERFACE_NAME)}:${process.env.API_PORT}/files/${user.avatar}` : null;
    console.log(avatar_url)
    return response.json({ user: { ...user, avatar_url }});
  },
);

usersRouter.post('/refresh_sessiontoken', async (request, response) => {
  const refresh_token = await new GenerateToken().refreshSessionToken(request.body.refresh_token);

  return response.json(refresh_token);
});

usersRouter.post('/refresh_associationtoken', async (request, response) => {
  const refresh_token = await new GenerateToken().refreshAssociationToken(request.body.refresh_token);

  return response.json(refresh_token);
});

export default usersRouter;
