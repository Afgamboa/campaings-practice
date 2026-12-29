import { Inject, Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import {
  OutBoxRepository,
  NewOutBoxEvent,
  OutBoxEventDetail,
} from '../interfaces/outbox.interface';

import { SqsService } from '../../messaging/sqs/sqs.service';

@Injectable()
export class OutboxWorkerService {
  constructor(
    @Inject('OutBoxRepository')
    private readonly outBoxRepository: OutBoxRepository,
    private readonly sqsService: SqsService,
  ) {}

  @Cron(CronExpression.EVERY_5_SECONDS)
  async findPendingEvents() {
    try {
      const events = await this.outBoxRepository.findPendingEvents();

      if (events.length === 0) {
        return;
      }

      const results = await Promise.allSettled(
        events.map((event) =>
          this.sqsService.sendMessage(event),
        ),
      );

      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          this.handleSuccessEvents(events[index]);
        }
        if (result.status === 'rejected') {
          this.handleFailedEvents(events[index], events[index].attempts + 1);
          console.error(
            `Failed to send event ${events[index].eventId} to SQS`,
            result.reason,
          );
        }
      });
    } catch (error) {
      console.error('Error processing pending events:', error);
    }
  }

  handleSuccessEvents(event: OutBoxEventDetail) {
    this.updateEventStatus(event.eventId, 'PUBLISHED', event.attempts, null);
  }

  handleFailedEvents(event: OutBoxEventDetail, attempts: number) {
    const status = attempts >= 4 ? 'FAILED' : 'PENDING';
    const delay = 2000 * Math.pow(2, attempts - 1);
    const nextRetryAt = new Date(Date.now() + delay);

    this.updateEventStatus(event.eventId, status, attempts, nextRetryAt);

    console.log(`Event ${event.eventId} attempt ${attempts}`);
  }

  async updateEventStatus(
    eventId: number,
    status: NewOutBoxEvent['status'],
    attempts: number,
    nextRetryAt?: Date | null,
  ) {
    try {
      await this.outBoxRepository.update(
        { status },
        eventId,
        attempts,
        nextRetryAt,
      );
    } catch (error) {
      console.error(
        `Error updating event ${eventId} status to ${status}:`,
        error,
      );
    }
  }

  async publishPendingEvents() {
    await this.findPendingEvents();
  }
}
