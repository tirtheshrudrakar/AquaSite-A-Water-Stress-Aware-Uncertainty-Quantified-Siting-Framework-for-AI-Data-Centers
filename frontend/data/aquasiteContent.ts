export interface HotspotRegion {
  id: string;
  state: string;
  corridor: string;
  badge: string;
  headline: string;
  directWaterNote: string;
  indirectGridNote: string;
  twciRisk: string;
  coolingTradeoff: string;
}

export interface ResearchGap {
  code: string;
  legacyLimitation: string;
  aquasiteContribution: string;
  summary: string;
}

export interface ArchitectureStage {
  step: string;
  title: string;
  items: string[];
}

export interface UseCaseItem {
  audience: string;
  impact: string;
}

export const US_HOTSPOT_REGIONS: HotspotRegion[] = [
  {
    id: "tx",
    state: "Texas",
    corridor: "ERCOT · Dallas–Fort Worth & West Texas",
    badge: "High Peak Coincidence",
    headline: "Summer cooling peaks collide with seasonal basin scarcity",
    directWaterNote:
      "Elevated summer wet-bulb temperatures push evaporative cooling demand upward during peak dry months.",
    indirectGridNote:
      "Two-basin accounting captures upstream thermal generation water alongside ERCOT carbon intensity shifts.",
    twciRisk: "TWCI amplifies dry-season stress over annual averages",
    coolingTradeoff: "Air-cooling reduces site water at higher peak power burden",
  },
  {
    id: "ca",
    state: "California",
    corridor: "CAISO · Silicon Valley, Central Valley & Southern Basin",
    badge: "Multi-Basin Stress",
    headline: "Seasonal variability exposes annual-average blind spots",
    directWaterNote:
      "Marked wet/dry seasonality means annual WRI Aqueduct scores mask acute late-summer watershed depletion.",
    indirectGridNote:
      "Low-carbon solar hours contrast with imported thermal power water footprints across neighboring basins.",
    twciRisk: "Strong seasonal divergence captured by monthly WSEI",
    coolingTradeoff: "Economizer hours help winter/spring; summer spikes remain",
  },
  {
    id: "va-se",
    state: "Virginia & Southeast",
    corridor: "PJM / SERC · Northern Virginia & Georgia–Florida Corridor",
    badge: "Cumulative Pipeline",
    headline: "Dense facility clusters test cumulative basin supply capacity",
    directWaterNote:
      "Individual sites may appear manageable alone, yet rapid cluster growth strains shared municipal and river capacity.",
    indirectGridNote:
      "Baseload nuclear and thermal power fleets introduce significant upstream evaporative cooling footprints.",
    twciRisk: "Pipeline simulator flags threshold crossing years",
    coolingTradeoff: "Moderate humidity narrows evaporative vs. hybrid margins",
  },
  {
    id: "az-co",
    state: "Arizona & Colorado",
    corridor: "WECC · Phoenix Metro & Front Range",
    badge: "Arid Basin Sensitivity",
    headline: "Desert siting magnifies cooling-tech & uncertainty sensitivity",
    directWaterNote:
      "Over-allocated arid river basins leave minimal buffer for unquantified evaporative cooling growth.",
    indirectGridNote:
      "Two-basin modeling reveals how regional electricity mix compounds local watershed exposure.",
    twciRisk: "Wide Monte Carlo bands when cooling tech is undisclosed",
    coolingTradeoff: "Dry cooling cuts site water but increases PUE & grid load",
  },
  {
    id: "midwest",
    state: "Great Lakes & Midwest",
    corridor: "MISO · Illinois, Indiana, Ohio, Michigan & Minnesota",
    badge: "Carbon vs. Water",
    headline: "Lower physical water stress meets higher grid water & carbon",
    directWaterNote:
      "Cooler ambient temperatures and higher fresh-water availability reduce direct site stress exposure.",
    indirectGridNote:
      "Coal- and gas-heavy sub-regions can elevate indirect generation water and carbon intensity per kWh.",
    twciRisk: "Pareto optimization surfaces grid-driven trade-offs",
    coolingTradeoff: "Free-air economizers thrive across temperate months",
  },
  {
    id: "or-ny",
    state: "Oregon & Northeast",
    corridor: "BPAT / NYISO · Columbia Basin & Hudson–New York",
    badge: "Hydro-Grid Nuance",
    headline: "Hydroelectric grids carry reservoir evaporation footprints",
    directWaterNote:
      "Cooler climates favor low-WUE free-cooling operation across much of the calendar year.",
    indirectGridNote:
      "Hydro-dominated mixes require careful accounting of upstream basin water intensity and competing river uses.",
    twciRisk: "Uncertainty quantification bounds fuel-mix variance",
    coolingTradeoff: "Joint site × cooling-tech front often favors hybrid chillers",
  },
];

