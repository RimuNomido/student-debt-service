import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { showDemo } from './DemoNotice.jsx';
import { LogoUniversityDark, IconCheckList, IconUsers, IconDoc, IconChart, IconUser, IconChevron } from './icons.jsx';

// Пункты меню преподавателя — как на скриншоте
const MENU = [
  { label: 'Задолженности', icon: IconCheckList, to: '/teacher/debts' },
  { label: 'Группы', icon: IconUsers, to: '/teacher/groups' },
  { label: 'Дисциплины', icon: IconDoc, to: '/teacher/disciplines' },
  { label: 'Статистика', icon: IconChart, to: '/teacher/statistics' },
  { label: 'Профиль', icon: IconUser, to: '/teacher/profile' },
];

// Маршруты, которые реально реализованы; остальные пункты показывают «Демоверсия»
const implemented = ['/teacher/debts'];

export default function TeacherLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  function onLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="tch-app">
      <aside className="tch-sidebar">
        <LogoUniversityDark />
        <nav className="tch-nav">
          {MENU.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.to;
            return (
              <div
                key={item.to}
                className={`tch-menu-item${active ? ' active' : ''}`}
                onClick={() => (implemented.includes(item.to) ? navigate(item.to) : showDemo())}
              >
                <Icon className="tch-menu-icon" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </nav>
      </aside>

      <div className="tch-main">
        <header className="tch-topbar">
          <span className="tch-topbar-title">Личный кабинет преподавателя</span>
          <div className="tch-user">
            <span className="tch-avatar">
              <svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="8" r="4" fill="#c5d0e6" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" fill="#c5d0e6" /></svg>
            </span>
            <span>{user?.full_name}</span>
            <IconChevron className="tch-caret" />
          </div>
          <button type="button" className="tch-logout" onClick={onLogout}>Выйти</button>
        </header>
        <div className="tch-content">{children}</div>
      </div>
    </div>
  );
}
