import { Logger } from '@nestjs/common'
import { z } from 'zod'

export const envShema = z.object({
	// App
	NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
	APP_PORT: z.coerce.number().min(1000).max(9999).default(3000),
	APP_PREFIX: z.string().default('api'),
	ALLOWED_ORIGIN: z.string().default('http://localhost:5173'),

	// Database
	POSTGRES_URI: z.string().min(1, 'POSTGRES_URI is required'),

	// JWT
	JWT_SECRET: z.string().min(32),
	JWT_EXPIRES_IN: z.string().default('15m'),
	JWT_REFRESH_SECRET: z.string().min(32),
	JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

	// Rate limiting
	THROTTLE_TTL: z.coerce.number().default(60000),
	THROTTLE_LIMIT: z.coerce.number().default(100),
})

export type EnvShema = z.infer<typeof envShema>

export function validate(config: Record<string, unknown>): EnvShema {
	const logger = new Logger(validate.name)
	const result = envShema.safeParse(config)

	if (!result.success) {
		const errors = z.treeifyError(result.error)
		logger.error('❌ Environment validation failed:', errors.properties)
		throw new Error('Invalid environment variables')
	}

	return result.data
}
