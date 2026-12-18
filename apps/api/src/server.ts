import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";

const PORT = Number(process.env.PORT ?? 3001);
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? "http://localhost:5173";

async function buildServer() {
  const app = Fastify({ logger: true });

  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        connectSrc: ["'self'", ALLOWED_ORIGIN],
      },
    },
  });

  await app.register(cors, {
    origin: ALLOWED_ORIGIN,
    credentials: true,
  });

  // Health check
  app.get("/api/health", async () => ({ status: "ok", region: "eu" }));

  // TODO: Phase 1 routes
  // - POST /api/auth/begin      → bank provider beginAuth()
  // - POST /api/auth/complete   → bank provider completeAuth()
  // - GET  /api/accounts        → bank provider fetchAccounts()
  // - GET  /api/transactions    → bank provider fetchTransactions()
  // - POST /api/consent/refresh → bank provider refreshConsent()
  // - CRUD /api/budgets
  // - CRUD /api/goals
  // - GET  /api/subscriptions
  // - GET  /api/cashflow

  return app;
}

const app = await buildServer();

try {
  await app.listen({ port: PORT, host: "0.0.0.0" });
  app.log.info(`Klokt API listening on :${PORT} (EU region)`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
