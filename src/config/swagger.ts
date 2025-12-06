import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'User Data API',
            version: '1.0.0',
            description: `A User Data API with advanced caching, rate limiting, and asynchronous processing.

## Features
- **LRU Cache**: 60-second TTL, max 100 entries
- **Rate Limiting**: 10 requests/minute, burst capacity of 5 requests/10 seconds
- **Async Processing**: Queue-based request handling with concurrency control
- **Request Coalescing**: Duplicate requests are merged

## Rate Limit Headers
All responses include rate limit headers:
- \`X-RateLimit-Limit-Minute\`: Max requests per minute
- \`X-RateLimit-Remaining-Minute\`: Remaining requests in current minute
- \`X-RateLimit-Limit-Burst\`: Max burst requests
- \`X-RateLimit-Remaining-Burst\`: Remaining burst requests
`,
            contact: {
                name: 'API Support'
            }
        },
        servers: [
            {
                url: 'http://localhost:8000',
                description: 'Development server'
            }
        ],
        components: {
            schemas: {
                User: {
                    type: 'object',
                    required: ['id', 'name', 'email'],
                    properties: {
                        id: {
                            type: 'integer',
                            description: 'The user ID',
                            example: 1
                        },
                        name: {
                            type: 'string',
                            description: "The user's name",
                            example: 'John Doe'
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            description: "The user's email address",
                            example: 'john@example.com'
                        }
                    }
                },
                CreateUserRequest: {
                    type: 'object',
                    required: ['name', 'email'],
                    properties: {
                        name: {
                            type: 'string',
                            description: "The user's name",
                            example: 'Bob Wilson'
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            description: "The user's email address",
                            example: 'bob@example.com'
                        }
                    }
                },
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        error: {
                            type: 'string',
                            description: 'Error message',
                            example: 'User not found'
                        }
                    }
                },
                RateLimitError: {
                    type: 'object',
                    properties: {
                        error: {
                            type: 'string',
                            description: 'Rate limit error message',
                            example: 'Rate limit exceeded. Max 10 requests per minute.'
                        },
                        retryAfter: {
                            type: 'integer',
                            description: 'Seconds until rate limit resets',
                            example: 30
                        }
                    }
                },
                CacheStatus: {
                    type: 'object',
                    properties: {
                        hits: {
                            type: 'integer',
                            description: 'Number of cache hits',
                            example: 42
                        },
                        misses: {
                            type: 'integer',
                            description: 'Number of cache misses',
                            example: 10
                        },
                        size: {
                            type: 'integer',
                            description: 'Current number of entries in cache',
                            example: 5
                        },
                        avgResponseTime: {
                            type: 'number',
                            description: 'Average response time in milliseconds',
                            example: 45
                        }
                    }
                },
                MessageResponse: {
                    type: 'object',
                    properties: {
                        message: {
                            type: 'string',
                            description: 'Success message',
                            example: 'Cache cleared successfully'
                        }
                    }
                },
                HealthResponse: {
                    type: 'object',
                    properties: {
                        status: {
                            type: 'string',
                            description: 'API health status',
                            example: 'ok'
                        },
                        version: {
                            type: 'string',
                            description: 'API version',
                            example: '1.0.0'
                        },
                        timestamp: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Current server time'
                        }
                    }
                }
            }
        },
        tags: [
            {
                name: 'Health',
                description: 'API health check endpoints'
            },
            {
                name: 'Users',
                description: 'User management endpoints'
            },
            {
                name: 'Cache',
                description: 'Cache management endpoints'
            }
        ]
    },
    apis: ['./src/routes/*.ts', './src/app.ts']
};

export const swaggerSpec = swaggerJsdoc(options);

