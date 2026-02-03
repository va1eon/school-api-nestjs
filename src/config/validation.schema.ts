import { z } from 'zod'

export const validationSchema = z.object({
	// App
	NODE_ENV: z.literal(['development', 'production', 'test']).default('development'),
	APP_PORT: z.number().min(1000).max(9999).default(3000),
	APP_PREFIX: z.string().default('api'),
	ALLOWED_ORIGIN: z.string().default('http://localhost:5173'),

	// Database
	POSTGRES_URI: z.string().nonempty(),

	// JWT
	JWT_SECRET: z.string().nonempty().min(32),
	JWT_EXPIRES_IN: z.string().default('15m'),
	JWT_REFRESH_SECRET: z.string().nonempty().min(32),
	JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

	// Rate limiting
	THROTTLE_TTL: z.number().default(60000),
	THROTTLE_LIMIT: z.number().default(100),
})
