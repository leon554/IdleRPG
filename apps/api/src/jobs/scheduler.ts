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
        inFlight = run()
            .then(() => console.log("Job finished", { job: name, ms: Date.now() - startedAt }))
            .catch((err) => console.log("Job failed", { job: name, err }));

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