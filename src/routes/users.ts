import { Router } from 'express';

import { getUserById, createUser } from '../controller/usersController.js';

const userRouter: Router = Router();

userRouter.get('/users/:id', getUserById);
userRouter.post('/users', createUser);

export default userRouter;
