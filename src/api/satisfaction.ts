// Public satisfaction survey. No LINE session involved - unlike patient.ts,
// this sends no bearer token at all.

import { send } from './client';
import type { SatisfactionRequest } from './types';

export const satisfactionApi = {
  async submit(req: SatisfactionRequest): Promise<void> {
    await send('POST', '/satisfaction', () => null, req);
  },
};
