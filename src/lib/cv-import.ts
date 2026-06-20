import { emptyCV } from "./cv-helpers";
import type { CVData } from "./types";

type SectionName = "experiences" | "education" | "skillGroups" | "languages" | "certifications" | "projects" | "summary" | "interests";

const SECTION_ALIASES: Record<string, SectionName> = {
  experience: "experiences",
  experiences: "experiences",
  experienceprofessionnelle: "experiences",
  experiencesprofessionnelles: "experiences",
  emploi: "experiences",
  parcours: "experiences",
  formation: "education",
  formations: "education",
  education: "education",
  diplome: "education",
  diplomes: "education",
  profil: "summary",
  resume: "summary",
  propos: "summary",
  apropos: "summary",
  objectif: "summary",
  summary: "summary",
  competences: "skillGroups",
  competencestechniques: "skillGroups",
  skills: "skillGroups",
  langues: "languages",
  languages: "languages",
  certifications: "certifications",
  certificats: "certifications",
  projets: "projects",
  projects: "projects",
  interets: "interests",
  centresdinteret: "interests",
  loisirs: "interests",
};

export function cvDataFromText(rawText: string): CVData {
  const text = normalizeText(rawText);
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  const sections = splitSections(lines);
  const header = sections.header ?? [];
  const identity = parseIdentity(header);

  const cv = emptyCV();
  cv.email = findFirst(text, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  cv.phone = findFirst(text, /(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?){2,5}\d{2,4}/);
  cv.links = extractLinks(text);
  cv.fullName = identity.fullName;
  cv.title = identity.title;
  cv.surnameWords = guessSurnameWords(cv.fullName);
  cv.location = lines.find(looksLikeLocation) ?? "";
  cv.summary = firstParagraph(sections.summary) || firstParagraph(header.slice(identity.summaryStart));
  cv.experiences = parseExperiences(sections.experiences);
  cv.education = parseEducation(sections.education);
  cv.skillGroups = parseSkills(sections.skillGroups);
  cv.languages = parseLanguages(sections.languages);
  cv.certifications = parseCertifications(sections.certifications);
  cv.projects = parseProjects(sections.projects);
  cv.interests = joinInline(sections.interests);

  return ensureEditable(cv);
}

export function importedTitle(data: CVData, fileName?: string) {
  if (data.fullName) return `CV importe - ${data.fullName}`;
  if (fileName) return `CV importe - ${fileName.replace(/\.[^.]+$/, "")}`;
  return "CV importe";
}

export function normalizeImportedData(value: unknown): CVData | null {
  if (!value || typeof value !== "object") return null;
  const source = value as Partial<CVData>;
  const base = emptyCV();
  return ensureEditable({
    ...base,
    ...source,
    links: Array.isArray(source.links) ? source.links : base.links,
    experiences: Array.isArray(source.experiences) ? source.experiences : base.experiences,
    education: Array.isArray(source.education) ? source.education : base.education,
    certifications: Array.isArray(source.certifications) ? source.certifications : base.certifications,
    projects: Array.isArray(source.projects) ? source.projects : base.projects,
    skillGroups: Array.isArray(source.skillGroups) ? source.skillGroups : base.skillGroups,
    languages: Array.isArray(source.languages) ? source.languages : base.languages,
  });
}

function splitSections(lines: string[]) {
  const sections: Partial<Record<SectionName | "header", string[]>> = { header: [] };
  let current: SectionName | "header" = "header";

  for (const line of lines) {
    if (isIgnoredHeading(line)) continue;
    const key = sectionKey(line);
    if (key) {
      current = key;
      sections[current] ??= [];
      continue;
    }
    sections[current] ??= [];
    sections[current]!.push(line);
  }

  return sections;
}

function sectionKey(line: string): SectionName | null {
  const normalized = stripAccents(line).toLowerCase().replace(/[:|'"'"'’.-]/g, "").trim();
  if (normalized.length > 42) return null;
  const compact = normalized.replace(/\s+/g, "");
  return SECTION_ALIASES[normalized] ?? SECTION_ALIASES[compact] ?? null;
}

function parseIdentity(lines: string[]) {
  const useful = lines.filter((line) => !looksLikeContact(line) && !isIgnoredHeading(line));
  const first = useful[0] ?? "";
  const second = useful[1] ?? "";
  const third = useful[2] ?? "";

  const combineName = looksLikeNameLine(first) && looksLikeNameLine(second) && !looksLikeJobTitle(second);
  const fullName = combineName ? [first, second].filter(Boolean).join(" ") : first;
  const title = combineName ? (looksLikeJobTitle(third) ? third : "") : (looksLikeJobTitle(second) ? second : third);
  const summaryStart = combineName ? (looksLikeJobTitle(third) ? 3 : 2) : (looksLikeJobTitle(second) ? 2 : 1);

  return { fullName, title, summaryStart };
}

function parseExperiences(lines?: string[]) {
  const blocks: string[][] = [];
  let current: string[] = [];

  for (const line of lines ?? []) {
    if (looksLikeExperienceStart(line) && current.length) {
      blocks.push(current);
      current = [line];
      continue;
    }
    current.push(line);
  }
  if (current.length) blocks.push(current);

  const experiences: Array<{
    role: string;
    org: string;
    start: string;
    end: string;
    current: boolean;
    bullets: string[];
  }> = [];

  for (const block of blocks) {
    const titleLine = block[0] ?? "";
    const metaLine = block[1] ?? "";
    const [roleFromTitle, orgFromTitle] = splitRoleOrg(titleLine);
    const [orgFromMeta, dateFromMeta] = parseExperienceMeta(metaLine);
    const date = dateFromMeta || (block.join(" ").match(/((?:janv\.?|fevr\.?|mars|avr\.?|mai|juin|juil\.?|aout|sept\.?|oct\.?|nov\.?|dec\.?|\d{4})[^,\n]*?(?:present|aujourd'hui|actuel|\d{4}))/i)?.[1] ?? "");
    const bullets = block.slice(2).map(cleanBullet).filter(Boolean);
    const isRoleBlock = looksLikeExperienceStart(titleLine) || !!date || !!orgFromMeta || !!orgFromTitle;

    if (!isRoleBlock && experiences.length) {
      experiences[experiences.length - 1].bullets.push(...block.map(cleanBullet).filter(Boolean));
      continue;
    }

    experiences.push({
      role: roleFromTitle || titleLine,
      org: orgFromMeta || orgFromTitle,
      start: date ? splitDateRange(date)[0] : "",
      end: date ? splitDateRange(date)[1] : "",
      current: /present|aujourd'hui|actuel/i.test(date),
      bullets: bullets.length ? bullets : [""],
    });
  }

  const normalized = experiences.filter((exp) => {
    const titleLike = looksLikeJobTitle(exp.role);
    return titleLike || exp.start || exp.end || exp.org;
  });

  const collapsed: typeof normalized = [];
  for (const exp of normalized) {
    const isLooseText = !looksLikeJobTitle(exp.role) && !exp.start && !exp.end;
    if (isLooseText && collapsed.length) {
      collapsed[collapsed.length - 1].bullets.push(...[exp.role, exp.org, ...exp.bullets].map(cleanBullet).filter(Boolean));
      continue;
    }
    collapsed.push(exp);
  }

  return collapsed.length ? collapsed : emptyCV().experiences;
}

function parseEducation(lines?: string[]) {
  const blocks = groupBlocks(lines);
  const education = blocks.map((block) => {
    const first = block[0] ?? "";
    const [degree, school] = splitRoleOrg(first);
    const years = block.join(" ").match(/(?:19|20)\d{2}(?:\s*(?:-|–|—|a|à|to)\s*(?:present|aujourd'hui|(?:19|20)\d{2}))?/i)?.[0] ?? "";
    const [start, end] = splitDateRange(years);
    return { degree: degree || first, school, start, end, note: block.slice(1).join(" ") };
  }).filter((item) => (item.degree || item.school) && (item.start || item.end));

  return education.length ? education : emptyCV().education;
}

function parseSkills(lines?: string[]) {
  const source = (lines ?? []).map((line) => cleanBullet(line)).filter(Boolean);
  if (!source.length) return emptyCV().skillGroups;

  const grouped: Array<{ label: string; items: string[] }> = [];
  let currentLabel = "";
  let currentItems: string[] = [];

  const push = () => {
    if (!currentLabel && !currentItems.length) return;
    grouped.push({ label: currentLabel || "Compétences", items: currentItems });
    currentLabel = "";
    currentItems = [];
  };

  for (const line of source) {
    if (looksLikeSkillHeading(line)) {
      push();
      currentLabel = normalizeSkillHeading(line);
      continue;
    }
    currentItems.push(line);
  }
  push();

  if (!grouped.length) {
    return [{ label: "Compétences", items: source.join(" · "), level: "" }];
  }

  return grouped.map((group) => ({
    label: group.label,
    items: group.items.join(" · "),
    level: "",
  }));
}

function parseLanguages(lines?: string[]) {
  const items = splitList(joinInline(lines)).map((item) => {
    const [name, ...level] = item.split(/[-:–—]/);
    return { name: name.trim(), level: level.join("-").trim() };
  }).filter((item) => item.name && !looksLikeSkillHeading(item.name));

  return items.length ? items : emptyCV().languages;
}

function parseCertifications(lines?: string[]) {
  return (lines ?? []).map((line) => {
    const year = line.match(/(?:19|20)\d{2}/)?.[0] ?? "";
    const clean = line.replace(year, "").trim();
    const [name, issuer = ""] = clean.split(/[-–—|]/).map((part) => part.trim());
    return { name, issuer, year };
  }).filter((item) => item.name);
}

function parseProjects(lines?: string[]) {
  return groupBlocks(lines).map((block) => {
    const [name, tech = ""] = (block[0] ?? "").split(/[-–—|]/).map((part) => part.trim());
    return { name, tech, description: block.slice(1).join(" ") };
  }).filter((item) => item.name || item.description);
}

function groupBlocks(lines?: string[]) {
  if (!lines?.length) return [];
  const blocks: string[][] = [];
  let current: string[] = [];

  for (const line of lines) {
    if (/^[-*•]\s+/.test(line) && current.length) {
      current.push(line);
      continue;
    }
    if (current.length && looksLikeNewBlock(line)) {
      blocks.push(current);
      current = [line];
      continue;
    }
    current.push(line);
  }

  if (current.length) blocks.push(current);
  return blocks;
}

function looksLikeNewBlock(line: string) {
  return /(?:19|20)\d{2}/.test(line) || /[-–—|]/.test(line) || line.length < 80;
}

function looksLikeExperienceStart(line: string) {
  const normalized = stripAccents(line).toLowerCase();
  if (/\b(?:19|20)\d{2}\b|janv|fevr|mars|avr|mai|juin|juil|aout|sept|oct|nov|dec|present|aujourd'hui|actuel/.test(normalized)) return false;
  return (
    /stage|freelance|developer|developpeur|maintenance|machine learning|technicien|ingenieur|intern/i.test(normalized)
    || (/[-–—]/.test(line) && line.length <= 70 && !line.includes("·"))
  );
}

function parseExperienceMeta(line: string) {
  if (!line) return ["", ""] as const;
  const parts = line.split(/\s*·\s*/).map((part) => part.trim()).filter(Boolean);
  if (parts.length >= 2) return [parts[0], parts.slice(1).join(" · ")] as const;
  const dateMatch = line.match(/((?:janv\.?|fevr\.?|mars|avr\.?|mai|juin|juil\.?|aout|sept\.?|oct\.?|nov\.?|dec\.?|\d{4})[^,\n]*?(?:present|aujourd'hui|actuel|\d{4}))/i);
  return [parts[0] ?? "", dateMatch?.[1] ?? ""] as const;
}

function splitDateRange(value: string) {
  const parts = value.split(/\s*(?:-|–|—|\bto\b|\bà\b)\s*/i).map((part) => part.trim()).filter(Boolean);
  return [parts[0] ?? "", parts.slice(1).join(" ")] as const;
}

function splitRoleOrg(line: string): [string, string] {
  const parts = line.split(/\s+(?:chez|at)\s+|[-–—|]/i).map((part) => part.trim()).filter(Boolean);
  return [parts[0] ?? "", parts[1] ?? ""];
}

function extractLinks(text: string) {
  const urls = Array.from(text.matchAll(/(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s]*)?/gi))
    .map((match) => match[0])
    .filter((url) => !url.includes("@"));

  const links = urls.map((value) => ({
    label: labelForUrl(value),
    value,
  }));

  return links.length ? links : emptyCV().links;
}

function labelForUrl(value: string) {
  const lower = value.toLowerCase();
  if (lower.includes("linkedin")) return "LinkedIn";
  if (lower.includes("github")) return "GitHub";
  if (lower.includes("portfolio")) return "Portfolio";
  return "Lien";
}

function ensureEditable(data: CVData): CVData {
  return {
    ...emptyCV(),
    ...data,
    links: data.links?.length ? data.links : emptyCV().links,
    experiences: data.experiences?.length ? data.experiences : emptyCV().experiences,
    education: data.education?.length ? data.education : emptyCV().education,
    skillGroups: data.skillGroups?.length ? data.skillGroups : emptyCV().skillGroups,
    languages: data.languages?.length ? data.languages : emptyCV().languages,
    certifications: data.certifications ?? [],
    projects: data.projects ?? [],
  };
}

function normalizeText(text: string) {
  return text.replace(/\r/g, "\n").replace(/\t/g, " ").replace(/\n{3,}/g, "\n\n");
}

function stripAccents(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function isIgnoredHeading(line: string) {
  return stripAccents(line).toLowerCase().replace(/[\s'’:-]/g, "") === "informationspersonnelles";
}

function looksLikeContact(line: string) {
  return /@|\+\d|linkedin|github|portfolio|www\.|https?:\/\//i.test(line);
}

function looksLikeJobTitle(line: string) {
  return /[·•]|developer|développeur|engineer|designer|analyst|manager|consultant|technicien|ingénieur|student|étudiant|génie|stack|backend|front-end|full stack|machine learning|maintenance/i.test(line);
}

function looksLikeNameLine(line: string) {
  return !!line && line.length <= 40 && !looksLikeContact(line) && !looksLikeJobTitle(line);
}

function looksLikeLocation(line: string) {
  return /^[A-ZÀ-ÖØ-Þ][^@]+,\s*[A-ZÀ-ÖØ-Þ][^@]+$/.test(line) && !looksLikeContact(line) && !looksLikeJobTitle(line);
}

function looksLikeSectionTitle(line: string) {
  return Boolean(sectionKey(line));
}

function findFirst(text: string, regex: RegExp) {
  return text.match(regex)?.[0]?.trim() ?? "";
}

function firstParagraph(lines?: string[]) {
  return (lines ?? []).slice(0, 4).map(cleanBullet).filter((line) => line.length > 1).join(" ");
}

function joinInline(lines?: string[]) {
  return (lines ?? []).map(cleanBullet).filter(Boolean).join(", ");
}

function splitList(text: string) {
  return text.split(/[,;•\n]/).map((item) => item.trim()).filter(Boolean);
}

function cleanBullet(line: string) {
  return line.replace(/^[-*•]\s*/, "").trim();
}

function guessSurnameWords(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return parts.length > 2 ? 1 : 1;
}

function looksLikeSkillHeading(line: string) {
  return /^[A-Z0-9À-ÖØ-Þ&'’\- ]{3,}$/.test(line) && line.length <= 28 && !/\b\d\b/.test(line) && (!line.includes(" ") || /[&\-]/.test(line));
}

function normalizeSkillHeading(line: string) {
  return line.replace(/\s+/g, " ").trim().replace(/['’]/g, "'");
}
