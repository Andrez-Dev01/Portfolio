import type { IconName } from "@/components/icon";

export const site = {
  name: "Andrez De La Torre",
  role: "Computer Science student",
  email: "andrez.code@gmail.com",
  resume: "/resume.pdf",
};

export type Section = { id: string; label: string; icon: IconName };

/** Page sections, in order. The navigation and the page both use this list. */
export const sections: Section[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "projects", label: "Projects", icon: "folder" },
  { id: "research", label: "Research", icon: "flask" },
  { id: "experience", label: "Experience", icon: "briefcase" },
  { id: "about", label: "About", icon: "user" },
  { id: "skills", label: "Skills", icon: "code" },
  { id: "contact", label: "Contact", icon: "mail" },
];

type SocialLink = { label: string; icon: IconName; href: string };

export const socialLinks: SocialLink[] = [
  { label: "GitHub", icon: "github", href: "https://github.com/Andrez-Dev01" },
  {
    label: "LinkedIn",
    icon: "linkedin",
    href: "https://www.linkedin.com/in/andrez-de-la-torre-24146633b",
  },
];
