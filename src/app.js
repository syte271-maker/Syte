import "dotenv/config";
import express from "express";
import router from "./routes/index.js";
import connectDatabase from "./database/db.js";

const app = express();

connectDatabase();

app.use(express.json());
app.use(router);

export default app;
