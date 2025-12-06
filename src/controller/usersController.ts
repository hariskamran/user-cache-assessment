import { Request, Response } from 'express';

import {userCache} from "../cache/LRUCache.js";
import {mockUsers} from "../data/mockUsers.js";
import {User, ErrorResponse} from "../types/index.js";

export async function getUserById(
    req: Request<{ id: string }>,
    res: Response<User | ErrorResponse>
): Promise<Response<User | ErrorResponse>> {
    const id = req.params.id;

    // Check cache first
    const cached: User | null = userCache.get(id);
    if (cached) return res.json(cached);

    // Simulate 200ms DB delay
    await new Promise(resolve => setTimeout(resolve, 200));

    // Get from mock data
    const user = mockUsers[Number(id)];
    if (!user) return res.status(404).json({ error: "User not found, Please check the id" });

    // Cache and return
    userCache.set(id, user);
    return res.json(user);
}