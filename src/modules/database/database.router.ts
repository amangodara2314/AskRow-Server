import { Router } from "express";
import databaseController from "./database.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  createDatabaseRequest,
  getDatabasesRequest,
} from "./database.validation.js";
import authenticate from "../../middlewares/authenticate.middleware.js";

const databaseRouter = Router();

databaseRouter.use(authenticate);

databaseRouter.post(
  "/",
  validate(createDatabaseRequest),
  databaseController.createDatabase,
);

databaseRouter.get(
  "/",
  validate(getDatabasesRequest),
  databaseController.getDatabases,
);

export default databaseRouter;
