import { CacheEntry, CacheStats, User } from "../types/index.js";

export class LRUCache<T> {
    private cache: Map<string, CacheEntry<T>>;
    readonly stats: CacheStats;
    private cleanupInterval: NodeJS.Timeout | null = null;

    constructor(private maxSize: number, private ttlMs: number) {
        this.cache = new Map();
        this.stats = { hits: 0, misses: 0, size: 0 };
    }

    get(key: string): T | null {
        const entry = this.cache.get(key);

        // Miss: entry doesn't exist
        if (!entry) {
            this.stats.misses++;
            return null;
        }

        // Miss: entry expired
        if (Date.now() - entry.timestamp > this.ttlMs) {
            this.cache.delete(key);
            this.stats.size--;
            this.stats.misses++;
            return null;
        }

        // Hit: move to end (most recently used)
        this.cache.delete(key);
        this.cache.set(key, entry);
        this.stats.hits++;
        return entry.data;
    }

    set(key: string, data: T): void {
        // If a key exists, delete it first (for LRU reordering)
        if (this.cache.has(key)) {
            this.cache.delete(key);
            this.stats.size--;
        }

        // Evict LRU if at capacity
        if (this.cache.size >= this.maxSize) {
            const lruKey: string | undefined = this.cache.keys().next().value;
            if (lruKey) {
                this.cache.delete(lruKey);
                this.stats.size--;
            }
        }

        this.cache.set(key, { data, timestamp: Date.now() });
        this.stats.size++;
    }

    getStats(): CacheStats {
        return { ...this.stats, size: this.cache.size };
    }

    // CLEAN UP SYSTEM
    private removeStaleEntries(): void {
        const now = Date.now();

        for (const [key, entry] of this.cache.entries()) {
            if (now - entry.timestamp > this.ttlMs) {
                this.cache.delete(key);
                this.stats.size--;
            }
        }
    }

    startCleanup(intervalMs: number = 10000): void {
        // Prevent multiple intervals
        if (this.cleanupInterval) return;

        this.cleanupInterval = setInterval(() => {
            this.removeStaleEntries();
        }, intervalMs);

        // Don't block Node.js from exiting
        this.cleanupInterval.unref();
    }

    stopCleanup(): void {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = null;
        }
    }
}

// Cache instance for user data: max 100 entries, 60-second TTL
export const userCache = new LRUCache<User>(100, 60000);