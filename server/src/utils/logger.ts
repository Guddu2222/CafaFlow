import { env } from '../config/env.js';

export const logger = {
  info: (message: string, meta?: any) => {
    console.log(`[INFO] ${new Date().toISOString()} - ${message}`, meta ? JSON.stringify(meta) : '');
  },
  warn: (message: string, meta?: any) => {
    console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, meta ? JSON.stringify(meta) : '');
  },
  error: (message: string, error?: any) => {
    // Sanitized error logging (no sensitive data)
    const errMessage = error instanceof Error ? error.message : error;
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, errMessage);
    if (env.NODE_ENV === 'development' && error instanceof Error && error.stack) {
      console.error(error.stack);
    }
  },
};
