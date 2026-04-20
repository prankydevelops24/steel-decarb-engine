// Empirical correlations for Indian BF-BOF operations
// Source: Industry benchmarks (SAIL, Tata, JSW), ISIJ papers, plant data

export const EMPIRICAL = {
  // Each kg of coke contributes ~3.1 kg CO2 (accounting for tuyere + stack + calcination effect)
  cokeToCO2: (cokeRate) => cokeRate * 3.1 / 1000,

  // PCI replaces coke at ~0.85:1 ratio, lower C per thermal unit
  pciSaving: (pciRate) => pciRate * 0.85,

  // Ash-to-slag correlation for Indian conditions
  // Base ore gangue: ~80 kg/thm, flux: ~45% of gangue
  ashToSlag: (ashPct, cokeRate) => {
    const cokeAshContribution = cokeRate * (ashPct / 100);
    const oreGangue = 80;
    const flux = (cokeAshContribution + oreGangue) * 0.45;
    return cokeAshContribution + oreGangue + flux;
  },

  // HBT: ~15 kg coke saving per 100°C increase (baseline: 1050°C)
  hbtSaving: (hbtDelta) => (hbtDelta / 100) * 15,

  // O2 enrichment: ~12 kg coke saving per 1% enrichment
  o2Saving: (o2Delta) => o2Delta * 12,

  // Gas utilization (ηCO): ~6.5 kg coke per 1% improvement
  gasUtilSaving: (etaDelta) => etaDelta * 6.5,

  // Energy intensity model: ~0.018 GJ/t per kg coke over 350 baseline
  cokeToEnergy: (cokeRate) => 5.0 + (cokeRate - 350) * 0.018,

  // Full CO2 model
  fullCO2: (cokeRate, pciRate, ashPct) => {
    const cokeCO2 = cokeRate * 3.1 / 1000;
    const pciCO2 = pciRate * 2.8 / 1000;
    const calcCO2 = (ashPct / 100) * cokeRate * 0.15 * 0.44 / 1000;
    const powerCO2 = 0.15;
    return cokeCO2 + pciCO2 + calcCO2 + powerCO2;
  }
};

// Compute all derived values from simulation parameters
export function computeSimulation(params) {
  const effectiveCoke = params.cokeRate
    - EMPIRICAL.hbtSaving(params.hbt - 1050)
    - EMPIRICAL.o2Saving(params.o2 - 3)
    - EMPIRICAL.gasUtilSaving(params.gasUtil - 46);

  const adjCoke = Math.max(300, effectiveCoke);
  const co2 = EMPIRICAL.fullCO2(adjCoke, params.pciRate, params.coalAsh);
  const slag = EMPIRICAL.ashToSlag(params.coalAsh, adjCoke);
  const energy = EMPIRICAL.cokeToEnergy(adjCoke);

  return {
    co2: co2.toFixed(2),
    slag: Math.round(slag),
    energy: energy.toFixed(1),
    effectiveCoke: Math.round(adjCoke),
  };
}
