import { Router } from 'express';
import * as Yup from 'yup';

import AuthenticateUserService from '@services/AuthenticateUserService';

import ip from "ip";

const sessionsRouter = Router();

sessionsRouter.post('/', async (request, response) => {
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

    delete user.password;

    const avatar_url = user.avatar ? `http://${ip.address(process.env.NETWORK_INTERFACE_NAME)}:${process.env.API_PORT}/files/${user.avatar}` : null;

    return response.json({ user: { ...user, avatar_url }, userToken, refreshUserToken });
});

export default sessionsRouter;
