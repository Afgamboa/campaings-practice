import { Type } from 'class-transformer';
import {
  IsDate,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Min,
} from 'class-validator';

export const CAMPAIGN_STATUSES = ['ACTIVE', 'INACTIVE', 'EXPIRED'] as const;
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];

export class CreateCampaignDto {
  @IsString()
  @IsNotEmpty()
  campaignName!: string;

  @IsInt()
  @Min(1)
  sellerId!: number;

  @IsInt()
  @Min(0)
  amount!: number;

  @Matches(/^[A-Z]{3}$/, { message: 'currency must be a 3-letter ISO code' })
  currency!: string;

  @IsIn(CAMPAIGN_STATUSES)
  status!: CampaignStatus;

  @Type(() => Date)
  @IsDate()
  startCampaignDate!: Date;

  @Type(() => Date)
  @IsDate()
  expiredCampaignDate!: Date;
}
