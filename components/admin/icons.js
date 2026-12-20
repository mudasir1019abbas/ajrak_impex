// Small inline SVG icons for the admin panel. Inherits currentColor like components/Icons.js.
const paths = {
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  products: <><path d="M3 7l9-4 9 4-9 4-9-4z" /><path d="M3 7v10l9 4 9-4V7M12 11v10" /></>,
  services: <><path d="M4 19V5h16v14z" /><path d="M8 9h8M8 13h5" /><path d="M16 17l2 2 4-4" /></>,
  categories: <><path d="M3 5h7l2 2h9v12H3z" /><path d="M3 11h18" /></>,
  blogs: <><path d="M5 3h11l3 3v15H5z" /><path d="M8 9h8M8 13h8M8 17h5" /></>,
  news: <><rect x="3" y="5" width="18" height="15" rx="2" /><path d="M7 9h6M7 13h6M16 9h1M16 13h1M7 17h10" /></>,
  media: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9.5" r="1.5" /><path d="M4 17l5-5 4 4 3-3 4 4" /></>,
  customers: <><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5" /><path d="M17 5.5a3.5 3.5 0 010 6.5M18 15c2.4.6 4 2.3 4 5" /></>,
  website: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  edit: <><path d="M4 20h4l11-11-4-4L4 16v4z" /><path d="M13 7l4 4" /></>,
  trash: <><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  search: <><circle cx="11" cy="11" r="6" /><path d="M16 16l5 5" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  chevronLeft: <path d="M15 6l-6 6 6 6" />,
  chevronRight: <path d="M9 6l6 6-6 6" />,
  chevronDown: <path d="M6 9l6 6 6-6" />,
  save: <><path d="M4 3h13l3 3v15H4z" /><path d="M8 3v6h8V3M8 21v-7h8v7" /></>,
  undo: <><path d="M9 8L4 12l5 4" /><path d="M4 12h10a6 6 0 016 6" /></>,
  redo: <><path d="M15 8l5 4-5 4" /><path d="M20 12H10a6 6 0 00-6 6" /></>,
  bold: <path d="M7 4h6a4 4 0 010 8H7zM7 12h7a4 4 0 010 8H7z" />,
  italic: <path d="M10 4h8M6 20h8M14 4l-4 16" />,
  underline: <path d="M7 4v7a5 5 0 0010 0V4M5 20h14" />,
  strike: <path d="M5 12h14M8 7a4 4 0 018 0M8 17a4 4 0 018 0" />,
  alignLeft: <path d="M4 6h16M4 10h10M4 14h16M4 18h10" />,
  alignCenter: <path d="M4 6h16M7 10h10M4 14h16M7 18h10" />,
  alignRight: <path d="M4 6h16M10 10h10M4 14h16M10 18h10" />,
  list: <><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" /></>,
  listOrdered: <><path d="M10 6h10M10 12h10M10 18h10M4 5h2v4M4 15h2l-2 3h2" /></>,
  quote: <path d="M8 7c-2.5 0-4 2-4 4.5h3V15H3v-4C3 8 4.5 5.5 8 5v2zm10 0c-2.5 0-4 2-4 4.5h3V15h-4v-4c0-3 1.5-5.5 5-5.5v2z" />,
  link: <><path d="M10 13a4 4 0 006 .5l3-3a4 4 0 00-5.7-5.7L12 6" /><path d="M14 11a4 4 0 00-6-.5l-3 3A4 4 0 0010.7 19L12 18" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9.5" r="1.5" /><path d="M4 17l5-5 4 4 3-3 4 4" /></>,
  table: <><rect x="3" y="4" width="18" height="16" rx="1" /><path d="M3 10h18M3 15h18M9 4v16M15 4v16" /></>,
  chart: <><path d="M4 20V4M4 20h16" /><path d="M8 17v-5M13 17V8M18 17v-8" /></>,
  code: <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />,
  divider: <path d="M3 12h18" />,
  group: <><rect x="3" y="4" width="18" height="6" rx="1" /><path d="M6 7h12M6 14h12M6 18h8" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v4h16v-4" /></>,
  heart: <path d="M12 20s-8-4.6-8-10a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.4-8 10-8 10z" />,
  comment: <path d="M4 4h16v12H9l-5 4V4z" />,
  check: <path d="M5 13l4 4L19 7" />,
  up: <path d="M6 15l6-6 6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
  logout: <><path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
};

export default function AdminIcon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name] || paths.dashboard}
    </svg>
  );
}
