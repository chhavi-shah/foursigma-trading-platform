# Trading Portfolio REST API (Sprint 2)

Implements the core backend required by the Sprint 2 brief: create orders, browse history, and view status.
Database name assumed: `trading_db`.

## Run
```bash
mvn spring-boot:run
```
Configure DB creds in `src/main/resources/application.properties`.

## Endpoints
- `GET /api/orders` — list all orders (history)
- `GET /api/orders/{id}` — get a single order
- `POST /api/orders` — create an order
  ```json
  { "stockTicker": "AAPL", "price": 190.50, "volume": 5, "side": "BUY" }
  ```
- `PATCH /api/orders/{id}/status` — update order status
  ```json
  { "statusCode": 1 }  // e.g., 1 = filled, 2 = cancelled
  ```
- `DELETE /api/orders/{id}` — delete (use sparingly; business rules apply)

## Notes
- Maps to your existing MySQL table `orders` inside `trading_db` (created in Sprint 1).
- No auth; single-user assumption per brief.
- Start with core; optional extras can be split into separate services later.
