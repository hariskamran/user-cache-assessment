import app from "./app.js";
import { userCache } from "./cache/LRUCache.js";
import { userFetchQueue } from "./controller/usersController.js";

const port: string | 8000 = process.env.PORT || 8000;

// Start background cleanup (every 10 seconds)
userCache.startCleanup(10000);

// Start the request queue processor
userFetchQueue.start();
console.log("Request queue processor started");

// Graceful shutdown
process.on("SIGTERM", () => {
  userFetchQueue.stop();
  userCache.stopCleanup();
  process.exit(0);
});

process.on("SIGINT", () => {
  userFetchQueue.stop();
  userCache.stopCleanup();
  process.exit(0);
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

