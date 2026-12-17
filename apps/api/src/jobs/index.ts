import { scheduleJob, type Job } from "./scheduler.js";
import { logger } from "../logging/logger.js";
import { marketJobs } from "../modules/market/market.jobs.js";
import { taskJobs } from "../modules/task/task.jobs.js";
import { notificationJobs } from "../modules/notification/notification.jobs.js";
import { lotteryJobs } from "../modules/lottery/lottery.job.js";
import { economyJobs } from "../modules/economy/economy.jobs.js";

const jobs: Job[] = [
  ...marketJobs,
  ...taskJobs,
  ...notificationJobs,
  ...lotteryJobs,
  ...economyJobs,
];

export function startJobs() {
  const running = jobs.map(scheduleJob);
  logger.info({ jobs: jobs.map((j) => j.name) }, "background jobs started");
  return () => Promise.all(running.map((j) => j.stop()));
}