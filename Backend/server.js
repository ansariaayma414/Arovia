import app from "./app.js";
import { env } from "./src/config/env.js";
import { testDatabaseConnection } from "./src/config/db.js";

async function startServer() {
  try {
    await testDatabaseConnection();
    app.listen(env.port, () => {
      console.log(`Server running on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}


startServer();
