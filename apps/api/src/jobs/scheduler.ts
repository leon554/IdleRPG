import { randomUUID } from "node:crypto";
import { logger } from "../logging/logger.js";
import { runWithLogger } from "../logging/requestContext.js";

export type Job = {
    name: string;
    intervalMs: number;
    run: () => Promise<void>;
};

export function scheduleJob({ name, intervalMs, run }: Job) {
    let timer: NodeJS.Timeout | undefined;
    let stopped = false;
    let inFlight: Promise<void> | null = null;

    const tick = async () => {
        const startedAt = Date.now();
        const jobLogger = logger.child({ job: name, runId: randomUUID() });
        inFlight = runWithLogger(jobLogger, run)
            .then(() => jobLogger.debug({ ms: Date.now() - startedAt }, "job finished"))
            .catch((err) => jobLogger.error({ err, ms: Date.now() - startedAt }, "job failed"));

        await inFlight;
        inFlight = null;

        if (!stopped) timer = setTimeout(tick, intervalMs);
    };

    timer = setTimeout(tick, 0);

    return {
        async stop() {
            stopped = true;
            clearTimeout(timer);
            if (inFlight) await inFlight; 
        },
    };
}