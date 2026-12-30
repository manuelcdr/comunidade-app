let sequence = 0;

/** Unique inside one browser. The database will generate its own ids. */
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${++sequence}`;
