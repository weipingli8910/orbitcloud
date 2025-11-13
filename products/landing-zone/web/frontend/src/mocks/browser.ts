import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

// This configures a Service Worker with the given request handlers.
// The worker will be started by MockProvider component
export const worker = setupWorker(...handlers);

