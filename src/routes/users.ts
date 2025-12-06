import { Router } from 'express';

import {getUserById} from "../controller/usersController.js";
import {rateLimiter} from "../middleware/rateLimiter.js";

const userRouter: Router = Router();

// Apply rate limiter
userRouter.use(rateLimiter);

userRouter.get('/users/:id', getUserById);

export default userRouter;
