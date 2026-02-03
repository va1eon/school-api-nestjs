import { Logger } from '@nestjs/common'

import { AppFactory } from '@/app'

async function bootstrap() {
	const logger = new Logger('Bootstrap')
	const factory = new AppFactory()

	const { app, port, apiPrefix, nodeEnv } = await factory.create()

	app.enableShutdownHooks()
	await app.listen(port)

	logger.log(`🚀 Application running on: http://localhost:${port}/${apiPrefix}`)
	logger.log(`🌍 Environment: ${nodeEnv}`)
}

bootstrap().catch(error => {
	console.error('❌ Failed to start application:', error)
	process.exit(1)
})
