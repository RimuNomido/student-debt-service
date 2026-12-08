import logoFull from '../assets/icons/logo_tyuiu.png';

// SVG-иконки и логотипы в стиле скриншотов (без зависимости от эмодзи)
const base = (size = 20) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' });

export const IconChat = ({ className }) => (
  <svg {...base(18)} className={className}><path d="M4 5h16v11H8l-4 4z" /><path d="M8 9h8M8 12h5" /></svg>
);
export const IconBell = ({ className }) => (
  <svg {...base(18)} className={className}><path d="M6 16V11a6 6 0 0112 0v5l2 2H4z" /><path d="M10 20a2 2 0 004 0" /></svg>
);
export const IconGrid = ({ className }) => (
  <svg {...base(18)} className={className}><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></svg>
);
export const IconHome = ({ className }) => (
  <svg {...base()} className={className}><path d="M3 11l9-8 9 8v10H3z" /><path d="M9.5 21v-6h5v6" /></svg>
);
export const IconBook = ({ className }) => (
  <svg {...base()} className={className}><path d="M3 5.5C5 4.5 9 4.5 12 6c3-1.5 7-1.5 9-.5V19c-2-1-6-1-9 .5-3-1.5-7-1.5-9-.5z" /><path d="M12 6v13.5" /></svg>
);
export const IconNotebook = ({ className }) => (
  <svg {...base()} className={className}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 3v18M12 8h4M12 12h4" /></svg>
);
export const IconCalendar = ({ className }) => (
  <svg {...base()} className={className}><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 10h18M8 2.5v3M16 2.5v3" /></svg>
);
export const IconWarning = ({ className }) => (
  <svg {...base()} className={className}><path d="M12 4l9 16H3z" /><path d="M12 10v4M12 16.8v.4" /></svg>
);

export const IconDoc = ({ className }) => (
  <svg {...base()} className={className}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6" /></svg>
);
export const IconChevron = ({ className }) => (
  <svg {...base(16)} className={className}><path d="M6 9l6 6 6-6" /></svg>
);
export const IconUsers = ({ className }) => (
  <svg {...base()} className={className}><circle cx="9" cy="8" r="3.5" /><path d="M2 20c1-4 4-6 7-6s6 2 7 6" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14c3 0 5 1.5 6 5" /></svg>
);
export const IconCheckList = ({ className }) => (
  <svg {...base()} className={className}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 9l2 2 4-4M9 16h6" /></svg>
);
export const IconChart = ({ className }) => (
  <svg {...base()} className={className}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>
);
export const IconUser = ({ className }) => (
  <svg {...base()} className={className}><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg>
);
export const IconList = ({ className }) => (
  <svg {...base(18)} className={className}><path d="M4 6h2M4 12h2M4 18h2M9 6h11M9 12h11M9 18h11" /></svg>
);
export const IconPencil = ({ className }) => (
  <svg {...base(18)} className={className}><path d="M4 20h4L19 9l-4-4L4 16z" /></svg>
);
export const IconTrash = ({ className }) => (
  <svg {...base(18)} className={className}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>
);
export const IconPlus = ({ className }) => (
  <svg {...base(18)} className={className}><path d="M12 5v14M5 12h14" /></svg>
);
export const IconClock = ({ className }) => (
  <svg {...base(14)} className={className}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);

// Логотип university для светлой шапки студента
export function LogoUniversity() {
  return <img className="logo-uni" src={logoFull} alt="Тюменский индустриальный университет" height="120" />;
}

export function LogoUniversityDark() {
  return (
    <div className="logo-uni-dark">
      <img
        src={logoFull}
        alt="Тюменский индустриальный университет"
        style={{ width: '100%', maxWidth: 176, height: 'auto', display: 'block', filter: 'brightness(0) invert(1)' }}
      />
    </div>
  );
}