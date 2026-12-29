import { Injectable } from '@nestjs/common';

import {
  SendMessageCommand,
  ReceiveMessageCommand,
  DeleteMessageCommand,
  CreateQueueCommand,
  ListQueuesCommand,
} from '@aws-sdk/client-sqs';

import { sqsClient } from './sqs.config';

@Injectable()
export class SqsService {
  private readonly queueUrl = process.env.SQS_QUEUE_URL!;

  async createQueue(queueName: string) {
    return sqsClient.send(
      new CreateQueueCommand({
        QueueName: queueName,
      }),
    );
  }

  async listQueues() {
    return sqsClient.send(
      new ListQueuesCommand({}),
    );
  }

  async sendMessage(message: object) {
    return sqsClient.send(
      new SendMessageCommand({
        QueueUrl: this.queueUrl,
        MessageBody: JSON.stringify(message),
      }),
    );
  }

  async receiveMessages() {
    return sqsClient.send(
      new ReceiveMessageCommand({
        QueueUrl: this.queueUrl,
        MaxNumberOfMessages: 10,
        WaitTimeSeconds: 10,
      }),
    );
  }

  async deleteMessage(receiptHandle: string) {
    return sqsClient.send(
      new DeleteMessageCommand({
        QueueUrl: this.queueUrl,
        ReceiptHandle: receiptHandle,
      }),
    );
  }
}