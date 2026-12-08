-- Схема базы данных учебной системы задолженностей

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name     VARCHAR(255) NOT NULL,
  role          VARCHAR(20)  NOT NULL CHECK (role IN ('teacher', 'student')),
  created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS groups (
  id    SERIAL PRIMARY KEY,
  name  VARCHAR(50) UNIQUE NOT NULL
);

-- Студент принадлежит одной группе (связь user -> group)
CREATE TABLE IF NOT EXISTS students (
  user_id   INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  group_id  INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS disciplines (
  id    SERIAL PRIMARY KEY,
  name  VARCHAR(255) UNIQUE NOT NULL
);

-- Учебный план: какие дисциплины изучает группа и кто их ведёт
CREATE TABLE IF NOT EXISTS group_disciplines (
  group_id       INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  discipline_id  INTEGER NOT NULL REFERENCES disciplines(id) ON DELETE CASCADE,
  teacher_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (group_id, discipline_id)
);

CREATE TABLE IF NOT EXISTS debts (
  id              SERIAL PRIMARY KEY,
  student_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  discipline_id   INTEGER NOT NULL REFERENCES disciplines(id) ON DELETE CASCADE,
  teacher_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  debt_type       VARCHAR(100) NOT NULL,
  work_type       VARCHAR(100) NOT NULL,
  comment         VARCHAR(500) NOT NULL DEFAULT '',
  deadline        DATE NOT NULL,
  status          VARCHAR(20) NOT NULL DEFAULT 'active'
                  CHECK (status IN ('active', 'review', 'closed')),
  created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_debts_student ON debts(student_id);
CREATE INDEX IF NOT EXISTS idx_debts_teacher ON debts(teacher_id);
