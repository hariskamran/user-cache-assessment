import { Router } from 'express';

import {getUserById} from "../controller/usersController.js";

const userRouter: Router = Router();

userRouter.get('/users/:id', getUserById);

export default userRouter;
