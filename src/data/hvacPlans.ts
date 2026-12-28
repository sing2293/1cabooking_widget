// The HVAC maintenance plans the customer can pick: the 20 yearly plans of
// 2026-12-28 (Anuj: "We just need these new 20 plans, not old ones"). They are
// sold per piece of equipment, paid once a year, and shown with what that
// comes to a month.
//
// THIS LIST EXISTS THREE TIMES: the internal tool (src/data/hvacPlans.ts, with
// the ServiceTitan ids), the customer website and the widget (identical in
// both). Change a plan in one, change it in all three. The page only sends a
// plan's key; the price charged is the internal tool's.
export interface Bi { en: string; fr: string }

/** What the customer has. 'wh' = furnace + central A/C + tankless water heater. */
export type PlanEquip = 'furnace' | 'ac' | 'hp' | 'boiler' | 'tankless' | 'furn-ac' | 'furn-hp' | 'wh';
export type PlanTier = 'mnt' | 'pro';
/** Cleaning every 2 years, done by ServiceMonster: dryer vent, or duct + dryer vent. */
export type PlanCleaning = '' | 'dv' | 'cln';

export interface HvacPlanInfo {
  key: string;
  equip: PlanEquip;
  tier: PlanTier;
  cleaning: PlanCleaning;
  name: Bi;
  /** The year, before tax. */
  annual: number;
  /** The yearly tune-ups, by their ServiceTitan service names. */
  services: string[];
}

export const PLAN_EQUIPMENT: { key: PlanEquip; label: Bi; services: string[] }[] = [
  { key: 'furnace', label: { en: 'Furnace', fr: 'Fournaise' }, services: ['Furnace Tune Up'] },
  { key: 'ac', label: { en: 'Central A/C', fr: 'Climatiseur central' }, services: ['Cooling Tune-up'] },
  { key: 'hp', label: { en: 'Heat Pump', fr: 'Thermopompe' }, services: ['Heatpump Tune Up'] },
  { key: 'boiler', label: { en: 'Boiler', fr: 'Chaudière' }, services: ['Boiler Tune-up'] },
  { key: 'tankless', label: { en: 'Tankless Water Heater', fr: 'Chauffe-eau sans réservoir' }, services: ['Tankless Water Heater Flush'] },
  { key: 'furn-ac', label: { en: 'Furnace + Central A/C', fr: 'Fournaise + climatiseur central' }, services: ['Furnace Tune Up', 'Cooling Tune-up'] },
  { key: 'furn-hp', label: { en: 'Furnace + Heat Pump', fr: 'Fournaise + thermopompe' }, services: ['Furnace Tune Up', 'Heatpump Tune Up'] },
  { key: 'wh', label: { en: 'Whole Home', fr: 'Maison complète' }, services: ['Furnace Tune Up', 'Cooling Tune-up', 'Tankless Water Heater Flush'] },
];

export const PLAN_CLEANING: { key: PlanCleaning; label: Bi }[] = [
  { key: '', label: { en: 'Standard', fr: 'Standard' } },
  { key: 'dv', label: { en: '+ Dryer Vent', fr: '+ conduit de sécheuse' } },
  { key: 'cln', label: { en: '+ Duct & Dryer Vent', fr: '+ conduits d’air et de sécheuse' } },
];

export const PLAN_TIER: Record<PlanTier, Bi> = {
  mnt: { en: 'Maintenance', fr: 'Entretien' },
  pro: { en: 'Protection + Maintenance', fr: 'Protection + entretien' },
};

/** A tune-up as the customer reads it. */
export const PLAN_SERVICE_LABEL: Record<string, Bi> = {
  'Furnace Tune Up': { en: 'Yearly furnace tune-up', fr: 'Mise au point annuelle de la fournaise' },
  'Cooling Tune-up': { en: 'Yearly central A/C tune-up', fr: 'Mise au point annuelle du climatiseur central' },
  'Heatpump Tune Up': { en: 'Yearly heat pump tune-up', fr: 'Mise au point annuelle de la thermopompe' },
  'Boiler Tune-up': { en: 'Yearly boiler tune-up', fr: 'Mise au point annuelle de la chaudière' },
  'Tankless Water Heater Flush': { en: 'Yearly tankless water heater flush', fr: 'Rinçage annuel du chauffe-eau sans réservoir' },
};

