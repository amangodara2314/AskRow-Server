import { Router } from "express";
import databaseController from "./database.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { createDatabaseRequest } from "./database.validation.js";

const databaseRouter = Router();

databaseRouter.post(
  "/",
  validate(createDatabaseRequest),
  databaseController.createDatabase,
);

export default databaseRouter;
