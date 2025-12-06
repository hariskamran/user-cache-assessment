import express, { Application } from "express";
import cors from "cors";
import morgan from "morgan";

import userRouter from "./routes/users.js";

const app: Application = express();

app.use(morgan("dev"));
app.use(cors());
app.use(express.json()); // Modern replacement for body-parser
app.use(express.urlencoded({ extended: false }));

app.use('/', userRouter)

export default app;

