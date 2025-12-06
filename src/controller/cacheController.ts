import { Request, Response } from 'express';

import { userCache } from '../cache/LRUCache.js';
import { responseTimeTracker } from '../middleware/requestTimeTracker.js';
import {CacheStatusResponse, MessageResponse} from "../types/index.js";

/**
 * DELETE /cache - Clear the entire cache
 */
export function clearCache(
    _req: Request,
    res: Response<MessageResponse>
): Response<MessageResponse> {
    userCache.clear();
    return res.json({ message: 'Cache cleared successfully' });
}

/**
 * GET /cache-status - Return cache statistics
 */
export function getCacheStatus(
    _req: Request,
    res: Response<CacheStatusResponse>
): Response<CacheStatusResponse> {
    const stats = userCache.getStats();
    return res.json({
        ...stats,
        avgResponseTime: responseTimeTracker.getAverage()
    });
}