import { Request, Response, NextFunction } from 'express';

import { RateLimitState } from '../types/index.js';

// Configuration
const MINUTE_WINDOW_MS = 60 * 1000;  // 60 seconds
const BURST_WINDOW_MS = 10 * 1000;   // 10 seconds
const MAX_REQUESTS_PER_MINUTE = 10;
const MAX_BURST_REQUESTS = 5;

// In-memory store for rate limit state per client
const rateLimitStore = new Map<string, RateLimitState>();

function getClientId(req: Request): string {
    // Use IP address as a client identifier
    return req.ip || req.socket.remoteAddress || 'unknown';
}

function cleanOldTimestamps(timestamps: number[], windowMs: number): number[] {
    const now = Date.now();
    return timestamps.filter(timestamp => now - timestamp < windowMs);
}

function calculateRetryAfter(timestamps: number[], windowMs: number, maxRequests: number): number {
    if (timestamps.length < maxRequests) return 0;

    // Find the oldest timestamp still in the window
    const oldestInWindow = timestamps[timestamps.length - maxRequests];
    const retryAfterMs = windowMs - (Date.now() - oldestInWindow);

    return Math.ceil(retryAfterMs / 1000); // Convert to seconds
}

export function rateLimiter(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    const clientId = getClientId(req);
    const now = Date.now();

    // Get or initialize the client state
    let state = rateLimitStore.get(clientId);
    if (!state) {
        state = { minuteTimestamps: [], burstTimestamps: [] };
    }

    // Clean old timestamps
    state.minuteTimestamps = cleanOldTimestamps(state.minuteTimestamps, MINUTE_WINDOW_MS);
    state.burstTimestamps = cleanOldTimestamps(state.burstTimestamps, BURST_WINDOW_MS);

    // Check burst limit (5 requests per 10 seconds)
    if (state.burstTimestamps.length >= MAX_BURST_REQUESTS) {
        const retryAfter = calculateRetryAfter(
            state.burstTimestamps,
            BURST_WINDOW_MS,
            MAX_BURST_REQUESTS
        );
        res.locals.cacheStatus = 'RATE_LIMITED_BURST';
        res.status(429).json({
            error: 'Burst limit exceeded. Max 5 requests per 10 seconds.',
            retryAfter
        });
        return;
    }

    // Check the minute limit (10 requests per minute)
    if (state.minuteTimestamps.length >= MAX_REQUESTS_PER_MINUTE) {
        const retryAfter = calculateRetryAfter(
            state.minuteTimestamps,
            MINUTE_WINDOW_MS,
            MAX_REQUESTS_PER_MINUTE
        );
        res.locals.cacheStatus = 'RATE_LIMITED_MINUTE';
        res.status(429).json({
            error: 'Rate limit exceeded. Max 10 requests per minute.',
            retryAfter
        });
        return;
    }

    // Record this request
    state.minuteTimestamps.push(now);
    state.burstTimestamps.push(now);
    rateLimitStore.set(clientId, state);

    // Add rate limit headers
    res.setHeader('X-RateLimit-Limit-Minute', MAX_REQUESTS_PER_MINUTE);
    res.setHeader('X-RateLimit-Remaining-Minute', MAX_REQUESTS_PER_MINUTE - state.minuteTimestamps.length);
    res.setHeader('X-RateLimit-Limit-Burst', MAX_BURST_REQUESTS);
    res.setHeader('X-RateLimit-Remaining-Burst', MAX_BURST_REQUESTS - state.burstTimestamps.length);

    next();
}