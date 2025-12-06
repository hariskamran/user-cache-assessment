import app from "./app.js";
import { userCache } from "./cache/LRUCache.js";

const port = process.env.PORT || 8000;

// Start background cleanup (every 10 seconds)
userCache.startCleanup(10000);

// Graceful shutdown
process.on("SIGTERM", () => {
  userCache.stopCleanup();
  process.exit(0);
});

process.on("SIGINT", () => {
  userCache.stopCleanup();
  process.exit(0);
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

