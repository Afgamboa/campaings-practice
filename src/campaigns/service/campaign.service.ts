import { ConflictException, Injectable } from '@nestjs/common';
import { Campaign } from '../../entities/campaigns.entity';
import { CreateCampaignDto } from '../../shared/dtos/campaigns.dto';
import { EntityManager } from 'typeorm';

const COMPARED_FIELDS = [
  'campaignName',
  'sellerId',
  'amount',
  'currency',
  'status',
] as const;

@Injectable()
export class CampaignsService {
  async createCampaign(
    createCampaignDto: CreateCampaignDto,
    idempotencyKey: string,
    manager: EntityManager,
  ) {
    const campaignRepository = manager.getRepository(Campaign);
    const existingCampaign = await campaignRepository.findOne({
      where: { idempotencyKey },
    });

    if (existingCampaign) {
      const isSamePayload =
        COMPARED_FIELDS.every(
          (field) => existingCampaign[field] === createCampaignDto[field],
        ) &&
        new Date(existingCampaign.startCampaignDate).getTime() ===
          createCampaignDto.startCampaignDate.getTime() &&
        new Date(existingCampaign.expiredCampaignDate).getTime() ===
          createCampaignDto.expiredCampaignDate.getTime();

      if (!isSamePayload) {
        throw new ConflictException(
          'The idempotency key is already used for a different campaign',
        );
      }

      return existingCampaign;
    }

    return campaignRepository.create({ ...createCampaignDto, idempotencyKey });
  }
}
