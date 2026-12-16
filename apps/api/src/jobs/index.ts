import { scheduleJob, type Job } from "./scheduler.js";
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
  console.log("Background jobs started", { jobs: jobs.map((j) => j.name) });
  return () => Promise.all(running.map((j) => j.stop()));
}