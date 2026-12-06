export type Lang = "en" | "es";

export type Experience = {
  company: string;
  role: string;
  start: string;
  /** End year, or `null` while ongoing. */
  end: string | null;
  mode?: string;
  summary: string;
  highlights?: string[];
  stack: string[];
};

export type Education = {
  institution: string;
  degree: string;
  start: string;
  end: string;
};

export type Project = {
  name: string;
  url: string;
  repo?: string;
  year: string;
  kind: string;
  summary: string;
  stack: string[];
  status: string;
  image: { src: string; alt: string; width: number; height: number };
};

/** Every visitor-facing string for one language. Both languages share this shape. */
export type Content = {
  lang: Lang;
  /** The toggle's target language. */
  otherLang: { lang: Lang; label: string; href: string; aria: string };
  meta: { title: string; description: string; ogLocale: string };
  role: string;
  heroLine: string;
  nav: { href: string; label: string }[];
  menu: { open: string; close: string; getInTouch: string; pages: string; featured: string; elsewhere: string };
  sections: { work: string; experience: string; about: string; contact: string; education: string; now: string };
  projects: Project[];
  projectLabels: { year: string; kind: string; stack: string; status: string; visit: string; source: string };
  experience: Experience[];
  present: string;
  aboutLead: string;
  intro: string[];
  education: Education;
  now: string[];
  contact: { headline: string; text: string; services: string; servicesLink: string; backToTop: string };
  copy: { idle: string; done: string };
  details: { open: string; close: string };
  portraitAlt: string;
};
