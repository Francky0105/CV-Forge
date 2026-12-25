import type { Palette, TemplateMeta } from "./types";

export const PALETTES: Palette[] = [
  { id: "ocre",     name: "Ocre",        accent: "#e0913f", dark: "#21344d", soft: "#f4d8b8", text: "#b5641f" },
  { id: "teal",     name: "Teal",        accent: "#0f9488", dark: "#103a38", soft: "#bfe6e1", text: "#0b6b62" },
  { id: "royal",    name: "Bleu roi",    accent: "#2d5bd0", dark: "#15233f", soft: "#cdd9f3", text: "#214bb0" },
  { id: "midnight", name: "Indigo nuit", accent: "#4f46e5", dark: "#1a1a3a", soft: "#d6d4f7", text: "#3b34c0" },
  { id: "bordeaux", name: "Bordeaux",    accent: "#a8324a", dark: "#34191e", soft: "#edccd2", text: "#8e2433" },
  { id: "crimson",  name: "Carmin",      accent: "#d63a4a", dark: "#2c1418", soft: "#f6cdd2", text: "#b22532" },
  { id: "forest",   name: "Forêt",       accent: "#1f8a57", dark: "#143a2c", soft: "#c7e6d5", text: "#176b43" },
  { id: "emerald",  name: "Émeraude",    accent: "#0c9b6c", dark: "#0c322a", soft: "#c2ecd9", text: "#0a704e" },
  { id: "copper",   name: "Cuivre",      accent: "#c2603b", dark: "#33201a", soft: "#f1d4c5", text: "#9c4a2c" },
  { id: "graphite", name: "Or / Ardoise",accent: "#b08d57", dark: "#1b1e27", soft: "#e7dcc6", text: "#8a6a38" },
  { id: "slateblue",name: "Ardoise",     accent: "#3f6f8f", dark: "#1f2d3a", soft: "#cfe0ea", text: "#2f566f" },
  { id: "plum",     name: "Prune",       accent: "#7c46e0", dark: "#2a1b45", soft: "#ddd0f5", text: "#6a2bd0" },
  { id: "cloud",    name: "Nuage",       accent: "#64748b", dark: "#334155", soft: "#e8edf3", text: "#475569" },
  { id: "sage",     name: "Sauge claire", accent: "#6b8f71", dark: "#30483a", soft: "#dde9df", text: "#4d7055" },
  { id: "powderblue", name: "Bleu poudre",accent: "#5d82a8", dark: "#29425f", soft: "#ddeaf5", text: "#456985" },
  { id: "blush",    name: "Rose pâle",    accent: "#bd7186", dark: "#4d3038", soft: "#f3dde3", text: "#965466" },
  { id: "lavender", name: "Lavande",      accent: "#806caf", dark: "#372d55", soft: "#e9e3f3", text: "#66518d" },
  { id: "peach",    name: "Pêche",        accent: "#c77d52", dark: "#513929", soft: "#f8e4d4", text: "#9d6040" },
  { id: "lemon",    name: "Citron",       accent: "#9a8734", dark: "#494124", soft: "#f3ecc7", text: "#746820" },
  { id: "aqua",     name: "Aigue-marine", accent: "#469b9d", dark: "#244d51", soft: "#d6eeee", text: "#34787b" },
  { id: "sand",     name: "Sable",        accent: "#a68a63", dark: "#4b4235", soft: "#ede6d8", text: "#806744" },
  { id: "white",    name: "Blanc perle",  accent: "#7a7a78", dark: "#383937", soft: "#f1f0eb", text: "#595957" },
  { id: "navy-ats", name: "Bleu marine", accent: "#1d4e89", dark: "#17324d", soft: "#dce8f3", text: "#173f70" },
  { id: "pine-ats", name: "Pin", accent: "#176b52", dark: "#153b31", soft: "#dcebe5", text: "#145640" },
  { id: "plum-ats", name: "Prune foncé", accent: "#743b63", dark: "#3e2438", soft: "#eee1eb", text: "#633451" },
  { id: "charcoal", name: "Charbon", accent: "#4b5563", dark: "#252b33", soft: "#e5e7eb", text: "#374151" },
];

