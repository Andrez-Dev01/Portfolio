/** Outline icons on a 24px grid. They take their color from the text around them. */
const paths = {
  home: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z",
  folder: "M3 6a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z",
  flask: "M9 3h6M10 3v6l-5.300 9.500A1.700 1.700 0 0 0 6.200 21h11.600a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7.500 15h9",
  briefcase: "M4 8h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM8 8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M3 13h18",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.5-6 8-6s8 2 8 6",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5",
  mail: "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3.5 6.5L12 13l8.5-6.5",
  github:
    "M9 19c-4 1.3-4-2-6-2.5M15 22v-3.6c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.500 3.700 5.400 4 5.400 4a4.200 4.200 0 0 0-.1 3.200A4.600 4.600 0 0 0 4 10.400c0 4.600 2.700 5.700 5.500 6-.6.6-.6 1.200-.5 2V22",
  linkedin: "M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0",
  external: "M7 17L17 7M8 7h9v9",
  down: "M12 5v14M6 13l6 6 6-6",
  file: "M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5M9 13h6M9 17h4",
  menu: "M4 8h16M4 16h16",
  back: "M19 12H5M11 6l-6 6 6 6",
  next: "M5 12h14M13 6l6 6-6 6",
} as const;

export type IconName = keyof typeof paths;

type IconProps = { name: IconName; className?: string };

export function Icon({ name, className = "size-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={paths[name]} />
    </svg>
  );
}
