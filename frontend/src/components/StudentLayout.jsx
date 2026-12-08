import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { showDemo } from './DemoNotice.jsx';
import logo from '../assets/icons/logo_tyuiu.png';
import iconChat from '../assets/icons/header_chat.png';
import iconBell from '../assets/icons/bell_badge.png';
import iconGrid from '../assets/icons/header_grid.png';
import iconAvatar from '../assets/icons/header_avatar.png';
import iconHome from '../assets/icons/sidebar_home.png';
import iconBook from '../assets/icons/sidebar_book.png';
import iconNotebook from '../assets/icons/sidebar_notebook.png';
import iconCalendar from '../assets/icons/sidebar_calendar.png';
import iconDebts from '../assets/icons/menu_debts.png';
import iconDoc from '../assets/icons/sidebar_doc.png';
import iconChevron from '../assets/icons/sidebar_chevron.png';

// Пункты левого меню — как на скриншоте (иконки вырезаны из него)
const MENU = [
  { label: 'Главная', icon: iconHome, to: null },
  { label: 'Учебный план', icon: iconBook, to: null },
  { label: 'Зачетная книжка', icon: iconNotebook, to: null },
  { label: 'Расписание', icon: iconCalendar, to: null },
  { label: 'Задолженности', icon: iconDebts, to: '/student/debts' },
  { label: 'ИОТ', icon: iconDoc, to: null, chevron: true },
];

export default function StudentLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Выход выполняется только по явной кнопке «Выйти», а не по клику на профиль
  function onLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="stu-app">
      <header className="stu-header">
        <img className="stu-logo" src={logo} alt="university" />
        <div className="stu-header-right">
          <img className="stu-ico" src={iconChat} alt="чат" onClick={showDemo} style={{ cursor: 'pointer' }} />
          <img className="stu-bell" src={iconBell} alt="уведомления" onClick={showDemo} style={{ cursor: 'pointer' }} />
          <img className="stu-ico" src={iconGrid} alt="приложения" onClick={showDemo} style={{ cursor: 'pointer' }} />
          <span className="stu-sep" />
          <span className="stu-user">{user?.full_name}</span>
          <img className="stu-avatar" src={iconAvatar} alt="" />
          <button className="stu-logout" onClick={onLogout}>Выйти</button>
        </div>
      </header>

      <div className="stu-body">
        <aside className="stu-sidebar">
          {MENU.map((item) => {
            const active = item.to && pathname === item.to;
            return (
              <div
                key={item.label}
                className={`stu-menu-item${active ? ' active' : ''}${item.to ? ' link' : ''}`}
                onClick={item.to ? () => navigate(item.to) : showDemo}
              >
                <img
                  className={`stu-menu-icon${item.icon === iconDebts ? ' stu-menu-icon--full' : ''}`}
                  src={item.icon}
                  alt=""
                />
                <span>{item.label}</span>
                {item.chevron && <img className="stu-chevron" src={iconChevron} alt="" />}
              </div>
            );
          })}
        </aside>

        <main className="stu-main">{children}</main>
      </div>
    </div>
  );
}
