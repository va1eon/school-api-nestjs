import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

import { PrismaClient } from '@/prisma/generated/client'

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
	private readonly logger = new Logger(PrismaService.name)
	private pool: Pool

	constructor(private readonly configService: ConfigService) {
		const connectionString = configService.getOrThrow<string>('database.url')
		const nodeEnv = configService.getOrThrow<string>('app.nodeEnv')

		const pool = new Pool({
			connectionString,
			max: 10,
			idleTimeoutMillis: 30_000,
			connectionTimeoutMillis: 2000,
		})

		const adapter = new PrismaPg(pool)

		super({
			adapter,
			log:
				nodeEnv === 'development'
					? [
							{ level: 'query', emit: 'event' },
							{ level: 'error', emit: 'stdout' },
							{ level: 'warn', emit: 'stdout' },
						]
					: [{ level: 'error', emit: 'stdout' }],
		})

		this.pool = pool
	}

	async onModuleInit() {
		const start = Date.now()
		this.logger.log('Connecting the database...')
		try {
			await this.$connect()

			await this.verifyConnection()

			const ms = Date.now() - start
			this.logger.log(`Database connection established (time=${ms}ms)`)

			this.enableQueryLogging()
		} catch (error) {
			this.logger.error('Failed to initialize database connection', error)
			throw error
		}
	}

	async onModuleDestroy(): Promise<void> {
		this.logger.log('Shutting down database connection...')
		await this.$disconnect()
		await this.pool.end()
		this.logger.log('Database connection closed')
	}

	private async verifyConnection(): Promise<void> {
		await this.$queryRaw`SELECT 1`
	}

	private enableQueryLogging() {
		if (this.configService.getOrThrow<string>('app.nodeEnv') !== 'development') {
			return
		}

		// @ts-expect-error - событие $on для query
		this.$on('query', (e: { query: string; duration: number }) => {
			if (e.duration > 100) {
				this.logger.warn(`Slow query (${e.duration}ms): ${e.query}`)
			}
		})
	}
}
