import { QueueJob, QueueStats } from '../types/index.js';

/**
 * A simple array-based FIFO queue for async processing.
 * Processes jobs with configurable concurrency to prevent overwhelming the system.
 *
 * @template T - The type of data in each job
 * @template R - The return type of the processor function
 */
export class RequestQueue<T, R> {
    private queue: QueueJob<T>[] = [];
    private processing: number = 0;
    private completed: number = 0;
    private isRunning: boolean = false;

    /**
     * Creates a new RequestQueue
     * @param processor - Function that processes each job's data
     * @param concurrency - Maximum number of jobs to process simultaneously
     */
    constructor(
        private processor: (data: T) => Promise<R>,
        private concurrency: number = 5
    ) {}

    /**
     * Adds a job to the queue and returns a promise that resolves when the job completes
     */
    enqueue(data: T): Promise<R> {
        return new Promise<R>((resolve, reject) => {
            const job: QueueJob<T> = {
                id: this.generateId(),
                data,
                resolve: resolve as (result: unknown) => void,
                reject,
                addedAt: Date.now()
            };

            this.queue.push(job);
            this.processNext();
        });
    }

    /**
     * Starts the queue processor
     */
    start(): void {
        if (this.isRunning) return;
        this.isRunning = true;
        this.processNext();
    }

    /**
     * Stops accepting new jobs (existing jobs will complete)
     */
    stop(): void {
        this.isRunning = false;
    }

    /**
     * Processes the next job(s) in the queue up to the concurrency limit
     */
    private processNext(): void {
        // Process jobs up to concurrency limit
        while (this.queue.length > 0 && this.processing < this.concurrency) {
            const job = this.queue.shift();
            if (!job) break;

            this.processing++;
            this.processJob(job);
        }
    }

    /**
     * Processes a single job
     */
    private async processJob(job: QueueJob<T>): Promise<void> {
        try {
            const result = await this.processor(job.data);
            job.resolve(result);
        } catch (error) {
            job.reject(error instanceof Error ? error : new Error(String(error)));
        } finally {
            this.processing--;
            this.completed++;
            // Process next job in queue
            this.processNext();
        }
    }

    /**
     * Returns current queue statistics
     */
    getStats(): QueueStats {
        return {
            pending: this.queue.length,
            processing: this.processing,
            completed: this.completed
        };
    }

    /**
     * Generates a unique job ID
     */
    private generateId(): string {
        return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }
}

