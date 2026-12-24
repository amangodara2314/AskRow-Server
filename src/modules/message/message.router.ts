import { Router } from "express";
import messageController from "./message.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { createMessage } from "./message.validation.js";

const messageRouter = Router();

messageRouter.post("/", validate(createMessage), messageController.message);

export default messageRouter;
