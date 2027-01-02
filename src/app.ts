import express from "express";
import cors from "cors";
import morgan from "morgan";
import router from "./routes.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import cookieParser from "cookie-parser";
import "dotenv/config";
const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  }),
);

app.use("/api", router);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found", success: false });
});

app.use(errorMiddleware);

export default app;
