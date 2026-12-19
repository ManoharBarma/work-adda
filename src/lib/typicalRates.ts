export interface TypicalRateRow {
  labelEn: string;
  labelTe: string;
  range: string;
}

const RATES_BY_SLUG: Record<string, TypicalRateRow[]> = {
  electrician: [
    { labelEn: "Visiting / Check-up", labelTe: "విజిటింగ్ / చెకప్", range: "₹100 – ₹150" },
    { labelEn: "Ceiling Fan Repair", labelTe: "ఫ్యాన్ రిపేర్", range: "₹150 – ₹250" },
    { labelEn: "Switchboard / Socket Fix", labelTe: "స్విచ్‌బోర్డ్ రిపేర్", range: "₹100 – ₹200" },
    { labelEn: "MCB / Fuse Troubleshooting", labelTe: "MCB / ఫ్యూజ్ పని", range: "₹150 – ₹300" },
  ],
  plumber: [
    { labelEn: "Visiting / Leak Check", labelTe: "విజిటింగ్ / లీక్ చెక్", range: "₹100 – ₹150" },
    { labelEn: "Tap / Valve Replacement", labelTe: "నల్ / వాల్వ్ మార్పు", range: "₹120 – ₹250" },
    { labelEn: "Sink / Drain Blockage", labelTe: "సింక్ / డ్రెయిన్ బ్లాక్", range: "₹200 – ₹450" },
    { labelEn: "Flush Tank Repair", labelTe: "ఫ్లష్ ట్యాంక్ రిపేర్", range: "₹200 – ₹400" },
  ],
  "powerloom-mechanic": [
    { labelEn: "Inspection / Quick Fix", labelTe: "తనిఖీ / చిన్న రిపేర్", range: "₹250 – ₹400" },
    { labelEn: "Dobby / Jacquard Tuning", labelTe: "డాబీ / జకార్డ్ ట్యూనింగ్", range: "₹400 – ₹900" },
    { labelEn: "Half-Day Shift Service", labelTe: "హాఫ్-డే సర్వీస్", range: "₹600 – ₹1,000" },
  ],
  "ac-technician": [
    { labelEn: "Inspection / Diagnosis", labelTe: "తనిఖీ", range: "₹200 – ₹300" },
    { labelEn: "General AC Service", labelTe: "జనరల్ సర్వీస్", range: "₹400 – ₹600" },
    { labelEn: "Gas Refill (labour + gas)", labelTe: "గ్యాస్ రీఫిల్", range: "₹1,800 – ₹2,800" },
    { labelEn: "AC Uninstall / Reinstall", labelTe: "అన్‌ఇన్‌స్టాల్ / ఫిట్టింగ్", range: "₹1,000 – ₹1,800" },
  ],
  carpenter: [
    { labelEn: "Visiting / Minor Fix", labelTe: "విజిటింగ్ / చిన్న పని", range: "₹150 – ₹250" },
    { labelEn: "Door Lock / Hinge Change", labelTe: "డోర్ లాక్ / హింజ్", range: "₹200 – ₹400" },
    { labelEn: "Cupboard / Furniture Repair", labelTe: "కప్‌బోర్డ్ / ఫర్నిచర్", range: "₹300 – ₹700" },
  ],
  painter: [
    { labelEn: "Site Visit & Estimate", labelTe: "సైట్ విజిట్ / అంచనా", range: "Free – ₹100" },
    { labelEn: "1-Room Labour (Repaint)", labelTe: "ఒక గది లేబర్", range: "₹1,200 – ₹2,500" },
    { labelEn: "Putty + Primer (per sq ft)", labelTe: "పుట్టీ + ప్రైమర్ (sq ft)", range: "₹8 – ₹14" },
  ],
  "motor-mechanic": [
    { labelEn: "Bore / Motor Check-up", labelTe: "మోటార్ చెకప్", range: "₹150 – ₹250" },
    { labelEn: "Capacitor / Starter Fix", labelTe: "కెపాసిటర్ / స్టార్టర్", range: "₹200 – ₹400" },
    { labelEn: "Motor Winding (small)", labelTe: "మోటార్ వైండింగ్", range: "₹800 – ₹1,800" },
  ],
  "bike-mechanic": [
    { labelEn: "Puncture / Roadside Check", labelTe: "పంక్చర్ / చెకప్", range: "₹60 – ₹150" },
    { labelEn: "General Bike Service", labelTe: "జనరల్ సర్వీస్ (లేబర్)", range: "₹250 – ₹450" },
    { labelEn: "Brake / Chain Adjustment", labelTe: "బ్రేక్ / చైన్", range: "₹100 – ₹250" },
  ],
  "general-kuli": [
    { labelEn: "Loading / Shifting (2 hrs)", labelTe: "లోడింగ్ / షిఫ్టింగ్", range: "₹250 – ₹400" },
    { labelEn: "Full-Day Labour", labelTe: "పూర్తి రోజు కూలీ", range: "₹550 – ₹750" },
  ],
  "construction-labour": [
    { labelEn: "Half-Day Helper", labelTe: "హాఫ్-డే హెల్పర్", range: "₹350 – ₹450" },
    { labelEn: "Full-Day Helper", labelTe: "పూర్తి రోజు హెల్పర్", range: "₹600 – ₹750" },
  ],
  mason: [
    { labelEn: "Small Patch / Repair", labelTe: "చిన్న రిపేర్", range: "₹400 – ₹700" },
    { labelEn: "Full-Day Mason", labelTe: "పూర్తి రోజు మేస్త్రీ", range: "₹800 – ₹1,100" },
  ],
  welder: [
    { labelEn: "Visiting / Gate Spot Weld", labelTe: "గేట్ స్పాట్ వెల్డ్", range: "₹250 – ₹500" },
    { labelEn: "Grill / Hinge Repair", labelTe: "గ్రిల్ / హింజ్ రిపేర్", range: "₹350 – ₹800" },
  ],
  "appliance-repair": [
    { labelEn: "Inspection / Check-up", labelTe: "చెకప్", range: "₹150 – ₹250" },
    { labelEn: "Washing Machine / Fridge Fix", labelTe: "వాషింగ్ మెషిన్ / ఫ్రిడ్జ్", range: "₹300 – ₹650" },
    { labelEn: "Mixer / Geyser Repair", labelTe: "మిక్సర్ / గీజర్ రిపేర్", range: "₹150 – ₹350" },
  ],
  driver: [
    { labelEn: "Local Trip (in Sircilla)", labelTe: "సిరిసిల్ల లోకల్ ట్రిప్", range: "₹250 – ₹500" },
    { labelEn: "Full-Day Driver (8–10 hrs)", labelTe: "పూర్తి రోజు డ్రైవర్", range: "₹600 – ₹1,000" },
  ],
  cleaning: [
    { labelEn: "Bathroom Deep Clean", labelTe: "బాత్రూమ్ క్లీనింగ్", range: "₹300 – ₹500" },
    { labelEn: "Water Tank Clean (1000L)", labelTe: "వాటర్ ట్యాంక్ క్లీన్", range: "₹400 – ₹700" },
    { labelEn: "Home Deep Clean (1–2 BHK)", labelTe: "ఇంటి క్లీనింగ్", range: "₹1,200 – ₹2,500" },
  ],
  other: [
    { labelEn: "Standard Local Visit", labelTe: "సాధారణ విజిటింగ్", range: "₹100 – ₹200" },
    { labelEn: "Job Quote", labelTe: "పని ధర", range: "Confirm on Call" },
  ],
};

export function getTypicalRatesForCategory(slug: string): TypicalRateRow[] {
  return RATES_BY_SLUG[slug] || RATES_BY_SLUG.other;
}
