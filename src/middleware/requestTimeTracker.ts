import { Request, Response, NextFunction } from 'express';

class ResponseTimeTracker {
    private times: number[] = [];

    record(ms: number): void {
        this.times.push(ms);
    }

    getAverage(): number {
        if (this.times.length === 0) return 0;
        return Math.round(this.times.reduce((a, b) => a + b, 0) / this.times.length);
    }

    reset(): void {
        this.times = [];
    }
}

// Singleton instance
export const responseTimeTracker = new ResponseTimeTracker();

export function trackResponseTime(_req: Request, res: Response, next: NextFunction): void {
    const startTime = Date.now();

    // Hook into response finish event
    res.on('finish', () => {
        const duration = Date.now() - startTime;
        responseTimeTracker.record(duration);
    });

    next();
}