export const RESEARCH_GAPS: ResearchGap[] = [
  {
    code: "G1",
    legacyLimitation:
      "Annual-average water stress ignores summer cooling demand spikes.",
    aquasiteContribution: "Temporal Water Coincidence Index (TWCI)",
    summary:
      "Weights monthly WRI Aqueduct water stress by monthly cooling demand so hot-month collisions are scored accurately.",
  },
  {
    code: "G2",
    legacyLimitation:
      "Single-basin screens overlook upstream power-plant water use.",
    aquasiteContribution: "Two-Basin Water Accounting",
    summary:
      "Tracks direct evaporative cooling in the site basin separately from indirect grid generation water in power basins.",
  },
  {
    code: "G3",
    legacyLimitation:
      "Site selection and cooling technology are evaluated in isolation.",
    aquasiteContribution: "Joint Site × Cooling-Tech Pareto Front",
    summary:
      "Custom non-dominated sorting balances water burden, carbon intensity, and power overhead together.",
  },
  {
    code: "G4",
    legacyLimitation:
      "Deterministic scores hide missing facility WUE, PUE, and load specs.",
    aquasiteContribution: "Monte Carlo Uncertainty Propagation",
    summary:
      "Runs 1,000–10,000 parameter draws bounded by LBNL 2024 ranges to report medians and 5th–95th percentile bands.",
  },
  {
    code: "G5",
    legacyLimitation:
      "Facilities are assessed one at a time without cluster context.",
    aquasiteContribution: "Cumulative Pipeline Simulator",
    summary:
      "Aggregates planned facilities within HydroBASINS polygons against basin supply capacity to project threshold years.",
  },
  {
    code: "G6",
    legacyLimitation:
      "Proprietary datasets prevent verification and policy reuse.",
    aquasiteContribution: "100% Open-Data Reproducible Pipeline",
    summary:
      "Built from scratch using open public datasets, documented assumptions, and reproducible ingestion scripts.",
  },
];

export const ARCHITECTURE_STAGES: ArchitectureStage[] = [
  {
    step: "01 · Open Data Layer",
    title: "Public Datasets & APIs",
    items: [
      "WRI Aqueduct 4.0 (monthly & baseline stress)",
      "Open-Meteo ERA5 & NASA POWER (T_wb)",
      "Ember, EIA & EPA eGRID (grid mix & carbon)",
      "OSM Overpass, IM3 Atlas & LBNL 2024 Report",
    ],
  },
  {
    step: "02 · Spatial Grid",
    title: "H3 Hexagonal Cells × Month",
    items: [
      "One structured row per H3 cell × month",
      "Monthly Water Stress Exposure Index (WSEI)",
      "Wet-bulb temperature T_wb & HydroBASINS ID",
      "Local grid carbon & indirect water intensity",
    ],
  },
  {
    step: "03 · Core Models",
    title: "Original Indices & Simulation",
    items: [
      "Parametric WUE_direct(m, c) curves",
      "TWCI seasonal coincidence scoring",
      "Two-basin direct + indirect accounting",
      "Monte Carlo bands & sensitivity analysis",
    ],
  },
  {
    step: "04 · Decision Surface",
    title: "Pareto Optimizer, API & Map",
    items: [
      "Non-dominated site × cooling Pareto front",
      "Basin burden ratio & threshold-year forecast",
      "FastAPI + Pydantic REST service",
      "Interactive MapLibre GL exploration dashboard",
    ],
  },
];

export const STAKEHOLDER_USE_CASES: UseCaseItem[] = [
  {
    audience: "Cloud & AI Companies",
    impact:
      "Site new clusters or route training workloads toward regions and cooling modes with minimal seasonal water risk.",
  },
  {
    audience: "Local & State Governments",
    impact:
      "Evaluate whether proposed facilities strain local watersheds and craft transparent permitting or reporting rules.",
  },
  {
    audience: "Water Utilities & Basin Managers",
    impact:
      "Forecast summer peak cooling additions and identify river basins approaching cumulative supply thresholds.",
  },
  {
    audience: "Investors & ESG Analysts",
    impact:
      "Audit project water exposure with open, uncertainty-quantified benchmarks prior to capital allocation.",
  },
  {
    audience: "Energy Planners",
    impact:
      "Quantify how electricity generation mix drives the hidden upstream water footprint of AI compute.",
  },
  {
    audience: "Researchers & Public",
    impact:
      "Reproduce every index from raw open data and explore where AI infrastructure growth and scarcity intersect.",
  },
];
