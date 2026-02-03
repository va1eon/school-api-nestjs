import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { APP_GUARD, APP_PIPE } from '@nestjs/core'
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler'

import { globalValidationPipe, ThrottleConfigService } from '@/common'
import { appConfig, databaseConfig, jwtConfig, validate } from '@/config'
import { PrismaModule } from '@/modules/prisma/prisma.module'

import { AppController } from './app.controller'

@Module({
	imports: [
		// Config
		ConfigModule.forRoot({
			isGlobal: true,
			load: [appConfig, jwtConfig, databaseConfig],
			validate,
			validationOptions: {
				abortEarly: true,
			},
		}),

		// Rate Limiting
		ThrottlerModule.forRootAsync({
			imports: [ConfigModule],
			useClass: ThrottleConfigService,
		}),

		PrismaModule,
	],
	controllers: [AppController],
	providers: [
		// Глобальный пайпы
		{ provide: APP_PIPE, useValue: globalValidationPipe },

		// Глобальные гуарды
		{ provide: APP_GUARD, useClass: ThrottlerGuard },
	],
})
export class AppModule {}
