import { HttpContextToken } from '@angular/common/http';

/** Skips attaching the Authorization Bearer header for public endpoints like login. */
export const SKIP_AUTH = new HttpContextToken<boolean>(() => false);

/** Suppresses the global error snackbar when a form displays an inline role="alert" banner. */
export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);
