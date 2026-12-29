import { ConflictException } from '@nestjs/common';
import { CampaignsService } from './campaign.service';
import { CreateCampaignDto } from '../../shared/dtos/campaigns.dto';

const dto: CreateCampaignDto = {
  campaignName: 'Promo Cyber Monday',
  sellerId: 98421,
  amount: 150000,
  currency: 'CLP',
  status: 'ACTIVE',
  startCampaignDate: new Date('2027-06-10T14:30:00Z'),
  expiredCampaignDate: new Date('2027-06-10T14:30:00Z'),
};

const managerWith = (existing: unknown) => {
  const repo = {
    findOne: jest.fn().mockResolvedValue(existing),
    create: jest.fn((data) => data),
  };
  return { repo, manager: { getRepository: () => repo } as never };
};

describe('CampaignsService', () => {
  const service = new CampaignsService();

  it('creates a new campaign when the key is unused', async () => {
    const { manager, repo } = managerWith(null);
    const result = await service.createCampaign(dto, 'key-1', manager);
    expect(repo.create).toHaveBeenCalledWith({ ...dto, idempotencyKey: 'key-1' });
    expect(result).toMatchObject({ idempotencyKey: 'key-1' });
  });

  it('returns the existing campaign on a replay with the same payload', async () => {
    const existing = { id: 1, ...dto, idempotencyKey: 'key-1' };
    const { manager } = managerWith(existing);
    await expect(service.createCampaign(dto, 'key-1', manager)).resolves.toBe(existing);
  });

  it('rejects the same key with a different payload', async () => {
    const existing = { id: 1, ...dto, amount: 1, idempotencyKey: 'key-1' };
    const { manager } = managerWith(existing);
    await expect(service.createCampaign(dto, 'key-1', manager)).rejects.toBeInstanceOf(ConflictException);
  });
});
