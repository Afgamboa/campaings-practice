import { DataSource, EntityManager, IsNull, LessThanOrEqual } from 'typeorm';
import {
  CreateOutBoxEventResult,
  NewOutBoxEvent,
  OutBoxRepository,
  OutBoxEventDetail,
} from '../interfaces/outbox.interface';
import { OutBoxEvents } from '../../entities/outbox.entity';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class OutBoxRepositoryImpl implements OutBoxRepository {
  constructor(
    @Inject(DataSource)
    private readonly appSource: DataSource,
  ) {}

  async create(
    data: NewOutBoxEvent,
    manager?: EntityManager,
  ): Promise<CreateOutBoxEventResult> {
    const repository = (manager ?? this.appSource.manager).getRepository(
      OutBoxEvents,
    );
    const event = repository.create(data);
    const saved = await repository.save(event);
    return { id: saved.eventId };
  }

  async findEvent(eventId: number): Promise<OutBoxEventDetail | null> {
    const event = await this.appSource
      .getRepository(OutBoxEvents)
      .findOne({ where: { eventId } });
    return event || null;
  }

  async findPendingEvents(): Promise<OutBoxEventDetail[]> {
    const events = await this.appSource.getRepository(OutBoxEvents).find({
      where: [
        {
          status: 'PENDING',
          nextRetryAt: IsNull(),
        },
        {
          status: 'PENDING',
          nextRetryAt: LessThanOrEqual(new Date()),
        },
      ],
    });
    return events;
  }

  async update(
    status: Pick<NewOutBoxEvent, 'status'>,
    eventId: number,
    attempts: number,
    nextRetryAt?: Date | null,
  ): Promise<string> {
    const event = await this.appSource
      .getRepository(OutBoxEvents)
      .update({ eventId }, { ...status, attempts, nextRetryAt });

    return 'Event updated successfully';
  }
}
