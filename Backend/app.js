import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./src/config/env.js";
import { pool } from "./src/config/db.js";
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


app.use("/auth",router)
app.use("/providers",providerRouter)
app.use("/admin",adminRouter)
app.use("/medicines",medicineRouter)
app.use("/blood",bloodRouter)
app.use("/resources",resourceRouter)

// Unknown routes & centralized error handler (must stay LAST)
// 404 handler (for unknown routes)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Error handler
app.use((err, _req, res, _next) => {
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});
export default app;
