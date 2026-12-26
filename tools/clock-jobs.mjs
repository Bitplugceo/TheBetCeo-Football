/* Design: The jobs the clock watches. every: at the latest this long after the last start; inputs: what the job is started with. */
const HOUR = 3600e3;
export const JOBS = { "clock.yml": { every: 1.4 * HOUR }, "past.yml": { every: 22 * HOUR, inputs: {} }, "report.yml": { every: 7 * 24 * HOUR, inputs: {} } };
