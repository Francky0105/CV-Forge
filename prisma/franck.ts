import type { CVData } from "../src/lib/types";

// CV de démonstration reproduisant celui livré (modèle Aurora + palette Ocre).
// `photo` est injectée au moment du seed depuis prisma/assets/franck.jpg.
export function franckCV(photoDataUrl = ""): CVData {
  return {
    fullName: "Tassain Djemgim Raymond Franck",
    surnameCaps: true,
    surnameWords: 2, // "TASSAIN DJEMGIM" en capitales, "Raymond Franck" en casse normale
    domain: "dev",
    title: "Développeur Full Stack · Génie logiciel",
    photo: photoDataUrl,
    location: "Douala, Cameroun",
    email: "franckytassain20@gmail.com",
    phone: "+237 674 344 470 / 657 091 916",
    links: [
      { label: "GitHub", value: "github.com/Francky0105" },
      { label: "LinkedIn", value: "Franck Tassain" },
      { label: "Portfolio", value: "portfolio-tassain.netlify.app" },
    ],
    summary:
      "Étudiant en 5e année de génie logiciel à l'École Nationale Supérieure Polytechnique de Douala. Au fil de cinq stages, je suis passé par le développement web et mobile, la création d'un site d'entreprise de bout en bout et la maintenance informatique. J'aime comprendre comment les choses fonctionnent et aller au bout de ce que je commence.",
    experiences: [
      {
        role: "Développeur Full Stack — stage", org: "Matrix Télécoms",
        start: "Août 2025", end: "Sept. 2025", current: false,
        bullets: ["Mise en place et supervision du réseau de téléphonie interne de l'entreprise, au sein du NOC (Network Operations Center)."],
      },
      {
        role: "Développeur Full Stack — stage", org: "AppsTech Labs",
        start: "Juil. 2024", end: "Sept. 2024", current: false,
        bullets: [
          "Conçu et intégré des API REST (CRUD complet) consommées par les applications, avec gestion de la base MySQL.",
          "Sécurisé l'application : gestion des accès et protection contre les injections SQL.",
        ],
      },
      {
        role: "Développeur Machine Learning — stage", org: "AppsTech Labs",
        start: "Juil. 2023", end: "Sept. 2023", current: false,
        bullets: ["Préparation de jeux de données et prise en main de l'entraînement de modèles d'apprentissage automatique."],
      },
      {
        role: "Maintenance informatique & Développeur web — stage", org: "COM.INFOS",
        start: "Juil. 2022", end: "Août 2022", current: false,
        bullets: [
          "Conçu et livré le site web de l'entreprise de bout en bout (React.js côté front, Node.js côté back).",
          "Diagnostiqué et réparé les pannes matérielles et logicielles du parc (laptops et postes fixes).",
        ],
      },
      {
        role: "Maintenance informatique — stage", org: "Kalfrelec SARL",
        start: "Août 2022", end: "Sept. 2022", current: false,
        bullets: ["Appui à la maintenance informatique et au câblage réseau, au sein du département Maintenance."],
      },
    ],
    education: [
      { degree: "Génie Logiciel — 5e année (en cours)", school: "École Nationale Supérieure Polytechnique de Douala", start: "Oct. 2021", end: "présent", note: "" },
    ],
    certifications: [],
    projects: [],
    skillGroups: [
      { label: "Front-end", items: "HTML5, CSS, JavaScript, React.js", level: "Intermédiaire" },
      { label: "Back-end & BDD", items: "Node.js, PHP, MySQL, API REST", level: "Intermédiaire" },
      { label: "Mobile", items: "Flutter, Android Studio", level: "Débutant" },
      { label: "Outils", items: "Git, Docker, Postman, VS Code, Figma", level: "Expert" },
      { label: "Réseaux", items: "TCP/IP, DNS, VPN", level: "Débutant" },
    ],
    languages: [
      { name: "Français", level: "courant" },
      { name: "Anglais", level: "intermédiaire" },
    ],
    interests: "Football · Jeux vidéo · Montage vidéo",
  };
}
