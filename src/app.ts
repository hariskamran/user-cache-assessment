import express, { Application } from "express";
import cors from "cors";
import morgan from "morgan";

import userRouter from "./routes/users.js";

const app: Application = express();

// Custom morgan token for cache status
morgan.token('cache-status', (_req, res) => {
    return (res as express.Response).locals.cacheStatus || '-';
});

app.use(morgan(':method :url :status :response-time ms - :cache-status'));
app.use(cors());
app.use(express.json()); // Modern replacement for body-parser
app.use(express.urlencoded({ extended: false }));

app.use('/', userRouter)

export default app;

