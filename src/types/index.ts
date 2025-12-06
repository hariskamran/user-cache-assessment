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