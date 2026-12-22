// Patient app calls. The bearer token is the LINE ID token from LIFF; the backend
// verifies it with LINE and takes the LINE user id from it (never from the body).

import { send } from './client';
import type {
  BookingHandoffRequest,
  BookingHandoffResponse,
  ScreeningDraft,
  ScreeningRecord,
  SubmitScreeningRequest,
} from './types';
import { getIdToken } from '../line/session';

const tok = () => getIdToken();

export const patientApi = {
  async submitScreening(req: SubmitScreeningRequest): Promise<ScreeningRecord> {
    return (await send('POST', '/screenings', tok, req)).body as ScreeningRecord;
  },

  async listMyScreenings(): Promise<ScreeningRecord[]> {
    const res = (await send('GET', '/me/screenings', tok)).body as { items: ScreeningRecord[] };
    return res.items;
  },

  async getMyScreening(screeningId: string): Promise<ScreeningRecord> {
    return (await send('GET', `/me/screenings/${encodeURIComponent(screeningId)}`, tok)).body as ScreeningRecord;
  },

  async getDraft(): Promise<ScreeningDraft | null> {
    const res = await send('GET', '/me/screening-draft', tok);
    return res.status === 204 ? null : (res.body as ScreeningDraft);
  },

  async saveDraft(draft: ScreeningDraft): Promise<void> {
    await send('PUT', '/me/screening-draft', tok, draft);
  },

  async deleteDraft(): Promise<void> {
    await send('DELETE', '/me/screening-draft', tok);
  },

  async createBookingHandoff(req: BookingHandoffRequest): Promise<BookingHandoffResponse> {
    return (await send('POST', '/booking-handoffs', tok, req)).body as BookingHandoffResponse;
  },
};
