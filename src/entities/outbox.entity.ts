import { Entity, Column, PrimaryGeneratedColumn, Index } from 'typeorm';

@Entity('outbox_events')
@Index(['campaignId'])
export class OutBoxEvents {
  @PrimaryGeneratedColumn()
  eventId!: number;

  @Column()
  eventType!: string;

  @Column()
  campaignId!: number;

  @Column('jsonb')
  payload!: Record<string, unknown>;

  @Column()
  status!: 'PENDING' | 'PUBLISHED' | 'FAILED';

  @Column({ type: 'int', default: 0 })
  attempts!: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createAt!: Date;

  @Column({ type: 'timestamp', nullable: true })
  publishedAt!: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  nextRetryAt!: Date | null;
}
