# Application Roadmap (Beyond Sprint 2)

If we had more time/resources, we would add:

## Near-term
- Portfolio service: track cash, positions, PnL; endpoints to compute holdings from trade history.
- Status workflow: 0=PENDING, 1=FILLED, 2=CANCELLED; auto-fill via dummy order filler webhook.
- Input validation & error handling (Bean Validation), enums, and constraints.

## Mid-term
- Live price microservice (Python/Flask) proxying marketdata.neueda.com for charts & quotes.
- Advice service (BUY/SELL/HOLD) using simple technical indicators (SMA/EMA/RSI) or a baseline ML.
- Swagger/OpenAPI docs & Docker Compose for local stack (API + MySQL).

## Long-term
- Auth (JWT) and multi-user accounts.
- Decomposition into multiple repos per service; CI/CD to deploy to a cloud (Render/Heroku/AWS).
- React UI with order entry, portfolio dashboard, charts, and status toasts.
