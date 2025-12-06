# User Data API

A high-performance Express.js API with advanced caching, rate limiting, and asynchronous processing capabilities.

## Features

- **LRU Cache** - Least Recently Used cache with 60-second TTL and max 100 entries
- **Rate Limiting** - Sophisticated rate limiting with burst traffic handling
- **Async Processing** - Queue-based request handling with concurrency control
- **Request Coalescing** - Duplicate concurrent requests are merged into a single database call
- **OpenAPI Documentation** - Interactive Swagger UI at the root endpoint

## Tech Stack

- **Runtime**: Node.js with ESM modules
- **Framework**: Express.js 5.0
- **Language**: TypeScript
- **Documentation**: OpenAPI 3.0 / Swagger UI

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm

### Installation

```bash
# Install dependencies
pnpm install

# Build the project
pnpm run build

# Start development server (with hot reload)
pnpm run dev

# Start production server
pnpm run start
```

The server will start on `http://localhost:8000`

### Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm run dev` | Start development server with hot reload |
| `pnpm run build` | Compile TypeScript to JavaScript |
| `pnpm run start` | Start production server |
| `pnpm run lint` | Run ESLint |
| `pnpm run lint:fix` | Run ESLint with auto-fix |
| `pnpm run test:cache` | Run cache performance tests |
| `pnpm run test:ratelimit` | Run rate limiting tests |

## API Endpoints

### Documentation

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Swagger UI - Interactive API documentation |
| GET | `/openapi.json` | Raw OpenAPI specification |

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/status` | Health check with status, version, and timestamp |

### Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users/:id` | Get user by ID (cached) |
| POST | `/users` | Create a new user |

### Cache Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/cache-status` | Get cache statistics (hits, misses, size, avg response time) |
| DELETE | `/cache` | Clear the entire cache |

## Implementation Details

### Caching Strategy

The API uses a custom **LRU (Least Recently Used) Cache** implementation:

- **TTL**: 60 seconds - entries automatically expire after this time
- **Max Size**: 100 entries - when full, least recently used entries are evicted
- **Background Cleanup**: A background task runs every 10 seconds to remove stale entries
- **Statistics**: Tracks cache hits, misses, and current size

```
Cache Hit Flow:
Request → Check Cache → [HIT] → Return cached data (fast)

Cache Miss Flow:
Request → Check Cache → [MISS] → Queue → Fetch from DB → Cache → Return data
```

### Request Coalescing

When multiple concurrent requests arrive for the same user ID:

1. First request initiates the database fetch
2. Subsequent requests detect a pending request exists
3. All requests wait for the single database call to complete
4. All requests receive the same cached result

This prevents the "thundering herd" problem and reduces database load.

### Rate Limiting

The API implements a **dual-window rate limiting** strategy:

| Window | Limit | Purpose |
|--------|-------|---------|
| Per Minute | 10 requests | Sustained rate limit |
| Per 10 Seconds | 5 requests | Burst protection |

**Response Headers** (included in all responses):
- `X-RateLimit-Limit-Minute`: Maximum requests per minute (10)
- `X-RateLimit-Remaining-Minute`: Remaining requests in current minute
- `X-RateLimit-Limit-Burst`: Maximum burst requests (5)
- `X-RateLimit-Remaining-Burst`: Remaining burst requests

When rate limit is exceeded, the API returns:
- **Status**: `429 Too Many Requests`
- **Body**: `{ "error": "Rate limit exceeded...", "retryAfter": <seconds> }`

### Asynchronous Processing

The API uses an **array-based FIFO queue** for database operations:

- **Concurrency**: Configurable (default: 3 concurrent operations)
- **Non-blocking**: API can handle multiple simultaneous requests
- **Graceful Shutdown**: Queue drains pending jobs before server stops

```
Request Flow:
HTTP Request → Rate Limiter → Check Cache → Queue Job → Process → Cache Result → Response
```

## Project Structure

```
src/
├── app.ts                 # Express app configuration
├── index.ts               # Server entry point
├── cache/
│   └── LRUCache.ts        # LRU cache implementation
├── config/
│   └── swagger.ts         # OpenAPI/Swagger configuration
├── controller/
│   ├── cacheController.ts # Cache management handlers
│   └── usersController.ts # User CRUD handlers
├── data/
│   └── mockUsers.ts       # Mock user database
├── middleware/
│   ├── rateLimiter.ts     # Rate limiting middleware
│   └── requestTimeTracker.ts # Response time tracking
├── queue/
│   └── RequestQueue.ts    # Async request queue
├── routes/
│   ├── cache.ts           # Cache routes
│   └── users.ts           # User routes
├── scripts/
│   ├── testCache.js       # Cache performance tests
│   └── testRateLimit.js   # Rate limit tests
└── types/
    └── index.ts           # TypeScript type definitions
```

## Testing

### Cache Performance Test

```bash
pnpm run test:cache
```

Tests:
1. **Cache Hit vs Miss Latency** - Measures speedup from caching
2. **Concurrent Request Coalescing** - Verifies request deduplication
3. **Cache Statistics** - Validates cache-status endpoint

### Rate Limit Test

```bash
pnpm run test:ratelimit
```

Tests burst and sustained rate limiting behavior.

### Manual Testing with cURL

```bash
# Get user (first request - cache miss)
curl http://localhost:8000/users/1

# Get user (second request - cache hit, faster)
curl http://localhost:8000/users/1

# Create new user
curl -X POST http://localhost:8000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Bob Wilson", "email": "bob@example.com"}'

# Get cache status
curl http://localhost:8000/cache-status

# Clear cache
curl -X DELETE http://localhost:8000/cache

# Health check
curl http://localhost:8000/status
```

## API Documentation

Visit `http://localhost:8000` when the server is running to access the interactive Swagger UI documentation.

The raw OpenAPI specification is available at `http://localhost:8000/openapi.json`.

A static OpenAPI specification file is also available at `openapi.yaml` for IDE integration (e.g., WebStorm, VS Code).

## Mock Data

The API comes with pre-configured mock users:

```javascript
{
  1: { id: 1, name: "John Doe", email: "john@example.com" },
  2: { id: 2, name: "Jane Smith", email: "jane@example.com" },
  3: { id: 3, name: "Alice Johnson", email: "alice@example.com" }
}
```

New users created via `POST /users` are added to this mock database and automatically cached.

## Error Handling

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created (new user) |
| 400 | Bad Request (missing required fields) |
| 404 | User not found |
| 429 | Rate limit exceeded |
| 500 | Internal server error |

All error responses follow the format:
```json
{
  "error": "Error message description"
}
```

Rate limit errors include additional information:
```json
{
  "error": "Rate limit exceeded. Max 10 requests per minute.",
  "retryAfter": 30
}
```

## Monitoring

The API includes built-in monitoring capabilities:

- **Morgan Logging**: All requests are logged with method, URL, status, response time, and cache status
- **Response Time Tracking**: Average response times are tracked and available via `/cache-status`
- **Cache Statistics**: Real-time cache performance metrics (hits, misses, size)

Example log output:
```
GET /users/1 200 3.456 ms - HIT
GET /users/99 404 205.123 ms - MISS
POST /users 201 1.234 ms - -
```

## License

ISC
