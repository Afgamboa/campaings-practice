# Campaigns Integration Service

Middleware de integración (NestJS + TypeORM + PostgreSQL + SQS) que recibe campañas del autoservicio por API, las valida, las registra de forma idempotente y publica un evento para la plataforma de campañas usando el patrón **Transactional Outbox**.

## Flujo

```
POST /api/campaigns  (header Idempotency-Key)
        │
        ▼
 ValidationPipe + interceptor de Idempotency-Key
        │
        ▼
 CreateCampaignUseCase ── una sola transacción ──┐
   1. busca la campaña por idempotencyKey        │
   2. si existe y el payload es igual → la devuelve (replay seguro)
      si existe y el payload difiere → 409 Conflict
   3. si no existe → inserta campaña + evento CAMPAIGN_CREATED en outbox_events (PENDING)
        │
        ▼
 OutboxWorkerService (cron cada 5 s)
   lee eventos PENDING cuyo nextRetryAt ya venció → los envía a SQS
   ok     → PUBLISHED
   falla  → reintento con backoff exponencial (2 s, 4 s, 8 s…); tras 4 intentos → FAILED
```

Garantías:

- **Sin ventas duplicadas:** `idempotencyKey` es `UNIQUE` en BD; repetir la misma petición devuelve la campaña ya creada.
- **Sin eventos perdidos:** campaña y evento se guardan en la misma transacción; si SQS está caído el evento queda `PENDING` y se reintenta.
- **Entrega at-least-once:** el consumidor debe deduplicar por `idempotencyKey` / `campaignId`.

## Contrato

`POST /api/campaigns`

Headers: `Idempotency-Key: <string>` (obligatorio, 400 si falta)

```json
{
  "campaignName": "Promo Cyber Monday",
  "sellerId": 98421,
  "amount": 150000,
  "currency": "CLP",
  "status": "ACTIVE",
  "startCampaignDate": "2027-06-10T14:30:00Z",
  "expiredCampaignDate": "2027-06-10T14:30:00Z"
}
```

| Campo | Regla |
| --- | --- |
| `campaignName` | string no vacío |
| `sellerId` | entero ≥ 1 |
| `amount` | entero ≥ 0 |
| `currency` | código ISO de 3 letras mayúsculas |
| `status` | `ACTIVE` \| `INACTIVE` \| `EXPIRED` |
| `startCampaignDate`, `expiredCampaignDate` | fecha ISO 8601 |

`campaignId` (`id`) y `createdAt` los genera el servicio. Campos desconocidos se rechazan (400).

Respuestas: `201` campaña creada o replay idéntico · `400` validación / falta header · `409` misma key con payload distinto.

## Estructura

```
src/
  campaigns/    controller, interceptor de idempotencia y servicio de dominio
  application/  casos de uso (transacción campaña + outbox)
  outbox/       repositorio, servicio y worker que publica a SQS
  messaging/    cliente SQS
  entities/     Campaign, OutBoxEvents
  migrations/   migraciones TypeORM
  shared/dtos/  contrato de entrada
```

## Cómo correrlo

```bash
cp .env.example .env
docker compose up -d                                    # PostgreSQL
npm install
npm run typeorm -- migration:run -d src/data-source.ts  # crea tablas
npm run start:dev
```

SQS: apunta `AWS_ENDPOINT_URL` / `SQS_QUEUE_URL` a una cola real o a LocalStack.

```bash
curl -X POST localhost:3000/api/campaigns \
  -H 'Content-Type: application/json' -H 'Idempotency-Key: abc-123' \
  -d '{"campaignName":"Promo Cyber Monday","sellerId":98421,"amount":150000,"currency":"CLP","status":"ACTIVE","startCampaignDate":"2027-06-10T14:30:00Z","expiredCampaignDate":"2027-06-10T14:30:00Z"}'
```

## Tests

```bash
npm test
```

Los tests unitarios cubren la idempotencia del servicio. Nest 12 es ESM, por lo que Jest requiere Node ≥ 24.9.

## Pendientes / próximos pasos

- Locking (`FOR UPDATE SKIP LOCKED`) en el worker para correr varias réplicas sin duplicar envíos.
- Consumidor con deduplicación y DLQ para eventos `FAILED`; reconciliación periódica.
- Manejo de eventos fuera de orden (versionado por campaña).
- Logs estructurados, métricas y trazas (OpenTelemetry); tests de integración con PostgreSQL.
- Endpoints de lectura y actualización de campañas.
