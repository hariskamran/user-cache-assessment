import { Request, Response } from 'express';

import {userCache} from "../cache/LRUCache.js";
import {mockUsers} from "../data/mockUsers.js";
import {User, ErrorResponse} from "../types/index.js";

const pendingRequests = new Map<string, Promise<User | null>>();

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

    // Check if there's already a pending request for this ID
    let pending: Promise<User | null> | undefined = pendingRequests.get(id);
    if (!pending) {
        // No, pending request - create one
        res.locals.cacheStatus = 'MISS';
        pending = fetchUser(id);
        pendingRequests.set(id, pending);
    } else {
        // Join existing request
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

async function fetchUser(id: string): Promise<User | null> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const user = mockUsers[Number(id)] ?? null;
    if (user) userCache.set(id, user);
    return user;
}