import { scheduleJob, type Job } from "./scheduler.js";
import { marketJobs } from "../modules/market/market.jobs.js";

const jobs: Job[] = [
  ...marketJobs,
];

export function startJobs() {
  const running = jobs.map(scheduleJob);
  console.log("Background jobs started", { jobs: jobs.map((j) => j.name) });
  return () => Promise.all(running.map((j) => j.stop()));
}