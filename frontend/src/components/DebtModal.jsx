import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { DEBT_TYPES, WORK_TYPES } from '../utils.js';

// Форма добавления / редактирования задолженности (как на скриншоте)
export default function DebtModal({ debt, onClose, onSaved }) {
  const isEdit = Boolean(debt);
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [disciplines, setDisciplines] = useState([]);
  const [form, setForm] = useState({
    group_id: '',
    student_id: debt?.student_id ?? '',
    discipline_id: debt?.discipline_id ?? '',
    debt_type: debt?.debt_type ?? DEBT_TYPES[0],
    work_type: debt?.work_type ?? WORK_TYPES[0],
    comment: debt?.comment ?? '',
    deadline: debt?.deadline ?? '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Загружаем группы преподавателя
  useEffect(() => {
    api('/reference/groups').then((d) => {
      setGroups(d.groups);
      if (!isEdit && d.groups[0]) setForm((f) => ({ ...f, group_id: String(d.groups[0].id) }));
    }).catch((e) => setError(e.message));
  }, [isEdit]);

  // При смене группы — студенты и дисциплины этой группы
  useEffect(() => {
    if (!form.group_id) return;
    api(`/reference/groups/${form.group_id}/students`).then((d) => setStudents(d.students));
    api(`/reference/groups/${form.group_id}/disciplines`).then((d) => {
      setDisciplines(d.disciplines);
      // Сохраняем выбранную дисциплину, если она есть в группе; иначе берём первую
      setForm((f) => {
        const keep = d.disciplines.some((x) => String(x.id) === String(f.discipline_id));
        return { ...f, discipline_id: keep ? f.discipline_id : String(d.disciplines[0]?.id ?? '') };
      });
    });
  }, [form.group_id]);

  // При редактировании — находим группу студента по имени группы из долга
  useEffect(() => {
    if (!isEdit || groups.length === 0) return;
    const group = groups.find((g) => g.name === debt.group_name);
    if (group) setForm((f) => ({ ...f, group_id: String(group.id) }));
  }, [isEdit, debt, groups]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const body = {
        student_id: Number(form.student_id),
        discipline_id: Number(form.discipline_id),
        debt_type: form.debt_type,
        work_type: form.work_type,
        comment: form.comment,
        deadline: form.deadline,
      };
      if (isEdit) {
        await api(`/debts/${debt.id}`, { method: 'PUT', body });
      } else {
        await api('/debts', { method: 'POST', body });
      }
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={onSubmit}>
        <div className="modal-head">
          <h2>{isEdit ? 'Редактировать задолженность' : 'Добавить задолженность'}</h2>
          <button type="button" className="icon-btn" onClick={onClose}>✕</button>
        </div>

        <div className="grid-2">
          <label className="field">
            <span>Группа <b className="req">*</b></span>
            <select value={form.group_id} onChange={set('group_id')} required>
              {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Студент <b className="req">*</b></span>
            <select value={form.student_id} onChange={set('student_id')} required>
              <option value="">— выберите —</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Дисциплина <b className="req">*</b></span>
            <select value={form.discipline_id} onChange={set('discipline_id')} required>
              <option value="">— выберите —</option>
              {disciplines.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Тип работы <b className="req">*</b></span>
            <select value={form.work_type} onChange={set('work_type')} required>
              {WORK_TYPES.map((w) => <option key={w}>{w}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Тип задолженности <b className="req">*</b></span>
            <select value={form.debt_type} onChange={set('debt_type')} required>
              {DEBT_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Дедлайн <b className="req">*</b></span>
            <input type="date" value={form.deadline} onChange={set('deadline')} required />
          </label>
        </div>

        <label className="field">
          <span>Комментарий</span>
          <textarea maxLength={500} rows={3} value={form.comment} onChange={set('comment')} style={{ resize: 'none' }} />
          <small className="counter">{form.comment.length} / 500</small>
        </label>

        {error && <div className="error">{error}</div>}

        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Отмена</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Сохранение…' : 'Сохранить'}</button>
        </div>
      </form>
    </div>
  );
}
