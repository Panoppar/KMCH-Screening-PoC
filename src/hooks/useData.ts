// Mock data-access layer. Every function here simulates a network call
// (random latency, same async signature a real fetch would have) so the
// call sites never need to change shape once a real backend exists.
//
// TODO(api): point these at the Go REST API, e.g.
//   const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/screenings`, { method: 'POST', body: JSON.stringify(payload) });
//   if (!res.ok) throw new Error(await res.text());
//   return res.json();
// Keep the function signatures stable so components never need to change.

import { PATIENT_PRESETS } from '../data/mockPatients';
import { SERVICE_CATALOG } from '../data/serviceCatalog';
import type { ServiceDefinition } from '../data/serviceCatalog';
import { buildCarePlan } from '../utils/carePlanEngine';
import type { CarePlan, ScreeningFormData } from '../types/screening';
import { loadHistory, saveRecord, type ScreeningRecord } from '../utils/screeningHistory';

const MOCK_LATENCY_MS = 220;

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), MOCK_LATENCY_MS));
}

export interface RedFlagQueueEntry {
  id: string;
  patientLabelTh: string;
  patientLabelEn: string;
  ageYears: number | null;
  sex: string | null;
  plan: CarePlan;
  createdAt: string;
  acknowledged: boolean;
  acknowledgedBy?: string;
}

// In-memory mutable store so an acknowledge action persists for the lifetime
// of the tab, mimicking a real backend's state.
let redFlagQueueStore: RedFlagQueueEntry[] | null = null;

function seedRedFlagQueue(): RedFlagQueueEntry[] {
  return PATIENT_PRESETS.map((p) => {
    const plan = buildCarePlan(p.data, {
      auditFullAdministered: true,
      barthelEligible: p.data.adlGateAnswer === 'yes',
    });
    return {
      id: p.id,
      patientLabelTh: p.labelTh,
      patientLabelEn: p.labelEn,
      ageYears: p.data.ageYears,
      sex: p.data.sex,
      plan,
      createdAt: new Date().toISOString(),
      acknowledged: false,
    };
  }).filter((entry) => entry.plan.hasRedFlag);
}

/**
 * Thin "repository" hooks. Each returns plain async functions rather than
 * wrapping React Query/SWR, so swapping the mock implementation for real
 * `fetch` calls to the Go API later doesn't change any component code.
 */
export function useData() {
  return {
    // TODO(api): GET /api/services
    fetchServiceCatalog: (): Promise<Record<string, ServiceDefinition>> => delay(SERVICE_CATALOG),

    // TODO(api): POST /api/screenings  { formData, pathway, targetedModule }
    submitScreening: (
      data: ScreeningFormData,
      flags: { auditFullAdministered: boolean; barthelEligible: boolean },
    ): Promise<CarePlan> => delay(buildCarePlan(data, flags)),

    // TODO(api): GET /api/line-users/:lineUserId/screenings  (newest first)
    fetchScreeningHistory: (lineUserId: string): Promise<ScreeningRecord[]> => delay(loadHistory(lineUserId)),

    // TODO(api): POST /api/screenings  { lineUserId, pathway, targetedModule, formData, carePlan }
    saveScreeningRecord: (record: ScreeningRecord): Promise<ScreeningRecord> => {
      saveRecord(record);
      return delay(record);
    },

    // TODO(api): GET /api/patient-presets (dev/demo only - would not exist in production)
    fetchPatientPresets: () => delay(PATIENT_PRESETS),

    // TODO(api): GET /api/staff/red-flag-queue
    fetchRedFlagQueue: (): Promise<RedFlagQueueEntry[]> => {
      if (!redFlagQueueStore) redFlagQueueStore = seedRedFlagQueue();
      return delay(redFlagQueueStore);
    },

    // TODO(api): POST /api/staff/red-flag-queue/:id/acknowledge  { acknowledgedBy }
    acknowledgeRedFlag: (id: string, acknowledgedBy: string): Promise<RedFlagQueueEntry[]> => {
      if (!redFlagQueueStore) redFlagQueueStore = seedRedFlagQueue();
      redFlagQueueStore = redFlagQueueStore.map((e) =>
        e.id === id ? { ...e, acknowledged: true, acknowledgedBy } : e,
      );
      return delay(redFlagQueueStore);
    },
  };
}
