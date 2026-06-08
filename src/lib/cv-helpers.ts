import type { CVData, CVExperience } from "./types";

export function emptyCV(): CVData {
  return {
    fullName: "", surnameCaps: true, surnameWords: 1, domain: "other", title: "",
    photo: "", location: "", email: "", phone: "",
    links: [{ label: "LinkedIn", value: "" }],
    summary: "",
    experiences: [{ role: "", org: "", start: "", end: "", current: false, bullets: [""] }],
    education: [{ degree: "", school: "", start: "", end: "", note: "" }],
    certifications: [],
    projects: [],
    skillGroups: [{ label: "Compétences", items: "", level: "" }],
    languages: [{ name: "", level: "" }],
    interests: "",
  };
}

export function sampleCV(): CVData {
  return {
    fullName: "Awa Camille Diallo", surnameCaps: true, surnameWords: 1,
    domain: "design", title: "Designer Produit · UX/UI",
    photo: "",
    location: "Dakar, Sénégal", email: "awa.diallo@email.com", phone: "+221 77 123 45 67",
    links: [
      { label: "Portfolio", value: "awadiallo.design" },
      { label: "LinkedIn", value: "awa-diallo" },
      { label: "Dribbble", value: "dribbble.com/awad" },
    ],
    summary:
      "Designer produit avec 4 ans d'expérience, de la recherche utilisateur à l'interface finale. J'aime transformer des problèmes flous en parcours simples et mesurables, et travailler au plus près des équipes produit et ingénierie.",
    experiences: [
      { role: "Designer Produit Senior", org: "Orange Digital", start: "2023", end: "présent", current: true,
        bullets: [
          "Refonte du parcours d'inscription : taux de conversion porté de 38 % à 57 % en deux trimestres.",
          "Mise en place d'un design system partagé par 4 équipes, réduisant le temps d'intégration de moitié.",
        ] },
      { role: "Designer UX/UI", org: "Studio Baobab", start: "2021", end: "2023", current: false,
        bullets: [
          "Conception de 12 produits clients (web et mobile), de l'atelier de cadrage à la livraison.",
          "Tests d'utilisabilité menés sur chaque projet pour valider les choix avant développement.",
        ] },
      { role: "Designer junior", org: "Freelance", start: "2020", end: "2021", current: false,
        bullets: ["Identités visuelles et maquettes pour startups et PME locales."] },
    ],
    education: [
      { degree: "Master en Design d'Interaction", school: "École de Design", start: "2018", end: "2020", note: "Mention Bien" },
      { degree: "Licence en Arts Appliqués", school: "Université de Dakar", start: "2015", end: "2018", note: "" },
    ],
    certifications: [
      { name: "Google UX Design Professional", issuer: "Google / Coursera", year: "2023" },
      { name: "Nielsen Norman UX Certification", issuer: "NN/g", year: "2022" },
    ],
    projects: [
      { name: "Dashboard Analytique Orange", description: "Refonte complète du tableau de bord interne : flux données temps réel, visualisations D3.js, réduction du temps de décision de 40 %.", tech: "React, D3.js, TypeScript" },
      { name: "App mobile bien-être", description: "Conception UX/UI d'une app de suivi bien-être, de la recherche utilisateur au prototype testé sur 30 participants.", tech: "Figma, Framer" },
    ],
    skillGroups: [
      { label: "Design", items: "Recherche UX, Wireframing, Prototypage, Design System", level: "Expert" },
      { label: "Outils", items: "Figma, Sketch, Framer, Adobe CC", level: "Expert" },
      { label: "Méthodes", items: "Design Thinking, Tests d'utilisabilité, Atelier de cadrage", level: "Intermédiaire" },
    ],
    languages: [
      { name: "Français", level: "natif" },
      { name: "Anglais", level: "courant" },
      { name: "Wolof", level: "natif" },
    ],
    interests: "Photographie · Typographie · Randonnée",
  };
}

/* -------- helpers de formatage (réutilisés par tous les modèles) -------- */
export function displayName(d: CVData): string {
  const parts = (d.fullName || "").trim().split(/\s+/).filter(Boolean);
  if (!d.surnameCaps || parts.length < 2) return d.fullName || "Votre Nom";
  const n = Math.max(1, Math.min(d.surnameWords || 1, parts.length - 1));
  return parts.slice(0, n).join(" ").toUpperCase() + " " + parts.slice(n).join(" ");
}
export function nameLines(d: CVData): [string, string] {
  const parts = (d.fullName || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return [d.fullName || "Votre Nom", ""];
  const fam = d.surnameCaps ? Math.max(1, Math.min(d.surnameWords || 1, parts.length - 1)) : Math.ceil(parts.length / 2);
  let l1 = parts.slice(0, fam).join(" ");
  if (d.surnameCaps) l1 = l1.toUpperCase();
  return [l1, parts.slice(fam).join(" ")];
}
export function initials(d: CVData): string {
  const p = (d.fullName || "").trim().split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] || "?") + (p[1]?.[0] || "")).toUpperCase();
}
export function expDates(e: CVExperience): string {
  const b = e.current ? "Aujourd'hui" : e.end;
  return [e.start, b].filter(Boolean).join(" – ");
}
export function splitItems(s: string): string[] {
  return (s || "").split(",").map((x) => x.trim()).filter(Boolean);
}
export const hasAny = <T,>(arr: T[], pred: (x: T) => boolean) => (arr || []).some(pred);