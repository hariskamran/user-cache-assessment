import express, { Application } from "express";
import cors from "cors";
import morgan from "morgan";

const app: Application = express();

app.use(morgan("dev"));
app.use(cors());
app.use(express.json()); // Modern replacement for body-parser
app.use(express.urlencoded({ extended: false }));

export default app;

