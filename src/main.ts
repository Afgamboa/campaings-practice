import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { configureApp } from "./app.setup";
import { AppDataSource } from "./data-source";

async function bootstrap() {
  await AppDataSource.initialize();

  const app = await NestFactory.create(AppModule);

  configureApp(app);

  await app.listen(process.env.PORT ?? 3000);

  app.enableShutdownHooks();
  process.once("SIGINT", async () => {
    await app.close();
  });
  process.once("SIGTERM", async () => {
    await app.close();
  });
}
bootstrap();
