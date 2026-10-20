# KMCH Proactive Health Screening - PoC

React + TypeScript + Vite proof of concept for a proactive health screening
portal: a bilingual (Thai/English) multi-step screening form with dynamic,
rule-triggered modules, a mock recommendation engine, and a staff console.

## Run it

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # production build + type check
```

## Structure

- `src/types/screening.ts` - form state & recommendation-engine types
- `src/utils/requiredSteps.ts` - Core Gateway + trigger logic (dynamic step array)
- `src/utils/carePlanEngine.ts` - C1-C10 levels, red flags, SV1-SV12 care plan
- `src/context/ScreeningContext.tsx` - reducer-based state machine
- `src/data/` - service catalog, rule thresholds, mock patients, staff review seed data
- `src/hooks/useData.ts` - mock data-access layer; `TODO(api)` comments mark
  where each function should call the real Go REST API
- `src/components/form/steps/` - one component per form step
- `src/components/results/` - the `FilteredRecommendations` results dashboard
- `src/components/staff/` - staff console (red flag queue, criteria review, hospital info checklist)

Clinical thresholds and rule IDs follow `KMCH_Risk_Screening_Care_Plan_IOC_v1.3`
and `KMCH_Screening_Criteria_for_Hospital_Review_v1.0`. A few rules that
require staff-administered tools (Mini-Cog, 8Q, waist measurement) are
simplified for this PoC - see the `MOCK`/`TODO` comments in
`src/utils/carePlanEngine.ts`.