const ROWS: [equip: PlanEquip, tier: PlanTier, cleaning: PlanCleaning, annual: number][] = [
  ['furnace', 'mnt', '', 219.45],
  ['furnace', 'pro', '', 439.45],
  ['ac', 'mnt', '', 219.45],
  ['ac', 'pro', '', 439.45],
  ['hp', 'mnt', '', 219.45],
  ['hp', 'pro', '', 439.45],
  ['boiler', 'mnt', '', 219.45],
  ['boiler', 'pro', '', 439.45],
  ['tankless', 'mnt', '', 219.45],
  ['tankless', 'pro', '', 439.45],
  ['furn-ac', 'mnt', '', 329.45],
  ['furn-ac', 'pro', '', 659.45],
  ['furn-hp', 'mnt', '', 329.45],
  ['furn-hp', 'pro', '', 659.45],
  ['wh', 'mnt', '', 439.45],
  ['wh', 'pro', '', 989.45],
  ['wh', 'mnt', 'dv', 527.45],
  ['wh', 'pro', 'dv', 1077.45],
  ['wh', 'mnt', 'cln', 604.45],
  ['wh', 'pro', 'cln', 1154.45],
];

export const HVAC_PLANS: HvacPlanInfo[] = ROWS.map(([equip, tier, cleaning, annual]) => {
  const eq = PLAN_EQUIPMENT.find((e) => e.key === equip)!;
  const extra: Bi = cleaning === 'dv' ? { en: ' + Dryer Vent', fr: ' + conduit de sécheuse' }
    : cleaning === 'cln' ? { en: ' + Duct & Dryer Vent', fr: ' + conduits d’air et de sécheuse' } : { en: '', fr: '' };
  return {
    key: `${equip}${cleaning ? `-${cleaning}` : ''}-${tier}`,
    equip, tier, cleaning, annual, services: eq.services,
    // The English name is ServiceTitan's own.
    name: { en: `${eq.label.en}${extra.en} ${PLAN_TIER[tier].en} Plan`, fr: `Plan ${PLAN_TIER[tier].fr} — ${eq.label.fr}${extra.fr}` },
  };
});

export const hvacPlanByKey = (key: string): HvacPlanInfo | null => HVAC_PLANS.find((p) => p.key === key) || null;
/** The year as a monthly figure, as ServiceTitan's invoice line words it: 12
 *  months for the price of 11 (Anuj 2026-12-28). Never billed that way. */
export const annualPerMonth = (p: { annual: number }): number => Math.round((p.annual / 11) * 100) / 100;

/** What a member gets besides the tune-ups (the staff guide's rules). */
export function planExtras(p: HvacPlanInfo): Bi[] {
  return [
    { en: '10% off eligible repairs', fr: '10 % de rabais sur les réparations admissibles' },
    { en: 'Priority scheduling and a digital service report', fr: 'Rendez-vous prioritaires et rapport de service numérique' },
    ...(p.cleaning ? [p.cleaning === 'dv'
      ? { en: 'Dryer vent cleaning every 2 years', fr: 'Nettoyage du conduit de sécheuse aux 2 ans' }
      : { en: 'Duct and dryer vent cleaning every 2 years', fr: 'Nettoyage des conduits d’air et de sécheuse aux 2 ans' }] : []),
    ...(p.tier === 'pro' ? [{ en: 'Up to $500 a year in covered repairs per system (1 approved repair per system a year)', fr: 'Jusqu’à 500 $ par an de réparations couvertes par système (1 réparation approuvée par système par an)' }] : []),
  ];
}

/** The equipment names the internal tool's coverage reads, and the yearly
 *  tune-up each one uses (its newPlanCoverage). A wall unit, a thermostat and a
 *  water heater with a tank are on no plan. */
const TUNE_UP: Record<string, string> = {
  'Furnace': 'Furnace Tune Up',
  'Air Conditioner': 'Cooling Tune-up',
  'Heat Pump': 'Heatpump Tune Up',
  'Boiler': 'Boiler Tune-up',
  'Tankless Water Heater': 'Tankless Water Heater Flush',
};
/** The equipment on this visit that the plan pays for today. */
export const planCovers = (p: HvacPlanInfo, equipment: string[]): string[] => equipment.filter((e) => p.services.includes(TUNE_UP[e]));

/** The plan that fits the equipment picked; null = nothing to go on. */
export function planEquipFor(equipment: string[]): PlanEquip | null {
  const has = (e: string) => equipment.includes(e);
  if (has('Furnace') && has('Air Conditioner') && has('Tankless Water Heater')) return 'wh';
  if (has('Furnace') && has('Heat Pump')) return 'furn-hp';
  if (has('Furnace') && has('Air Conditioner')) return 'furn-ac';
  if (has('Furnace')) return 'furnace';
  if (has('Air Conditioner')) return 'ac';
  if (has('Heat Pump')) return 'hp';
  if (has('Boiler')) return 'boiler';
  return has('Tankless Water Heater') ? 'tankless' : null;
}
