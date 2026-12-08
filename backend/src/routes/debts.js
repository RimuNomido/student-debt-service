import { Router } from 'express';
import pool from '../db.js';
import { requireAuth, requireRole } from '../auth.js';

const router = Router();
router.use(requireAuth);

const STATUSES = ['active', 'review', 'closed'];
const DEBT_SELECT = `
  SELECT d.id, d.debt_type, d.work_type, d.comment, d.status,
         to_char(d.deadline, 'YYYY-MM-DD') AS deadline,
         d.student_id, d.teacher_id, d.discipline_id,
         disc.name AS discipline,
         t.full_name AS teacher_name,
         s.full_name AS student_name,
         g.name AS group_name
  FROM debts d
  JOIN disciplines disc ON disc.id = d.discipline_id
  JOIN users t ON t.id = d.teacher_id
  JOIN users s ON s.id = d.student_id
  LEFT JOIN students st ON st.user_id = d.student_id
  LEFT JOIN groups g ON g.id = st.group_id
`;

// GET /api/debts — студент видит только свои долги, преподаватель — выставленные им
router.get('/', async (req, res) => {
  const { id, role } = req.user;
  const condition = role === 'student' ? 'd.student_id = $1' : 'd.teacher_id = $1';
  const { rows } = await pool.query(
    `${DEBT_SELECT} WHERE ${condition} ORDER BY d.deadline ASC, d.id ASC`,
    [id],
  );
  res.json({ debts: rows });
});

// GET /api/debts/:id
router.get('/:id', async (req, res) => {
  const { rows } = await pool.query(`${DEBT_SELECT} WHERE d.id = $1`, [req.params.id]);
  const debt = rows[0];
  if (!debt) return res.status(404).json({ error: 'Задолженность не найдена' });
  if (!canView(req.user, debt)) return res.status(403).json({ error: 'Нет доступа' });
  return res.json({ debt });
});

// POST /api/debts — преподаватель выставляет долг студенту
router.post('/', requireRole('teacher'), async (req, res) => {
  const { student_id, discipline_id, debt_type, work_type, comment = '', deadline } = req.body || {};
  const error = validateDebtInput({ student_id, discipline_id, debt_type, work_type, comment, deadline });
  if (error) return res.status(400).json({ error });

  // Валидация: студент должен изучать дисциплину у этого преподавателя
  const enrolled = await isEnrolled(student_id, discipline_id, req.user.id);
  if (!enrolled) {
    return res.status(422).json({
      error: 'Студент не изучает эту дисциплину у вас — выставить задолженность нельзя',
    });
  }

  const { rows } = await pool.query(
    `INSERT INTO debts (student_id, discipline_id, teacher_id, debt_type, work_type, comment, deadline)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [student_id, discipline_id, req.user.id, debt_type, work_type, comment, deadline],
  );
  return getDebtResponse(res, rows[0].id, 201);
});

// PUT /api/debts/:id — редактирование данных (только автор-преподаватель)
router.put('/:id', requireRole('teacher'), async (req, res) => {
  const existing = await findOwned(req.params.id, req.user.id);
  if (!existing) return res.status(404).json({ error: 'Задолженность не найдена' });

  const { student_id, discipline_id, debt_type, work_type, comment = '', deadline } = req.body || {};
  const error = validateDebtInput({ student_id, discipline_id, debt_type, work_type, comment, deadline });
  if (error) return res.status(400).json({ error });

  const enrolled = await isEnrolled(student_id, discipline_id, req.user.id);
  if (!enrolled) {
    return res.status(422).json({
      error: 'Студент не изучает эту дисциплину у вас — выставить задолженность нельзя',
    });
  }

  await pool.query(
    `UPDATE debts SET student_id=$1, discipline_id=$2, debt_type=$3, work_type=$4,
       comment=$5, deadline=$6, updated_at=NOW() WHERE id=$7`,
    [student_id, discipline_id, debt_type, work_type, comment, deadline, req.params.id],
  );
  return getDebtResponse(res, req.params.id);
});

// PATCH /api/debts/:id/status — смена статуса (принять работу -> closed)
router.patch('/:id/status', requireRole('teacher'), async (req, res) => {
  const { status } = req.body || {};
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Недопустимый статус' });
  }
  const existing = await findOwned(req.params.id, req.user.id);
  if (!existing) return res.status(404).json({ error: 'Задолженность не найдена' });

  await pool.query('UPDATE debts SET status=$1, updated_at=NOW() WHERE id=$2', [status, req.params.id]);
  return getDebtResponse(res, req.params.id);
});

// DELETE /api/debts/:id
router.delete('/:id', requireRole('teacher'), async (req, res) => {
  const existing = await findOwned(req.params.id, req.user.id);
  if (!existing) return res.status(404).json({ error: 'Задолженность не найдена' });
  await pool.query('DELETE FROM debts WHERE id=$1', [req.params.id]);
  return res.status(204).end();
});

// ---- helpers ----

function canView(user, debt) {
  return user.role === 'student'
    ? debt.student_id === user.id
    : debt.teacher_id === user.id;
}

async function findOwned(id, teacherId) {
  const { rows } = await pool.query('SELECT id FROM debts WHERE id=$1 AND teacher_id=$2', [id, teacherId]);
  return rows[0];
}

async function isEnrolled(studentId, disciplineId, teacherId) {
  const { rows } = await pool.query(
    `SELECT 1 FROM students st
       JOIN group_disciplines gd ON gd.group_id = st.group_id
      WHERE st.user_id = $1 AND gd.discipline_id = $2 AND gd.teacher_id = $3`,
    [studentId, disciplineId, teacherId],
  );
  return rows.length > 0;
}

function validateDebtInput({ student_id, discipline_id, debt_type, work_type, comment, deadline }) {
  if (!student_id || !discipline_id) return 'Выберите студента и дисциплину';
  if (!debt_type || !work_type) return 'Укажите тип задолженности и тип работы';
  if (String(comment).length > 500) return 'Комментарий не длиннее 500 символов';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(deadline || ''))) return 'Укажите дедлайн в формате ГГГГ-ММ-ДД';
  return null;
}

async function getDebtResponse(res, id, status = 200) {
  const { rows } = await pool.query(`${DEBT_SELECT} WHERE d.id = $1`, [id]);
  return res.status(status).json({ debt: rows[0] });
}

export default router;
