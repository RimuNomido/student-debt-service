import { useEffect, useState, useCallback } from 'react';
import TeacherLayout from '../components/TeacherLayout.jsx';
import DebtModal from '../components/DebtModal.jsx';
import { IconHome, IconPlus, IconList, IconPencil, IconTrash } from '../components/icons.jsx';
import { api } from '../api.js';
import { formatDate } from '../utils.js';

const POLL_MS = 15000; // данные обновляются с минимальной задержкой
const PAGE_SIZES = [10, 20, 50];

const STATUS_PILL = {
  active: { label: 'На проверке', cls: 'pill-red' },
  review: { label: 'На проверке', cls: 'pill-red' },
  closed: { label: 'Закрыта', cls: 'pill-green' },
};

export default function TeacherDebtsPage() {
  const [debts, setDebts] = useState([]);
  const [modal, setModal] = useState(null); // null | {} (добавить) | { debt } (редактировать)
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const load = useCallback(
    () => api('/debts').then((d) => setDebts(d.debts)).catch((e) => setError(e.message)),
    [],
  );

  useEffect(() => {
    load();
    const timer = setInterval(load, POLL_MS);
    return () => clearInterval(timer);
  }, [load]);

  async function changeStatus(debt, status) {
    try {
      await api(`/debts/${debt.id}/status`, { method: 'PATCH', body: { status } });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove(debt) {
    if (!window.confirm('Удалить задолженность?')) return;
    try {
      await api(`/debts/${debt.id}`, { method: 'DELETE' });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  const pages = Math.max(1, Math.ceil(debts.length / pageSize));
  const current = Math.min(page, pages);
  const rows = debts.slice((current - 1) * pageSize, current * pageSize);

  return (
    <TeacherLayout>
      <h1 className="tch-title">Задолженности</h1>
      <div className="tch-breadcrumb"><IconHome className="tch-bc-icon" /> / Задолженности</div>

      <div className="tch-card tch-add-card">
        <button className="tch-btn-primary" onClick={() => setModal({})}>
          <IconPlus /> Добавить задолженность
        </button>
      </div>

      {error && <div className="tch-error">{error}</div>}

      <div className="tch-card tch-list-card">
        <div className="tch-card-title"><IconList className="tch-card-title-icon" /> Список задолженностей</div>
        <table className="tch-table">
          <thead>
            <tr>
              <th>№</th>
              <th>Группа</th>
              <th>Студент</th>
              <th>Дисциплина</th>
              <th>Тип работы</th>
              <th>Дедлайн</th>
              <th>Статус</th>
              <th>Комментарий</th>
              <th className="tch-th-actions">Действия</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={9} className="tch-empty">Список пуст</td>
              </tr>
            )}
            {rows.map((d, i) => {
              const pill = STATUS_PILL[d.status];
              return (
                <tr key={d.id}>
                  <td>{(current - 1) * pageSize + i + 1}</td>
                  <td>{d.group_name}</td>
                  <td>{d.student_name}</td>
                  <td>{d.discipline}</td>
                  <td>{d.work_type}</td>
                  <td className="tch-bold">{formatDate(d.deadline)}</td>
                  <td>
                    <div className="tch-status-cell">
                      <span className={`pill ${pill.cls}`}><i className="dot" />{pill.label}</span>
                      <select
                        className="tch-status-select"
                        aria-label="Изменить статус"
                        value={d.status}
                        onChange={(e) => changeStatus(d, e.target.value)}
                      >
                        <option value="active">Активна</option>
                        <option value="review">На проверке</option>
                        <option value="closed">Закрыта</option>
                      </select>
                    </div>
                  </td>
                  <td>{d.comment || '-'}</td>
                  <td className="tch-actions">
                    <button className="tch-icon-btn" title="Редактировать" onClick={() => setModal({ debt: d })}>
                      <IconPencil />
                    </button>
                    <button className="tch-icon-btn tch-danger" title="Удалить" onClick={() => remove(d)}>
                      <IconTrash />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="tch-pagination">
          <div className="tch-pages">
            <button onClick={() => setPage(1)} disabled={current === 1}>«</button>
            <button onClick={() => setPage(current - 1)} disabled={current === 1}>‹</button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button key={p} className={p === current ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>
            ))}
            <button onClick={() => setPage(current + 1)} disabled={current === pages}>›</button>
            <button onClick={() => setPage(pages)} disabled={current === pages}>»</button>
          </div>
          <div className="tch-page-size">
            <span>Показывать по:</span>
            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}>
              {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>

      {modal && (
        <DebtModal
          debt={modal.debt}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null);
            load();
          }}
        />
      )}
    </TeacherLayout>
  );
}
