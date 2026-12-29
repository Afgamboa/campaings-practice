import { Injectable, NestInterceptor, ExecutionContext, CallHandler, BadRequestException } from '@nestjs/common';

@Injectable()
export class ValidateIndepotencyInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const request = context.switchToHttp().getRequest();
    if (!request.headers['idempotency-key']) {
      throw new BadRequestException('Idempotency key is missing');
    }
    return next.handle();
  }
}
