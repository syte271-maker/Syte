import "dotenv/config";
import express from "express";
import cors from "cors";

import router from "./routes/index.js";
import connectDatabase from "./database/db.js";

const app = express();

connectDatabase();

app.use(cors())
app.use(express.json());
app.use(router);

export default app;
