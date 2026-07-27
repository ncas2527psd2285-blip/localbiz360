import express from "express";
import apiRouter from "./routes/index";
import { requestLogger } from "./middleware/loggerMiddleware";

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(requestLogger);

  // Mount API endpoints
  app.use("/api", apiRouter);

  return app;
}

export default createApp;
