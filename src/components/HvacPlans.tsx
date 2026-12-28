// The HVAC maintenance plans, for the customer to pick from: the 20 yearly
// plans (Anuj 2026-12-28), in two steps like the internal tool's picker. What
// do you have, then Maintenance or Protection + Maintenance side by side.
// Identical in the website and the widget; the plans themselves come from
// src/data/hvacPlans.ts.
// Compact (Anuj 2026-10-30: "Just show key details like price and what it
// covers"): the rest opens behind "Info". A pick on a repair or maintenance is
// sold with the booking and the office calls about payment; on an estimate it
// is interest only (`interestOnly`: no Protection ticks).
import { useEffect, useState } from 'react';
import { HVAC_PLANS, PLAN_CLEANING, PLAN_EQUIPMENT, PLAN_SERVICE_LABEL, PLAN_TIER, annualPerMonth, hvacPlanByKey, planEquipFor, planExtras, type Bi, type PlanCleaning, type PlanEquip } from '../data/hvacPlans';

/** `own` / `age` = the two ticks a Protection plan needs. */
export type PlanChoice = { key: string; own?: boolean; age?: boolean } | 'none' | null;
/** A Protection plan is only for equipment they own, 12 years or newer. */
export const planEligible = (c: PlanChoice): boolean => !!c && c !== 'none' && (hvacPlanByKey(c.key)?.tier !== 'pro' || (!!c.own && !!c.age));

const W = {
  have: { en: 'What do you have at home?', fr: 'Quels appareils avez-vous à la maison?' },
  whole: { en: 'Furnace, central A/C and tankless water heater. Add a cleaning every 2 years?', fr: 'Fournaise, climatiseur central et chauffe-eau sans réservoir. Ajouter un nettoyage aux 2 ans?' },
  perYear: { en: '/year + tax', fr: '/an + taxes' },
  info: { en: 'Info', fr: 'Info' },
  choose: { en: 'Choose', fr: 'Choisir' },
  selected: { en: 'Selected', fr: 'Choisi' },
  notNow: { en: 'Not now', fr: 'Pas maintenant' },
  proRule: { en: 'For equipment you own, 12 years old or newer. Repair protection starts 30 days after the plan does.', fr: 'Pour les appareils qui vous appartiennent, de 12 ans ou moins. La protection des réparations débute 30 jours après le plan.' },
  confirm: { en: 'To add this plan, please confirm:', fr: 'Pour ajouter ce plan, veuillez confirmer :' },
  own: { en: 'I own this equipment (it isn’t rented)', fr: 'Cet équipement m’appartient (il n’est pas loué)' },
  age: { en: 'It is 12 years old or newer', fr: 'Il a 12 ans ou moins' },
  otherwise: { en: 'If not, choose the Maintenance plan instead.', fr: 'Sinon, choisissez plutôt le plan Entretien.' },
};

