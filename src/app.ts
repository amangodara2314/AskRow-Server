import express from "express";
import cors from "cors";
import "dotenv/config";
import morgan from "morgan";
import router from "./routes.js";
import errorMiddleware from "./middlewares/error.middleware.js";

const app = express();

app.use(express.json());
app.use(morgan("dev"));

app.use(cors());

app.use("/api", router);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found", success: false });
});

app.use(errorMiddleware);

export default app;
