export interface NewOutBoxEvent {
  eventType: string;
  payload: Record<string, unknown>;
  campaignId: number;
  status: 'PENDING' | 'PUBLISHED' | 'FAILED';
  attempts: number;
  publishedAt?: Date | null;
}

export interface OutBoxEventDetail {
  eventId: number;
  eventType: string;
  payload: Record<string, unknown>;
  campaignId: number;
  status: 'PENDING' | 'PUBLISHED' | 'FAILED';
  attempts: number;
  publishedAt?: Date | null;
}

export interface CreateOutBoxEventResult {
  id: number;
}

export interface OutBoxRepository {
  create(
    data: NewOutBoxEvent,
    manager?: import('typeorm').EntityManager,
  ): Promise<CreateOutBoxEventResult>;

  findEvent(eventId: number): Promise<OutBoxEventDetail | null>;

  findPendingEvents(): Promise<OutBoxEventDetail[]>;

  update(
    status: Pick<NewOutBoxEvent, 'status'>,
    eventId: number,
    attempts: number,
    nextRetryAt?: Date | null,
  ): Promise<string>;
}
