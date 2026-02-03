import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { ThrottlerModuleOptions, ThrottlerOptionsFactory } from '@nestjs/throttler'

@Injectable()
export class ThrottleConfigService implements ThrottlerOptionsFactory {
	constructor(private readonly configService: ConfigService) {}

	createThrottlerOptions(): ThrottlerModuleOptions {
		const nodeEnv = this.configService.getOrThrow<string>('app.nodeEnv')

		return {
			throttlers: this.getThrottlers(nodeEnv),
		}
	}

	private getThrottlers(nodeEnv: string) {
		const baseThrottlers = [
			{
				name: 'default',
				ttl: this.configService.getOrThrow<number>('app.throttle.ttl'),
				limit: this.configService.getOrThrow<number>('app.throttle.limit'),
			},
			{
				name: 'auth',
				ttl: this.configService.getOrThrow<number>('app.throttle.ttl'),
				limit: this.configService.getOrThrow<number>('app.throttle.authLimit'),
			},
		]

		if (nodeEnv === 'development') {
			return baseThrottlers.map(throttler => ({
				...throttler,
				limit: throttler.limit * 5,
			}))
		}

		return baseThrottlers
	}
}
