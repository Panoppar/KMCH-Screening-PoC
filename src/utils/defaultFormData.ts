import type { ScreeningFormData } from '../types/screening';

/** Blank slate for the screening form; unanswered scale items use -1 so
 * "not answered yet" is distinguishable from a real zero score (G1 rule). */
export function createDefaultFormData(): ScreeningFormData {
  return {
    consentGiven: null,
    ageYears: null,
    sex: null,
    pregnant: null,
    gestationalWeeks: null,
    educationLevel: null,
    personType: null,
    coverageScheme: null,
    throughContract: null,
    employerName: '',
    occupation: '',
    postalCode: '',
    geoId: null,
    subdistrict: '',
    district: '',
    childrenInCare: [],

    chronicConditions: [],
    chronicOtherText: '',
    vaccineAffectingConditions: [],
    onDmHtMed: null,
    dmHtFollowup6m: null,
    complications: [],
    complicationNewThisMonth: null,
    familyHxDiabetes: null,
    medCount: null,
    admit12m: 0,
    er12m: 0,

    liveAlone: null,
    helpWhenSick: null,
    selfcareTasks: [],
    selfcareAbility: null,

    vaccineHistory: [],

    weightKg: null,
    heightCm: null,
    waistCm: null,
    measurementSource: 'self_report',
    lastFbs: null,
    lastFastingAtLeast8h: null,
    lastHba1cPercent: null,
    lastSbp: null,
    lastDbp: null,

    smoking: null,
    quitReady: null,
    auditC: [null, null, null],

    mood2Q: [null, null],

    adlGateAnswer: null,
    memoryGateAnswer: null,
    workGateAnswer: null,

    phq9: new Array(9).fill(-1),
    auditFull: new Array(7).fill(-1),

    barthelRespondent: null,
    barthelItems: new Array(10).fill(-1),

    occJobTitle: '',
    occYears: null,
    occHazards: [],
    occRiskLevelEmployer: null,
    occWorkSetting: null,
    occIndustries: [],
    occIndustryOther: '',
    occChemicals: [],
    occChemicalOther: '',
    occPhysical: [],

    healthCertPurposes: [],

    elderInCare: null,
    elderSessions: [],
    ad8Self: new Array(8).fill(null),
    minicogWordlist: null,
    minicogRecall: null,
    minicogClock: null,
    ad8InformantRelation: null,
    ad8Informant: new Array(8).fill(null),
    mmseTotal: null,
  };
}
