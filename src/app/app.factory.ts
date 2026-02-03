import { INestApplication, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import { ThrottlerGuard } from '@nestjs/throttler'
import compression from 'compression'
import helmet from 'helmet'

import { AppModule } from '@/app'
import { AppConfig } from '@/config'

export interface AppRuntime {
	app: INestApplication
	port: number
	apiPrefix: string
	nodeEnv: string
}

export class AppFactory {
	private readonly logger = new Logger(AppFactory.name)

	async create(): Promise<AppRuntime> {
		const nodeEnv = this.getEnv()

		const app = await NestFactory.create(AppModule, {
			logger: this.getLoggerConfig(nodeEnv),
		})

		const configService = app.get(ConfigService)
		const appConfig = this.getAppConfig(configService)
		const { apiPrefix, port, cors } = appConfig

		app.setGlobalPrefix(apiPrefix)
		this.setupMiddlewares(app, nodeEnv)
		this.setupCors(app, cors)

		return { app, port, apiPrefix, nodeEnv }
	}

	private getEnv(): AppConfig['nodeEnv'] {
		return process.env.NODE_ENV || 'development'
	}

	private getLoggerConfig(
		nodeEnv: AppConfig['nodeEnv']
	): ('verbose' | 'debug' | 'log' | 'warn' | 'error' | 'fatal')[] {
		const isProd = nodeEnv === 'production'

		return isProd ? ['error', 'warn', 'log'] : ['error', 'warn', 'log', 'debug', 'verbose']
	}

	private getAppConfig(configService: ConfigService): Omit<AppConfig, 'throttle' | 'nodeEnv'> {
		return {
			port: configService.getOrThrow<number>('app.port'),
			apiPrefix: configService.getOrThrow<string>('app.apiPrefix'),
			cors: configService.getOrThrow<AppConfig['cors']>('app.cors'),
		}
	}

	private setupMiddlewares(app: INestApplication, nodeEnv: AppConfig['nodeEnv']) {
		const isProd = nodeEnv === 'production'

		app.use(
			helmet({
				contentSecurityPolicy: isProd ? undefined : false,
				crossOriginEmbedderPolicy: false,
			})
		)

		app.use(compression())

		this.logger.debug('⚙️ Middleware configured')
	}

	private setupCors(app: INestApplication, cors: AppConfig['cors']) {
		const { origin, maxAge, methods, allowedHeaders, exposedHeaders } = cors
		app.enableCors({ origin, maxAge, methods, allowedHeaders, exposedHeaders })

		this.logger.debug(`🛡️ CORS enabled for: ${origin.join(', ')}`)
	}
}
