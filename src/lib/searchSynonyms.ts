/**
 * Hyperlocal Sircilla Tenglish + Telugu trade synonym map.
 * Grounded against live Work Adda categories (including general-kuli, driver,
 * cleaning, powerloom-mechanic, motor-mechanic, bike-mechanic, etc.).
 */
const SYNONYM_GROUPS: Array<{ triggers: string[]; expansions: string[] }> = [
  {
    triggers: ["current", "light", "wiring", "switch", "mcb", "fan", "inverter", "bulb", "కరెంట్", "లైట్", "వైరింగ్"],
    expansions: ["electrician", "ఎలక్ట్రీషియన్"],
  },
  {
    triggers: ["nal", "tap", "pipe", "leak", "tank", "bathroom", "sink", "bore", "water", "నల్లా", "పైపు", "నీళ్ళు"],
    expansions: ["plumber", "ప్లంబర్"],
  },
  {
    triggers: ["wood", "door", "window", "cupboard", "furniture", "plywood", "table", "వడ్రంగి", "తలుపు"],
    expansions: ["carpenter", "కార్పెంటర్"],
  },
  {
    triggers: ["paint", "color", "colour", "wall", "putty", "whitewash", "సున్నం", "పెయింట్"],
    expansions: ["painter", "పెయింటర్"],
  },
  {
    triggers: ["mistri", "mastry", "brick", "cement", "slab", "tile", "tiles", "తాపీ", "మేస్త్రీ"],
    expansions: ["mason", "మేస్త్రి"],
  },
  {
    triggers: ["kuli", "coolie", "helper", "labour", "labor", "loading", "daily", "కూలి", "కూలీ", "పని"],
    expansions: ["general kuli", "construction labour", "కూలి"],
  },
  {
    triggers: ["driver", "cab", "car", "auto", "tractor", "lorry", "trip", "డ్రైవర్", "కారు", "ట్రాక్టర్"],
    expansions: ["driver", "డ్రైవర్"],
  },
  {
    triggers: ["clean", "cleaning", "wash", "maid", "sweeping", "sump", "overhead", "శుభ్రం", "క్లీనింగ్"],
    expansions: ["cleaning", "క్లీనింగ్"],
  },
  {
    triggers: ["ac", "cooling", "fridge", "refrigerator", "washing", "tv", "geyser", "microwave", "cooler", "ఫ్రిడ్జ్"],
    expansions: ["ac technician", "appliance repair", "ఏసీ"],
  },
  {
    triggers: ["weld", "welding", "iron", "gate", "grill", "shutter", "shed", "వెల్డింగ్", "గేటు"],
    expansions: ["welder", "వెల్డర్"],
  },
  {
    triggers: ["loom", "powerloom", "dobby", "jacquard", "textile", "warping", "winding", "saree", "మగ్గం", "పవర్లూమ్"],
    expansions: ["powerloom mechanic", "powerloom"],
  },
  {
    triggers: ["bike", "scooter", "scooty", "puncture", "tyre", "garage", "బైక్"],
    expansions: ["bike mechanic", "mechanic"],
  },
  {
    triggers: ["motor", "pump", "submersible", "borewell", "winding", "agriculture", "agri", "మోటార్"],
    expansions: ["motor mechanic", "electrician"],
  },
  // Sircilla 505301 landmarks & ward cluster aliases
  {
    triggers: ["chowk", "gandhi", "center", "centre", "market", "గాంధీ చౌక్"],
    expansions: ["gandhi chowk", "gandhinagar", "all sircilla"],
  },
  {
    triggers: ["bus stand", "busstand", "old bus stand", "venkampet", "బస్టాండ్"],
    expansions: ["venkampet", "old bus stand", "shanthi nagar"],
  },
  {
    triggers: ["byepass", "bypass", "vidya", "vidyanagar", "peddur", "విద్యానగర్"],
    expansions: ["vidya nagar", "peddur", "bypass road"],
  },
  {
    triggers: ["park", "textile", "bonala", "chandrampet", "katkur", "dharmaram", "గోపాల్", "బోనాల"],
    expansions: ["bonala", "chandrampet", "gopal nagar", "padma nagar", "all sircilla"],
  },
];

export function expandSearchTerms(rawQuery: string): string[] {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) return [];

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const terms = new Set<string>([normalized, ...tokens]);

  for (const group of SYNONYM_GROUPS) {
    const matched = group.triggers.some(
      (trigger) => normalized.includes(trigger) || tokens.some((t) => trigger.startsWith(t) && t.length >= 2)
    );
    if (matched) {
      for (const exp of group.expansions) {
        terms.add(exp);
      }
    }
  }

  return Array.from(terms).slice(0, 8);
}
