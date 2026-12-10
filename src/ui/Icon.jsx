// Small inline-SVG icon set shared by every page (stroke icons, 24-unit grid, currentColor).
// <Icon name="leaf" size={18} /> — decorative by default; pass `label` to make it announced.
const P = {
  leaf: "M5 19c8 0 14-6 14-14C11 5 5 11 5 19Zm0 0 7-7",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Zm0 14a2 2 0 0 1 2-2h13",
  play: "M7 4v16l13-8L7 4Z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0",
  map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14",
  bowl: "M3 11h18a9 9 0 0 1-18 0Zm5-4c0-1 1-2 2-2m3 2c0-1 1-2 2-2",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4l3 2",
  calendar: "M4 6h16v14H4V6Zm0 4h16M8 3v4m8-4v4",
  spark: "M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.5 2.5m7 7L18 18M6 18l2.5-2.5m7-7L18 6",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-10v6m0-9v.01",
  source: "M9 15 15 9m-4-3 1-1a4 4 0 0 1 6 6l-1 1M7 12l-1 1a4 4 0 0 0 6 6l1-1",
  chevron: "m6 9 6 6 6-6",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4",
  list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  moon: "M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10Z",
  music: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  run: "M13 4a1.5 1.5 0 1 0 0 .01M7 21l3-6 3 2v5m-5-10 3-3 3 3 3 1m-9-1-3 3",
  brain: "M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a3 3 0 0 0-3-1Zm6 0a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  people: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-6 9a6 6 0 0 1 12 0m1-9a3 3 0 1 0 0-6m2 15a6 6 0 0 0-3-5",
  close: "M6 6l12 12M18 6 6 18",
  menu: "M4 7h16M4 12h16M4 17h16",
  check: "m5 12 5 5 9-10",
  type: "M5 7V4h14v3M12 4v16m-3 0h6",
  chat: "M4 5h16v11H9l-5 4V5Z",
  text: "M4 6h16M4 10h16M4 14h16M4 18h10",
  back: "M19 12H5m6-6-6 6 6 6",
  copy: "M8 8h11v12H8V8Zm-3 8V4h11",
  download: "M12 4v11m-5-5 5 5 5-5M5 20h14",
  print: "M7 9V4h10v5M7 17H4v-8h16v8h-3M7 14h10v6H7v-6Z",
  share: "M12 15V4m-4 4 4-4 4 4M6 11H5v9h14v-9h-1",
  external: "M14 4h6v6m0-6-9 9M18 14v6H4V6h6",
  cart: "M3 4h2l2 11h11l2-8H6.5M9 20h.01M17 20h.01",
  mic: "M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0V6Zm-4 6a7 7 0 0 0 14 0M12 19v3",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6l1-7Z",
};

export default function Icon({ name, size = 18, label, className = "", strokeWidth = 1.8, style }) {
  const d = P[name] || P.leaf;
  return (
    <svg className={"rl-icon " + className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" style={style}
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path d={d} />
    </svg>
  );
}

export const ICON_NAMES = Object.keys(P);
