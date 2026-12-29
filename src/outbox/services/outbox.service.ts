import { OutBoxRepository } from "../interfaces/outbox.interface";
import { EntityManager } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";

@Injectable()
export class OutBoxService {
    constructor(
        @Inject('OutBoxRepository')
        private readonly outBoxRepository: OutBoxRepository
    ) {}


    async createPendingEvent(
        campaignId: number,
        eventType: string,
        payload: Record<string, unknown>,
        manager: EntityManager,
    ) {
        
        return this.outBoxRepository.create({
            eventType,
            campaignId,
            payload,
            status: 'PENDING',
            attempts: 0,
        }, manager);
    }
}