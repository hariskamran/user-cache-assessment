import express, { Application, Request, Response } from "express";
import cors from "cors";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";

import userRouter from "./routes/users.js";
import cacheRouter from "./routes/cache.js";
import { rateLimiter } from "./middleware/rateLimiter.js";
import { trackResponseTime } from "./middleware/requestTimeTracker.js";
import { swaggerSpec } from "./config/swagger.js";

const app: Application = express();

// Custom morgan token for cache status
morgan.token('cache-status', (_req, res) => {
    return (res as express.Response).locals.cacheStatus || '-';
});

app.use(morgan(':method :url :status :response-time ms - :cache-status'));
app.use(cors());
app.use(express.json()); // Modern replacement for body-parser
app.use(express.urlencoded({ extended: false }));

// Apply response time tracking globally
app.use(trackResponseTime);

// Apply rate limiter globally
app.use(rateLimiter);

/**
 * @openapi
 * /status:
 *   get:
 *     summary: Health check
 *     description: Returns the API health status, version, and current timestamp.
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API is healthy
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthResponse'
 */
app.get('/status', (_req: Request, res: Response) => {
    res.json({
        status: 'ok',
        version: '1.0.0',
        timestamp: new Date().toISOString()
    });
});

// Raw OpenAPI spec as JSON
app.get('/openapi.json', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});

// Routes
app.use('/', userRouter);
app.use('/', cacheRouter);

// Swagger UI at root - must be after other routes to avoid conflicts
app.use('/', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

export default app;