export const DEFAULT_PALETTE = "ocre";

export const TEMPLATES: TemplateMeta[] = [
  { id: "aurora",    name: "Aurora",    blurb: "Bandeau latéral coloré, photo en médaillon, timeline.", usesPhoto: true,  recommended: ["dev", "engineer"] },
  { id: "horizon",   name: "Horizon",   blurb: "Large bandeau dégradé en haut, deux colonnes.",          usesPhoto: true,  recommended: ["market", "finance", "hr"] },
  { id: "onyx",      name: "Onyx",      blurb: "Sombre et élégant, accent doré — sans photo.",            usesPhoto: false, recommended: ["finance", "law"] },
  { id: "slate",     name: "Slate",     blurb: "Deux colonnes claires, rail compact — sans photo.",       usesPhoto: false, recommended: ["dev", "finance"] },
  { id: "editorial", name: "Editorial", blurb: "Serif raffiné, colonne d'années — sans photo.",           usesPhoto: false, recommended: ["law", "edu", "design"] },
  { id: "chronicle", name: "Chronicle", blurb: "Timeline verticale marquée, une colonne — sans photo.",   usesPhoto: false, recommended: ["edu", "engineer"] },
  { id: "spectrum",  name: "Spectrum",  blurb: "Header créatif coloré, niveaux de compétence.",            usesPhoto: true,  recommended: ["design", "market"] },
  { id: "vertex",    name: "Vertex",    blurb: "Bloc d'en-tête sombre affirmé, photo à gauche du nom.",   usesPhoto: true,  recommended: ["dev", "design"] },
  { id: "classic",   name: "Classic",   blurb: "Deux colonnes épurées, fidèle au CV original de l'app.",  usesPhoto: false, recommended: ["dev", "engineer", "other"] },
  { id: "ats", name: "ATS — Classique", blurb: "Une colonne, rubriques standard et texte simple, sans photo ni pictogrammes.", usesPhoto: false },
  { id: "ats-compact", name: "ATS — Compact", blurb: "Version une colonne plus dense, avec les mêmes rubriques standard.", usesPhoto: false },
];

export interface Domain { id: string; label: string; pal: string; tpl: string; title: string }
export const DOMAINS: Domain[] = [
  { id: "dev",      label: "Développement / Tech",      pal: "teal",      tpl: "aurora",    title: "Développeur Full Stack" },
  { id: "design",   label: "Design / Création",         pal: "plum",      tpl: "spectrum",  title: "Designer Produit" },
  { id: "market",   label: "Marketing / Communication", pal: "ocre",      tpl: "horizon",   title: "Chargé(e) de Marketing" },
  { id: "finance",  label: "Finance / Conseil",         pal: "royal",     tpl: "onyx",      title: "Analyste Financier" },
  { id: "engineer", label: "Ingénierie",                pal: "slateblue", tpl: "aurora",    title: "Ingénieur" },
  { id: "health",   label: "Santé / Médical",           pal: "emerald",   tpl: "horizon",   title: "Professionnel de Santé" },
  { id: "law",      label: "Droit / Juridique",         pal: "bordeaux",  tpl: "onyx",      title: "Juriste" },
  { id: "edu",      label: "Éducation / Recherche",     pal: "forest",    tpl: "editorial", title: "Enseignant-Chercheur" },
  { id: "hr",       label: "Ressources Humaines",       pal: "copper",    tpl: "horizon",   title: "Chargé(e) RH" },
  { id: "other",    label: "Autre",                     pal: "ocre",      tpl: "aurora",    title: "Votre intitulé de poste" },
];

export function paletteById(id: string): Palette {
  return PALETTES.find((p) => p.id === id) ?? PALETTES[0];
}

