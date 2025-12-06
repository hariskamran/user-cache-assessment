import { Router } from 'express';

import { clearCache, getCacheStatus } from '../controller/cacheController.js';

const cacheRouter: Router = Router();

cacheRouter.delete('/cache', clearCache);
cacheRouter.get('/cache-status', getCacheStatus);

export default cacheRouter;
