import { Router } from 'express';

import { clearCache, getCacheStatus } from '../controller/cacheController.js';

const cacheRouter: Router = Router();

/**
 * @openapi
 * /cache:
 *   delete:
 *     summary: Clear the cache
 *     description: Clears all entries from the LRU cache and resets cache statistics.
 *     tags: [Cache]
 *     responses:
 *       200:
 *         description: Cache cleared successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *       429:
 *         description: Rate limit exceeded
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RateLimitError'
 */
cacheRouter.delete('/cache', clearCache);

/**
 * @openapi
 * /cache-status:
 *   get:
 *     summary: Get cache status
 *     description: Returns cache statistics including hits, misses, size, and average response time.
 *     tags: [Cache]
 *     responses:
 *       200:
 *         description: Cache status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CacheStatus'
 *       429:
 *         description: Rate limit exceeded
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RateLimitError'
 */
cacheRouter.get('/cache-status', getCacheStatus);

export default cacheRouter;
