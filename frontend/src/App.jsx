import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import StudentDebtsPage from './pages/StudentDebtsPage.jsx';
import TeacherDebtsPage from './pages/TeacherDebtsPage.jsx';

// Домашняя страница по роли: студент и преподаватель видят РАЗНЫЕ страницы
const HOME = { student: '/student/debts', teacher: '/teacher/debts' };

function Protected({ role, children }) {
  const { user, ready } = useAuth();
  if (!ready) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={HOME[user.role]} replace />;
  return children;
}

export default function App() {
  const { user, ready } = useAuth();
  if (!ready) return null;

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to={HOME[user.role]} replace /> : <LoginPage />}
      />
      <Route
        path="/student/debts"
        element={<Protected role="student"><StudentDebtsPage /></Protected>}
      />
      <Route
        path="/teacher/debts"
        element={<Protected role="teacher"><TeacherDebtsPage /></Protected>}
      />
      <Route path="*" element={<Navigate to={user ? HOME[user.role] : '/login'} replace />} />
    </Routes>
  );
}
