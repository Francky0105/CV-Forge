// Structure de données d'un CV (stockée en JSON dans la BDD)
export interface CVLink { label: string; value: string }
export interface CVExperience {
  role: string; org: string; start: string; end: string; current: boolean; bullets: string[];
}
export interface CVEducation { degree: string; school: string; start: string; end: string; note: string }
export interface CVCertification { name: string; issuer: string; year: string }
export interface CVProject { name: string; description: string; tech: string }
export interface CVSkillGroup { label: string; items: string; level?: string }
export interface CVLanguage { name: string; level: string }

export interface CVData {
  fullName: string;
  surnameCaps: boolean;
  surnameWords: number;
  domain: string;
  title: string;
  photo: string; // data URL ou URL
  location: string;
  email: string;
  phone: string;
  links: CVLink[];
  summary: string;
  experiences: CVExperience[];
  education: CVEducation[];
  certifications: CVCertification[];
  projects: CVProject[];
  skillGroups: CVSkillGroup[];
  languages: CVLanguage[];
  interests: string;
}

export type TemplateId =
  | "aurora" | "horizon" | "onyx" | "slate"
  | "editorial" | "chronicle" | "spectrum" | "vertex" | "classic"
  | "ats" | "ats-compact";

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  blurb: string;
  usesPhoto: boolean;      // le modèle exploite-t-il la photo ?
  recommended?: string[];  // domaines conseillés
}

export interface Palette {
  id: string; name: string;
  accent: string; dark: string; soft: string; text: string;
}

export interface CVRecord {
  id: string; title: string; template: TemplateId; palette: string;
  data: CVData; updatedAt?: string;
}
