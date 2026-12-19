import {Injectable, Logger, OnModuleDestroy, OnModuleInit} from "@nestjs/common"
import {PrismaClient} from "../prisma/generated/client"
import {PrismaPg} from "@prisma/adapter-pg"
import {databaseUrl, errorDetails} from "@streamcat/core"

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    private readonly logger: Logger

    constructor() {
        const logger = new Logger("Database")
        const reportConnectionError = (error: Error) => logger.warn(`Database connection error ${errorDetails(error)}`)
        super({
            adapter: new PrismaPg(
                {connectionString: databaseUrl()},
                {onPoolError: reportConnectionError, onConnectionError: reportConnectionError}
            )
        })
        this.logger = logger
    }

    async onModuleInit() {
        try {
            await this.$connect()
            await this.$queryRaw`SELECT 1`
            this.logger.log("Database connected")
        } catch (error) {
            this.logger.error(`Database connection failed ${errorDetails(error)}`)
            throw error
        }
    }

    async onModuleDestroy() {
        await this.$disconnect()
    }
}
