import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./src/config/env.js";
import { pool } from "./src/config/db.js";
// import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import router from "./src/modules/auth/auth.routes.js";
import providerRouter from "./src/modules/providers/provider.routes.js";
import adminRouter from "./src/modules/admin/admin.routes.js";
import medicineRouter from "./src/modules/medicines/medicine.routes.js";
import bloodRouter from "./src/modules/blood/blood.routes.js";
import resourceRouter from "./src/modules/resources/resource.routes.js";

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
app.use("/auth",router)
app.use("/provider",providerRouter)
app.use("/admin",adminRouter)
app.use("/medicine",medicineRouter)
app.use("/blood",bloodRouter)
app.use("/resources",resourceRouter)

export default app;
