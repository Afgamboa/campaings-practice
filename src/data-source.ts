import "reflect-metadata"
import { DataSource } from "typeorm"
import { Campaign } from "./entities/campaigns.entity"
import { OutBoxEvents } from "./entities/outbox.entity"

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USERNAME ?? "postgres",
    password: process.env.DB_PASSWORD ?? "postgres",
    database: process.env.DB_DATABASE ?? "campaigns",
    // synchronize: process.env.NODE_ENV !== "production",
    logging: process.env.DB_LOGGING === "true",
    entities: [Campaign, OutBoxEvents],
    migrations: [
        'src/migrations/*.ts'
    ],
    subscribers: [],
})
