import { registerAs } from '@nestjs/config'

export const appConfig = registerAs('app', () => ({
	nodeEnv: process.env.NODE_ENV || 'development',
	port: (process.env.APP_PORT && parseInt(process.env.APP_PORT)) || 3000,
	apiPrefix: process.env.APP_PREFIX || 'api',
	cors: {
		origin: (process.env.ALLOWED_ORIGIN || 'http://localhost:5173')
			.split(',')
			.map(origin => origin.trim()),
		methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
		allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
		exposedHeaders: ['X-Total-Count'],
		maxAge: 86400, // 24 часа
	},
	throttle: {
		ttl: (process.env.THROTTLE_TTL && parseInt(process.env.THROTTLE_TTL)) || 60000,
		limit: (process.env.THROTTLE_LIMIT && parseInt(process.env.THROTTLE_LIMIT)) || 100,
		authLimit: 5,
	},
}))

export type AppConfig = ReturnType<typeof appConfig>
