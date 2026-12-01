export type ContainerId =
  | "process"
  | "work"
  | "about"
  | "kit"
  | "hello"
  | "do"
  | "archive";

export type SizeKey = "std" | "hero" | "cube";

export const PALETTE = {
  page: "#E27657",
  word: "#F6EDE1",
  ui: "#FFFFFF",
  accent: "#F0653F",
  navy: "#1F2E5C",
  mustard: "#E0A93B",
  ivory: "#F2EBDD",
  sky: "#8FC3E6",
  inside: "#1A1D2B",
  steel: "#E4E1DC",
  bolts: "#9b968f",
  lockRods: "#d8d3cb",
  cable: "#d9d6d0",
} as const;

export const SIZES: Record<SizeKey, { L: number; H: number; D: number }> = {
  std: { L: 252, H: 104, D: 104 },
  hero: { L: 430, H: 158, D: 140 },
  cube: { L: 142, H: 96, D: 112 },
};

export const WALL_T = 4;
export const FRAME_F = 7;

export interface ContainerDef {
  id: ContainerId;
  labelLines: string[];
  menuLabel: string;
  color: string;
  ink: string;
  size: SizeKey;
  pos: [number, number, number]; // design (x, y, z) -> world (x, -y, z)
  rot: [number, number, number]; // Euler XYZ radians
}

export const CONTAINERS: ContainerDef[] = [
  {
    id: "process",
    labelLines: ["PROCESS"],
    menuLabel: "Open process",
    color: PALETTE.ivory,
    ink: PALETTE.navy,
    size: "std",
    pos: [352, 575, 34],
    rot: [0.22, -0.52, 0.27],
  },
  {
    id: "work",
    labelLines: ["THE", "WORK"],
    menuLabel: "Open the work",
    color: PALETTE.navy,
    ink: PALETTE.ui,
    size: "hero",
    pos: [676, 620, 0],
    rot: [0.14, 0.06, 0],
  },
  {
    id: "about",
    labelLines: ["ABOUT", "ME"],
    menuLabel: "Open about me",
    color: PALETTE.mustard,
    ink: PALETTE.ui,
    size: "cube",
    pos: [560, 500, -6],
    rot: [0.16, 0.2, 0],
  },
  {
    id: "kit",
    labelLines: ["TOOL", "KIT"],
    menuLabel: "Open tool kit",
    color: PALETTE.sky,
    ink: PALETTE.ui,
    size: "cube",
    pos: [556, 410, -14],
    rot: [0.18, 0.14, 0],
  },
  {
    id: "hello",
    labelLines: ["SAY", "HELLO"],
    menuLabel: "Open say hello",
    color: PALETTE.sky,
    ink: PALETTE.ui,
    size: "std",
    pos: [792, 474, -40],
    rot: [0.24, -0.2, -0.4],
  },
  {
    id: "do",
    labelLines: ["WHAT", "I DO"],
    menuLabel: "Open what i do",
    color: PALETTE.navy,
    ink: PALETTE.ui,
    size: "std",
    pos: [1000, 592, 28],
    rot: [0.22, -0.4, -0.4],
  },
  {
    id: "archive",
    labelLines: ["ARCHIVE"],
    menuLabel: "Open archive",
    color: PALETTE.mustard,
    ink: PALETTE.ui,
    size: "std",
    pos: [1196, 616, 120],
    rot: [0.2, -0.28, -0.32],
  },
];

export interface DropSpec {
  id: ContainerId;
  dropY: number;
  dRotX?: number;
  dRotZ?: number;
}

export const RESTING_DROPS: Partial<Record<ContainerId, DropSpec[]>> = {
  about: [{ id: "kit", dropY: 90 }],
  work: [
    { id: "about", dropY: 194 },
    { id: "kit", dropY: 194 },
    { id: "hello", dropY: 126, dRotX: -0.05, dRotZ: 0.3 },
  ],
};

// Menu order matching the card numbering 01..07
export const MENU_ORDER: ContainerId[] = [
  "about",
  "do",
  "work",
  "process",
  "kit",
  "archive",
  "hello",
];
