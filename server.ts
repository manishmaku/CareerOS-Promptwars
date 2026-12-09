import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import { createServer } from "http";
import path from "path";
import { careerRouter } from "./server/routes/career.ts";
import { githubRouter } from "./server/routes/github.ts";
import { createApiRateLimiter, securityHeaders } from "./server/validation.ts";

function resolvePort(): number {
  const portFlagIndex = process.argv.indexOf("--port");
  if (portFlagIndex !== -1 && process.argv[portFlagIndex + 1]) {
    const cliPort = Number(process.argv[portFlagIndex + 1]);
    if (Number.isInteger(cliPort) && cliPort > 0) return cliPort;
  }
  const envPort = Number(process.env.PORT);
  return Number.isInteger(envPort) && envPort > 0 ? envPort : 3000;
}

export const app = express();
const PORT = resolvePort();

app.disable("x-powered-by");
app.use(securityHeaders);
app.use(express.json({ limit: "1mb" }));

// Handle malformed JSON request bodies cleanly
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON request body." });
  }
  next(err);
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "CareerOS" });
});

app.use("/api", createApiRateLimiter({ windowMs: 60_000, maxRequests: 90, skipInTest: true }));
app.use("/api/career", careerRouter);
app.use("/api/github", githubRouter);

app.use("/api/*", (_req, res) => {
  res.status(404).json({ error: "API route not found." });
});

async function startServer() {
  const httpServer = createServer(app);

  if (process.env.NODE_ENV !== "production") {
    process.env.DISABLE_HMR = "true";
    const viteReady = import("vite").then(({ createServer: createViteServer }) =>
      createViteServer({
        server: {
          middlewareMode: true,
          hmr: false,
          watch: null,
        },
        appType: "spa",
      })
    );

    app.use(async (req, res, next) => {
      try {
        const vite = await viteReady;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distPath = path.join(import.meta.dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.on("error", (err) => {
    console.error("CareerOS server failed to listen:", err);
    process.exit(1);
  });

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`CareerOS server running at http://localhost:${PORT}`);
  });
}

if (process.env.NODE_ENV !== "test" && !process.env.VITEST) {
  startServer();
}
