import { Router } from 'express';
import pool from '../db.js';
import { requireAuth, requireRole } from '../auth.js';

const router = Router();
router.use(requireAuth, requireRole('teacher'));

// GET /api/reference/groups — группы, которые ведёт преподаватель
router.get('/groups', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT DISTINCT g.id, g.name FROM groups g
       JOIN group_disciplines gd ON gd.group_id = g.id
      WHERE gd.teacher_id = $1 ORDER BY g.name`,
    [req.user.id],
  );
  res.json({ groups: rows });
});

// GET /api/reference/groups/:groupId/students
router.get('/groups/:groupId/students', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT u.id, u.full_name FROM students st
       JOIN users u ON u.id = st.user_id
      WHERE st.group_id = $1 ORDER BY u.full_name`,
    [req.params.groupId],
  );
  res.json({ students: rows });
});

// GET /api/reference/groups/:groupId/disciplines — дисциплины группы у этого преподавателя
router.get('/groups/:groupId/disciplines', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT d.id, d.name FROM group_disciplines gd
       JOIN disciplines d ON d.id = gd.discipline_id
      WHERE gd.group_id = $1 AND gd.teacher_id = $2 ORDER BY d.name`,
    [req.params.groupId, req.user.id],
  );
  res.json({ disciplines: rows });
});

export default router;
