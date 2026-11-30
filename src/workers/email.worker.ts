import { Worker } from "bullmq";
import redis from "../config/redis.config.js";
import { sendEmailJob } from "../jobs/send-email.job.js";
import type { EmailJobData, EmailJobName } from "../queues/email.queue.js";

const emailWorker = new Worker<EmailJobData, void, EmailJobName>(
  "email-queue",
  sendEmailJob,
  {
    connection: redis,
    concurrency: 5,
  },
);

emailWorker.on("failed", (job, err) => {
  console.log(
    `Email worker failed to execute job with jobId ${job?.id}`,
    err.message,
  );
});

emailWorker.on("completed", (job) => {
  console.log(`Email worker has completed job with job id ${job.id}`);
});

emailWorker.on("error", (error) => {
  console.error("Email worker error : ", error);
});

export default emailWorker;
