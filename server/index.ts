import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { createApp } from "./app";
import { config } from "./config";
import { connectDB } from "./database/connection";
import { seedDatabase } from "./database/seeders/dbSeeder";

import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
async function startServer() {
  const app = createApp();

  // Initialize DB & Seed
  connectDB()
    .then(() => seedDatabase())
    .catch((err) => console.error("❌ Pre-bootstrap database initialization failure:", err));

  // Vite middleware in dev or static files in production
  if (config.nodeEnv !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(config.port, "0.0.0.0", () => {
    console.log(`LocalBiz360 multi-tenant SaaS server running on http://0.0.0.0:${config.port}`);
  });
}

startServer().catch((err) => {
  console.error("❌ Failed to bootstrap LocalBiz360 server:", err);
});