/** `noneLabel` replaces "Not now" where that makes no sense: the "I want a plan" request page (2026-12-21). */
export default function HvacPlans({ lang, value, onChange, equipment, interestOnly = false, noneLabel }: { lang: string; value: PlanChoice; onChange: (v: PlanChoice) => void; equipment: string[]; interestOnly?: boolean; noneLabel?: Bi }) {
  const L = (b: Bi) => (lang === 'fr' ? b.fr : b.en);
  const money = (n: number) => (lang === 'fr' ? `${n.toFixed(2).replace('.', ',')} $` : `$${n.toFixed(2)}`);
  const choice = value && value !== 'none' ? value : null;
  const picked = choice ? hvacPlanByKey(choice.key) : null;
  const [equip, setEquip] = useState<PlanEquip | null>(picked?.equip ?? planEquipFor(equipment));
  const [cleaning, setCleaning] = useState<PlanCleaning>(picked?.cleaning ?? '');
  const [open, setOpen] = useState<string | null>(null);
  // Follows the equipment picked above until the customer chooses here.
  const [byHand, setByHand] = useState(!!picked);
  const eqKey = equipment.join('|');
  useEffect(() => {
    if (!byHand && !picked) setEquip(planEquipFor(equipment));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eqKey]);
  // Showing other plans drops a pick that would no longer be on screen.
  const show = (e: PlanEquip, c: PlanCleaning) => {
    setByHand(true); setEquip(e); setCleaning(c); setOpen(null);
    if (picked && (picked.equip !== e || picked.cleaning !== (e === 'wh' ? c : ''))) onChange(null);
  };

  const shown = equip ? HVAC_PLANS.filter((p) => p.equip === equip && p.cleaning === (equip === 'wh' ? cleaning : '')) : [];
  const infoPlan = shown.find((p) => p.key === open) || null;
  const chip = (on: boolean) => `nf-press rounded border px-2.5 py-1.5 text-[12px] font-semibold ${on ? 'border-sky-600 bg-sky-50 text-sky-900 ring-1 ring-sky-600' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`;

  return (
    <div>
      <p className="mb-1.5 text-[13px] font-semibold text-slate-900">{L(W.have)}</p>
      <div className="flex flex-wrap gap-1.5">
        {PLAN_EQUIPMENT.map((e) => (
          <button key={e.key} type="button" aria-pressed={equip === e.key} className={chip(equip === e.key)} onClick={() => show(e.key, cleaning)}>{L(e.label)}</button>
        ))}
      </div>
      {equip === 'wh' && (
        <div className="nf-rise mt-2">
          <p className="mb-1.5 text-[12px] text-slate-600">{L(W.whole)}</p>
          <div className="flex flex-wrap gap-1.5">
            {PLAN_CLEANING.map((c) => (
              <button key={c.key || 'std'} type="button" aria-pressed={cleaning === c.key} className={chip(cleaning === c.key)} onClick={() => show('wh', c.key)}>{L(c.key ? c.label : { en: 'No cleaning', fr: 'Sans nettoyage' })}</button>
            ))}
          </div>
        </div>
      )}

      {shown.length > 0 && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {shown.map((p) => {
            const chosen = choice?.key === p.key;
            return (
              <div key={p.key} className={`flex flex-col rounded-lg border bg-white p-2.5 ${chosen ? 'border-sky-600 ring-2 ring-sky-600' : 'border-slate-200'}`}>
                <p className="text-[13px] font-extrabold leading-tight text-slate-900">{L(PLAN_TIER[p.tier])}</p>
                <p className="mt-1.5 leading-none">
                  <span className="text-lg font-extrabold text-slate-900">{money(p.annual)}</span>
                  <span className="ml-1 text-[11px] text-slate-500">{L(W.perYear)}</span>
                </p>
                <p className="mt-1 text-[11px] leading-snug text-slate-500">{lang === 'fr' ? `Équivaut à ${money(annualPerMonth(p))} par mois : 12 mois pour le prix de 11. Facturé une fois par an.` : `Works out to ${money(annualPerMonth(p))} a month: 12 months for the price of 11. Billed once a year.`}</p>
                <ul className="mb-2 mt-1.5 space-y-0.5">
                  {[...p.services.map((s) => PLAN_SERVICE_LABEL[s]), ...planExtras(p).filter((_, i) => i !== 1)].map((x) => (
                    <li key={x.en} className="flex gap-1.5 text-[11px] leading-snug text-slate-700"><span className="font-bold text-emerald-600">✓</span><span>{L(x)}</span></li>
                  ))}
                </ul>
                <div className="mt-auto flex items-center gap-2">
                  <button type="button" aria-pressed={chosen} onClick={() => { setByHand(true); onChange(chosen ? null : { key: p.key }); }}
                    className={`nf-press flex-1 rounded-md px-2.5 py-1.5 text-[11px] font-bold text-white ${chosen ? 'bg-sky-600' : 'bg-slate-900 hover:bg-slate-800'}`}>
                    {chosen ? `✓ ${L(W.selected)}` : L(W.choose)}
                  </button>
                  <button type="button" onClick={() => setOpen(open === p.key ? null : p.key)} aria-expanded={open === p.key}
                    className={`nf-press rounded-md border px-2 py-1.5 text-[11px] font-bold ${open === p.key ? 'border-sky-600 bg-sky-50 text-sky-800' : 'border-slate-300 text-slate-600 hover:bg-slate-50'}`}>
                    ⓘ {L(W.info)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Everything about one plan, behind its Info button, one open at a time. */}
      {infoPlan && (
        <div className="nf-rise mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[13px] font-extrabold text-slate-900">{L(infoPlan.name)}</p>
            <button type="button" onClick={() => setOpen(null)} className="text-sm font-bold leading-none text-slate-400 hover:text-slate-700" aria-label="close">✕</button>
          </div>
          <ul className="mt-1.5 space-y-0.5">
            {[...infoPlan.services.map((s) => PLAN_SERVICE_LABEL[s]), ...planExtras(infoPlan)].map((x) => (
              <li key={x.en} className="flex gap-1.5 text-[12px] leading-snug text-slate-700"><span className="font-bold text-emerald-600">✓</span><span>{L(x)}</span></li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] leading-snug text-slate-500">
            {infoPlan.tier === 'pro' ? `${L(W.proRule)} ` : ''}
            {infoPlan.cleaning ? `${lang === 'fr' ? 'Le premier nettoyage se fait pendant la 2e année du plan.' : 'The first cleaning is done in the plan’s 2nd year.'} ` : ''}
            {lang === 'fr' ? 'Le plan se renouvelle chaque année. Nous vous appelons pour le paiement par carte.' : 'The plan renews every year. We call you to set up payment by card.'}
          </p>
        </div>
      )}

      {picked?.tier === 'pro' && !interestOnly && choice && (
        <div id="q-plan-confirm" className="nf-rise mt-2 rounded-lg border border-amber-300 bg-amber-50 p-3">
          <p className="text-[13px] font-bold text-slate-900">{L(W.confirm)}</p>
          {(['own', 'age'] as const).map((k) => (
            <label key={k} className="mt-1.5 flex cursor-pointer items-start gap-2 text-[13px] leading-snug text-slate-800">
              <input type="checkbox" checked={!!choice[k]} onChange={(e) => onChange({ ...choice, [k]: e.target.checked })} className="mt-0.5 h-4 w-4 shrink-0 accent-sky-600" />
              <span>{L(W[k])}</span>
            </label>
          ))}
          {!planEligible(choice) && <p className="mt-1.5 text-[12px] text-amber-900">{L(W.otherwise)}</p>}
        </div>
      )}

      <div className="mt-2 flex justify-center">
        <button type="button" onClick={() => onChange(value === 'none' ? null : 'none')}
          className={`nf-press rounded border px-3 py-1.5 text-xs font-semibold ${value === 'none' ? 'border-sky-600 bg-sky-50 text-sky-900 ring-1 ring-sky-600' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}>
          {L(noneLabel ?? W.notNow)}
        </button>
      </div>
    </div>
  );
}
