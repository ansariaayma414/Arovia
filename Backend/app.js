import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./src/config/env.js";
import { pool } from "./src/config/db.js";
// import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import signupRouter from "./src/modules/auth/signup.routes.js";

const app = express();

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Health check: confirms both Express and MySQL are alive
app.get("/api/health", async (req, res, next) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({
      success: true,
      message: "Arovia API is running",
      database: "connected",
    });
  } catch (error) {
    next(error);
  }
});

// Unknown routes & centralized error handler (must stay LAST)
// app.use(notFoundHandler);
// app.use(errorHandler);
app.use("/signup",signupRouter)


export default app;
