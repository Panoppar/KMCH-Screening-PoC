import type { StepId } from '../../types/screening';
import { ConsentStep } from './steps/ConsentStep';
import { DemographicsStep } from './steps/DemographicsStep';
import { HistoryStep } from './steps/HistoryStep';
import { CaregiverStep } from './steps/CaregiverStep';
import { VaccinesStep } from './steps/VaccinesStep';
import { AnthroStep } from './steps/AnthroStep';
import { LifestyleStep } from './steps/LifestyleStep';
import { TriageGatesStep } from './steps/TriageGatesStep';
import { Phq9Step } from './steps/Phq9Step';
import { AuditFullStep } from './steps/AuditFullStep';
import { BarthelAdlStep } from './steps/BarthelAdlStep';
import { ElderCheckStep } from './steps/ElderCheckStep';
import { Ad8SelfStep } from './steps/Ad8SelfStep';
import { OccRiskStep } from './steps/OccRiskStep';
import { DependentsFields } from './shared/DependentsFields';
import { ReviewStep } from './steps/ReviewStep';
import { ModuleBasicsStep } from './steps/ModuleBasicsStep';
import { Mood2QStep } from './steps/Mood2QStep';

/**
 * Maps the current StepId (from the dynamic `requiredSteps` array) to its
 * step component. Adding a new conditional module only requires: (1) a new
 * StepId, (2) a trigger rule in utils/requiredSteps.ts, and (3) an entry
 * here - CoreForm itself never needs to change.
 */
export function DynamicStepRenderer({ stepId, part }: { stepId: StepId; part?: number }) {
  switch (stepId) {
    case 'consent':
      return <ConsentStep />;
    case 'demographics':
      return <DemographicsStep part={part} />;
    case 'history':
      return <HistoryStep part={part} />;
    case 'caregiver':
      return <CaregiverStep />;
    case 'elder-check':
      return <ElderCheckStep />;
    case 'vaccines':
      return <VaccinesStep part={part} />;
    case 'anthro':
      return <AnthroStep part={part} />;
    case 'lifestyle':
      return <LifestyleStep part={part} />;
    case 'triage-gates':
      return <TriageGatesStep part={part} />;
    case 'phq9':
      return <Phq9Step part={part} />;
    case 'audit-full':
      return <AuditFullStep part={part} />;
    case 'barthel-adl':
      return <BarthelAdlStep part={part} />;
    case 'ad8-self':
      return <Ad8SelfStep part={part} />;
    case 'occ-risk':
      return <OccRiskStep part={part} />;
    case 'dependents':
      return <DependentsFields />;
    case 'module-basics':
      return <ModuleBasicsStep />;
    case 'mood-2q':
      return <Mood2QStep />;
    case 'review':
      return <ReviewStep />;
    default:
      return null;
  }
}
