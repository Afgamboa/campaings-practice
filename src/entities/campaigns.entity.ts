import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import type { CampaignStatus } from '../shared/dtos/campaigns.dto';

@Entity('campaigns')
export class Campaign {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  campaignName!: string;

  @Column({ type: 'int' })
  sellerId!: number;

  @Column({ type: 'int' })
  amount!: number;

  @Column({ type: 'varchar', length: 3 })
  currency!: string;

  @Column({ type: 'varchar' })
  status!: CampaignStatus;

  @Column({ type: 'timestamptz' })
  startCampaignDate!: Date;

  @Column({ type: 'timestamptz' })
  expiredCampaignDate!: Date;

  @Column({ unique: true })
  idempotencyKey!: string;

  @Column({ type: 'timestamptz', default: () => 'now()' })
  createdAt!: Date;
}
