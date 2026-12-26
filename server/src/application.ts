import express from "express";
import router from "./features/urls/urls.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import { notFoundHandler } from "./middlewares/notFound.middleware.js";
import cors from "cors";
import type { RequestHandler } from "express";
import connectDB from "./config/db.js";

const app = express();

const productionFrontendOrigin = process.env.CLIENT_URL?.trim().replace(/\/+$/, "");
const allowedOrigins = new Set([
  "http://localhost:5173",
  ...(productionFrontendOrigin ? [productionFrontendOrigin] : []),
]);

const corsOptions = {
  origin: (origin: string | undefined, callback: (error: Error | null, allowed?: boolean) => void) => {
    callback(null, !origin || allowedOrigins.has(origin));
  },
  methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

const ensureDatabaseConnection: RequestHandler = async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
};

app.use(
  cors(corsOptions)
)

app.use(express.json());
app.use(ensureDatabaseConnection);

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend is running",
  });
});

app.use(router)

app.use(notFoundHandler)

app.use(errorHandler)


export default app;
