import { CampaignsService } from '../../campaigns/service/campaign.service';
import { CreateCampaignDto } from '../../shared/dtos/campaigns.dto';
import { AppDataSource } from '../../data-source';
import { ConflictException, Injectable } from '@nestjs/common';
import { OutBoxService } from '../../outbox/services/outbox.service';

@Injectable()
export class CreateCampaignUseCase {
  constructor(
    private readonly campaignService: CampaignsService,
    private readonly outBoxService: OutBoxService,
  ) {}

  async execute(campaignDto: CreateCampaignDto, idempotencyKey: string) {
    return AppDataSource.transaction(async (manager) => {
      const campaign = await this.campaignService.createCampaign(
        campaignDto,
        idempotencyKey,
        manager,
      );

      if (!campaign) {
        throw new ConflictException('No se pudo crear la campaña');
      }

      const isNewCampaign = campaign.id == null;
      const savedCampaign = isNewCampaign
        ? await manager.save(campaign)
        : campaign;

      if (isNewCampaign) {
        await this.outBoxService.createPendingEvent(
          savedCampaign.id,
          'CAMPAIGN_CREATED',
          {
            campaignId: savedCampaign.id,
            campaignName: savedCampaign.campaignName,
            sellerId: savedCampaign.sellerId,
            amount: savedCampaign.amount,
            currency: savedCampaign.currency,
            status: savedCampaign.status,
            startCampaignDate: savedCampaign.startCampaignDate,
            expiredCampaignDate: savedCampaign.expiredCampaignDate,
            idempotencyKey: savedCampaign.idempotencyKey,
          },
          manager,
        );
      }

      return savedCampaign;
    });
  }
}
