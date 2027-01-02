/** Facts about Andrez for the Research, Experience, About and Skills sections. */

export const experience = [
  {
    title: "1st place, H2O Hackathon",
    place: "Modesto Junior College",
    date: "May 2026",
    points: [
      "Built and delivered a water quality awareness app before the deadline.",
      "Worked with a team to design, test and deploy it.",
    ],
    link: {
      label: "Read my LinkedIn post about it",
      href: "https://www.linkedin.com/posts/andrez-de-la-torre-24146633b_techtrends-computerscience-hackathon-activity-7457108835913310208-mHO9",
    },
  },
  {
    title: "Game QA Tester and AI Research Assistant",
    place: "Modesto Junior College",
    date: "August 2026 to present",
    points: [
      "Test Pixel Code Quest, a Python-based game, and report bugs, gameplay problems and unclear instructions.",
      "Research AI, information systems and business automation, and test AI tools that could speed up projects.",
    ],
  },
];

/**
 * Research without a case study yet. To give one its own page, move it to
 * backend/projects.json with "kind": "research".
 */
export const otherResearch = [
  // Add the links here when they are ready.
  {
    title: "Can AI detect malware?",
    summary:
      "My capstone as an AI Research Assistant at Modesto Junior College. I tested whether AI can detect malware.",
    status: "Links coming soon",
  },
  {
    title: "Honors research project",
    summary: "A new personal project that I am planning now.",
    status: "Not started yet",
  },
];

export const education = [
  {
    school: "University of the Pacific",
    program: "B.S. in Computer Science",
    date: "Transferring fall 2027, expected spring 2029",
  },
  {
    school: "Modesto Junior College",
    program: "A.A. in Computer Science",
    date: "August 2024 to spring 2027 (expected)",
  },
  {
    school: "Modesto Junior College",
    program: "Programming Specialist certificate",
    date: "August 2024 to May 2026",
  },
];

export const skills = [
  { group: "Languages", items: ["C++", "Go", "Python", "JavaScript", "SQL", "Bash"] },
  { group: "Web and data", items: ["HTML", "CSS", "REST APIs", "PostgreSQL"] },
  { group: "Tools", items: ["Git", "GitHub", "Linux", "AWS", "CMake", "Render"] },
  { group: "AI-assisted development", items: ["Claude Code", "Cursor", "MCP servers"] },
];
