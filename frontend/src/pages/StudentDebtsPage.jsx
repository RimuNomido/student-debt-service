import { useEffect, useState } from 'react';
import StudentLayout from '../components/StudentLayout.jsx';
import { IconClock } from '../components/icons.jsx';
import { api } from '../api.js';
import { formatDate, daysLeft, isUrgent, pluralDays } from '../utils.js';

const POLL_MS = 15000; // данные обновляются с минимальной задержкой

const STATUS_PILL = {
  active: { label: 'Активна', cls: 'pill-red' },
  review: { label: 'На проверке', cls: 'pill-yellow' },
  closed: { label: 'Закрыта', cls: 'pill-green' },
};

export default function StudentDebtsPage() {
  const [debts, setDebts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [openComment, setOpenComment] = useState(null); // текст комментария в окне

  useEffect(() => {
    let cancelled = false;
    const load = () =>
      api('/debts')
        .then((d) => !cancelled && setDebts(d.debts))
        .catch((e) => !cancelled && setError(e.message));
    load();
    const timer = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const visible = filter === 'all' ? debts : debts.filter((d) => d.status === filter);

  return (
    <StudentLayout>
      <div className="stu-card">
        <h1 className="stu-title">Задолженности</h1>
        <div className="stu-title-line" />

        <div className="stu-filter">
          <label className="stu-filter-label">Статус</label>
          <div className="stu-select">
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">Все</option>
              <option value="active">Активна</option>
              <option value="review">На проверке</option>
              <option value="closed">Закрыта</option>
            </select>
          </div>
        </div>

        {error && <div className="stu-error">{error}</div>}

        <table className="stu-table">
          <thead>
            <tr>
              <th>Дисциплина</th>
              <th>Преподаватель</th>
              <th>Тип задолженности</th>
              <th>Дедлайн</th>
              <th>Статус</th>
              <th>Комментарий</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="stu-empty">Задолженностей нет</td>
              </tr>
            )}
            {visible.map((d) => {
              const urgent = d.status !== 'closed' && isUrgent(d.deadline);
              const left = daysLeft(d.deadline);
              const pill = STATUS_PILL[d.status];
              return (
                <tr key={d.id} className={urgent ? 'row-urgent' : ''}>
                  <td>{d.discipline}</td>
                  <td>{d.teacher_name}</td>
                  <td><span className="chip">{d.debt_type}</span></td>
                  <td>
                    <div className={urgent ? 'date-urgent' : ''}>{formatDate(d.deadline)}</div>
                    {urgent && (
                      <div className="date-urgent deadline-hint">
                        <IconClock /> {left < 0 ? 'просрочено' : `${left} ${pluralDays(left)}`}
                      </div>
                    )}
                  </td>
                  <td><span className={`pill ${pill.cls}`}><i className="dot" />{pill.label}</span></td>
                  <td>
                    {d.comment ? (
                      <button type="button" className="stu-comment-btn" onClick={() => setOpenComment(d.comment)}>Открыть комментарий</button>
                    ) : <span className="stu-no-comment">—</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {openComment !== null && (
        <div className="stu-modal-overlay" onClick={() => setOpenComment(null)}>
          <div className="stu-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="stu-modal-head">
              <h2>Комментарий</h2>
              <button type="button" className="stu-modal-close" onClick={() => setOpenComment(null)}>✕</button>
            </div>
            <p className="stu-modal-text">{openComment}</p>
          </div>
        </div>
      )}
    </StudentLayout>
  );
}
