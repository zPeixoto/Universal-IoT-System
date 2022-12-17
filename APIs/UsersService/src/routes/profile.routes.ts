import { Router } from 'express';
import * as Yup from 'yup';

import UpdateProfileService from '@services/UpdateProfileService';
import ShowProfileService from '@services/ShowProfileService';

import ensureAuthenticated from '@middlewares/ensureAuthenticated';
import ip from "ip";

const profileRouter = Router();

profileRouter.use(ensureAuthenticated);

profileRouter.get('/', async (request, response) => {
  const user_id = request.user.id;

  const showProfile = new ShowProfileService();

  const user = await showProfile.execute({ user_id });

  delete user.password;
  const avatar_url = user.avatar ? `http://${ip.address(process.env.NETWORK_INTERFACE_NAME)}:${process.env.API_PORT}/files/${user.avatar}` : null;

  return response.json({ user: { ...user, avatar_url } });
});

profileRouter.put('/', async (request, response) => {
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
  console.log(user_id)
  const { name, email, password, newPassword } = request.body;

  const createUser = new UpdateProfileService();

  const user = await createUser.execute({
    user_id,
    name,
    email,
    password,
    newPassword,
  });

  delete user.password;

  const avatar_url = user.avatar ? `http://${ip.address(process.env.NETWORK_INTERFACE_NAME)}:${process.env.API_PORT}/files/${user.avatar}` : null;

  return response.json({ user: { ...user, avatar_url } });
});


export default profileRouter;
