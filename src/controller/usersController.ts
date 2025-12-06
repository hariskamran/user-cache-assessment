import { Request, Response } from 'express';

import { userCache } from "../cache/LRUCache.js";
import { mockUsers } from "../data/mockUsers.js";
import { User, ErrorResponse, UserFetchRequest } from "../types/index.js";
import { RequestQueue } from "../queue/RequestQueue.js";

// Request coalescing: track pending requests to avoid duplicate queue entries
const pendingRequests = new Map<string, Promise<User | null>>();

/**
 * Processor function for the queue - simulates database fetch with 200 ms delay
 */
async function processUserFetch(request: UserFetchRequest): Promise<User | null> {
    // Simulate database delay
    await new Promise(resolve => setTimeout(resolve, 200));

    const user = mockUsers[Number(request.userId)] ?? null;

    // Cache the result if the user exists
    if (user) {
        userCache.set(request.userId, user);
    }

    return user;
}

// Create the request queue with concurrency of 5
export const userFetchQueue = new RequestQueue<UserFetchRequest, User | null>(
    processUserFetch,
    5 // Process up to 5 requests simultaneously
);

export async function getUserById(
    req: Request<{ id: string }>,
    res: Response<User | ErrorResponse>
): Promise<Response<User | ErrorResponse>> {
    const id = req.params.id;

    // Check cache first
    const cached: User | null = userCache.get(id);
    if (cached) {
        res.locals.cacheStatus = 'HIT';
        return res.json(cached);
    }

    // Check if there's already a pending request for this ID (request coalescing)
    let pending: Promise<User | null> | undefined = pendingRequests.get(id);
    if (!pending) {
        // No, pending request - enqueue a new job
        res.locals.cacheStatus = 'MISS';
        pending = userFetchQueue.enqueue({ userId: id });
        pendingRequests.set(id, pending);
    } else {
        // Join existing request (coalescing)
        res.locals.cacheStatus = 'COALESCE';
    }

    // Wait for the result (either our fetch or someone else's)
    const user: User | null = await pending;

    // Remove from pending requests
    pendingRequests.delete(id);

    // Return result
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.json(user);
}

/**
 * POST /users - Create a new user
 */
export function createUser(
    req: Request<object, User | ErrorResponse, { name?: string; email?: string }>,
    res: Response<User | ErrorResponse>
): Response<User | ErrorResponse> {
    const { name, email } = req.body;

    // Validate input
    if (!name || !email) {
        return res.status(400).json({ error: 'Name and email are required' });
    }

    // Generate a new I D (max existing ID + 1)
    const existingIds = Object.keys(mockUsers).map(Number);
    const newId = existingIds.length > 0 ? Math.max(...existingIds) + 1 : 1;

    // Create user
    const newUser: User = { id: newId, name, email };

    // Add to mock data
    mockUsers[newId] = newUser;

    // Cache the new user
    userCache.set(String(newId), newUser);

    res.locals.cacheStatus = 'CREATED';
    return res.status(201).json(newUser);
}