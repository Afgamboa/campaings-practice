import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  Headers,
} from '@nestjs/common';
import { CreateCampaignUseCase } from '../../application/create-campaign/create-campaign-use-case';
import { ValidateIndepotencyInterceptor } from '../interceptors/validate-indepotency.interceptor';
import { CreateCampaignDto } from '../../shared/dtos/campaigns.dto';

@Controller('campaigns')
export class CampaignController {
  constructor(private readonly campaignUseCaseService: CreateCampaignUseCase) {}

  @Post()
  @UseInterceptors(ValidateIndepotencyInterceptor)
  async createCampaign(
    @Body() createCampaignDto: CreateCampaignDto,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    return await this.campaignUseCaseService.execute(
      createCampaignDto,
      idempotencyKey,
    );
  }
}
