import { Module } from '@nestjs/common';
import { SqsModule } from './messaging/sqs/sqs.module';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule } from '@nestjs/config';
import { OutboxWorkerService } from './outbox/services/outbox-worker.service';
import { CampaignController } from './campaigns/controller/campaign.controller';
import { CampaignsService } from './campaigns/service/campaign.service';
import { CreateCampaignUseCase } from './application/create-campaign/create-campaign-use-case';
import { OutBoxService } from './outbox/services/outbox.service';
import { OutBoxRepositoryImpl } from './outbox/repository/outbox.repository';
import { AppDataSource } from './data-source';
import { DataSource } from 'typeorm';
import 'reflect-metadata';

@Module({
  imports: [SqsModule, ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
    } )
  ],
  controllers: [CampaignController],
  providers: [
    CampaignsService,
    CreateCampaignUseCase,
    OutBoxService,
    OutboxWorkerService,
    {
      provide: 'OutBoxRepository',
      useClass: OutBoxRepositoryImpl,
    },
    {
      provide: DataSource,
      useValue: AppDataSource,
    },
  ],
})
export class AppModule {}
