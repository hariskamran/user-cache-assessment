export interface CacheEntry<T> {
    data: T;
    timestamp: number;  // Date.now() when cached
}

export interface CacheStats {
    hits: number;
    misses: number;
    size: number;
}

export interface User {
    id: number;
    name: string;
    email: string;
}

export interface ErrorResponse {
    error: string;
}

export interface RateLimitState {
    minuteTimestamps: number[];
    burstTimestamps: number[];
}


// Queue types for async processing
export interface QueueJob<T> {
    id: string;
    data: T;
    resolve: (result: unknown) => void;
    reject: (error: Error) => void;
    addedAt: number;
}

export interface QueueStats {
    pending: number;
    processing: number;
    completed: number;
}

export interface UserFetchRequest {
    userId: string;
}

export interface CacheStatusResponse extends CacheStats {
    avgResponseTime: number;
}

export interface MessageResponse {
    message: string;
}