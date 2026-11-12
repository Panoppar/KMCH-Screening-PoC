import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react';
import type {
  CarePlan,
  Pathway,
  ScreeningFormData,
  ScreeningState,
  StepId,
  TargetedModule,
} from '../types/screening';
import { createDefaultFormData } from '../utils/defaultFormData';
import { computeRequiredSteps } from '../utils/requiredSteps';

interface FullState extends ScreeningState {
  carePlan: CarePlan | null;
  /** Set while the person edits an answer opened from the review page. */
  returnToReview: boolean;
}

type Action =
  | { type: 'SELECT_PATHWAY'; pathway: Pathway; targetedModule: TargetedModule | null }
  | { type: 'UPDATE_FIELD'; field: keyof ScreeningFormData; value: ScreeningFormData[keyof ScreeningFormData] }
  | { type: 'LOAD_SAMPLE'; data: ScreeningFormData }
  | { type: 'GO_NEXT' }
  | { type: 'GO_PREV' }
  | { type: 'GO_TO_STEP'; index: number; returnToReview?: boolean }
  | { type: 'SUBMIT_SUCCESS'; carePlan: CarePlan }
  | { type: 'RESET' };

function initialState(): FullState {
  const data = createDefaultFormData();
  return {
    pathway: null,
    targetedModule: null,
    data,
    requiredSteps: computeRequiredSteps(data, null, null),
    currentStepIndex: 0,
    submitted: false,
    carePlan: null,
    returnToReview: false,
  };
}

/** Clamp the current step index into range after the required-steps array
 * changes shape (e.g. a trigger fires while the user is on the last step). */
function clampIndex(index: number, length: number): number {
  if (length === 0) return 0;
  return Math.min(Math.max(index, 0), length - 1);
}

function reducer(state: FullState, action: Action): FullState {
  switch (action.type) {
    case 'SELECT_PATHWAY': {
      const requiredSteps = computeRequiredSteps(state.data, action.pathway, action.targetedModule);
      // Switching module (or module -> whole) starts at the first step again;
      // answers in `data` are kept so nothing has to be re-typed.
      return {
        ...state,
        pathway: action.pathway,
        targetedModule: action.targetedModule,
        requiredSteps,
        currentStepIndex: 0,
        submitted: false,
      };
    }
    case 'UPDATE_FIELD': {
      const data = { ...state.data, [action.field]: action.value };
      // Recompute the dynamic step array every time a trigger-relevant field
      // changes - this is the "real-time field changes -> requiredSteps"
      // behavior the state machine is built around.
      const requiredSteps = computeRequiredSteps(data, state.pathway, state.targetedModule);
      return {
        ...state,
        data,
        requiredSteps,
        currentStepIndex: clampIndex(state.currentStepIndex, requiredSteps.length),
      };
    }
    case 'LOAD_SAMPLE': {
      const requiredSteps = computeRequiredSteps(action.data, state.pathway, state.targetedModule);
      return { ...state, data: action.data, requiredSteps, currentStepIndex: 0 };
    }
    case 'GO_NEXT':
      if (state.returnToReview) {
        return { ...state, returnToReview: false, currentStepIndex: state.requiredSteps.length - 1 };
      }
      return { ...state, currentStepIndex: clampIndex(state.currentStepIndex + 1, state.requiredSteps.length) };
    case 'GO_PREV':
      if (state.returnToReview) {
        return { ...state, returnToReview: false, currentStepIndex: state.requiredSteps.length - 1 };
      }
      return { ...state, currentStepIndex: clampIndex(state.currentStepIndex - 1, state.requiredSteps.length) };
    case 'GO_TO_STEP':
      return {
        ...state,
        returnToReview: action.returnToReview ?? false,
        currentStepIndex: clampIndex(action.index, state.requiredSteps.length),
      };
    case 'SUBMIT_SUCCESS':
      // K5: caregiver-answered AD8 about an unregistered older person is never kept.
      return {
        ...state,
        submitted: true,
        carePlan: action.carePlan,
        data: { ...state.data, elderSessions: [] },
      };
    case 'RESET':
      return initialState();
    default:
      return state;
  }
}

interface ScreeningContextValue {
  state: FullState;
  selectPathway: (pathway: Pathway, targetedModule: TargetedModule | null) => void;
  updateField: <K extends keyof ScreeningFormData>(field: K, value: ScreeningFormData[K]) => void;
  loadSample: (data: ScreeningFormData) => void;
  goNext: () => void;
  goPrev: () => void;
  goToStep: (index: number, returnToReview?: boolean) => void;
  submitSuccess: (carePlan: CarePlan) => void;
  reset: () => void;
  currentStepId: StepId | undefined;
}

const ScreeningContext = createContext<ScreeningContextValue | null>(null);

export function ScreeningProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  const value = useMemo<ScreeningContextValue>(
    () => ({
      state,
      selectPathway: (pathway, targetedModule) => dispatch({ type: 'SELECT_PATHWAY', pathway, targetedModule }),
      updateField: (field, value) =>
        dispatch({
          type: 'UPDATE_FIELD',
          field,
          value: value as ScreeningFormData[keyof ScreeningFormData],
        }),
      loadSample: (data) => dispatch({ type: 'LOAD_SAMPLE', data }),
      goNext: () => dispatch({ type: 'GO_NEXT' }),
      goPrev: () => dispatch({ type: 'GO_PREV' }),
      goToStep: (index, returnToReview) => dispatch({ type: 'GO_TO_STEP', index, returnToReview }),
      submitSuccess: (carePlan) => dispatch({ type: 'SUBMIT_SUCCESS', carePlan }),
      reset: () => dispatch({ type: 'RESET' }),
      currentStepId: state.requiredSteps[state.currentStepIndex],
    }),
    [state],
  );

  return <ScreeningContext.Provider value={value}>{children}</ScreeningContext.Provider>;
}

export function useScreening(): ScreeningContextValue {
  const ctx = useContext(ScreeningContext);
  if (!ctx) throw new Error('useScreening must be used within ScreeningProvider');
  return ctx;
}
