# Система задолженностей студентов (tyuiu)

Две отдельные веб-страницы:
- **Страница студента** (`/student/debts`) — светлый интерфейс по скриншоту студента: видит свои задолженности, фильтр по статусу, подсветка близких дедлайнов.
- **Страница преподавателя** (`/teacher/debts`) — тёмный сайдбар по скриншоту преподавателя: выставляет, редактирует, удаляет задолженности и меняет статусы.
Задолженность, выставленная преподавателем конкретному студенту, появляется именно у него.

**Стек:** Node.js + Express, React + Vite, PostgreSQL, JWT-авторизация, Docker Compose.

## Быстрый запуск (Docker, VPS)

```bash
cp .env.example .env        # задайте POSTGRES_PASSWORD и JWT_SECRET
docker compose up -d --build
docker compose exec backend node src/seed.js   # демо-данные (один раз)
```

Откройте `http://<IP-сервера>` (порт задаётся `WEB_PORT`).

Демо-учётные записи (все совпадения с реальными людьми случайны):

| Роль         | Email                  |
|--------------|------------------------|
| Преподаватель| ivanov@tyuiu.ru          |
| Студент      | smirnov@tyuiu.ru, kuznecova@tyuiu.ru, popov@tyuiu.ru, fedorova@tyuiu.ru, vasilev@tyuiu.ru |

## Разработка без Docker

```bash
# БД: PostgreSQL на localhost:5432, база debts
cd backend && npm install && JWT_SECRET=dev npm run dev
node src/seed.js
cd ../frontend && npm install && npm run dev   # http://localhost:5173
```

## Ключевая логика

- **Связь преподаватель → студент:** долг привязан к `student_id`. Студент получает
  `GET /api/debts` и видит только записи, где он указан студентом.
- **Валидация:** `POST/PUT /api/debts` возвращает `422`, если студент не изучает
  выбранную дисциплину у данного преподавателя (проверка по `group_disciplines`).
- **Авторизация:** `POST /api/auth/login` выдаёт JWT; все `/api/*` (кроме логина и
  `/api/health`) требуют заголовок `Authorization: Bearer <token>`. Роли `teacher` и
  `student` ограничивают операции (создание/изменение/удаление — только у преподавателя,
  и только у своих записей).
- **Обновление данных:** фронтенд перезапрашивает список каждые 15 секунд.

## API (кратко)

| Метод | Путь | Кто | Описание |
|-------|------|-----|----------|
| POST | /api/auth/login | все | Вход, возвращает token |
| GET | /api/auth/me | авторизованные | Текущий пользователь |
| GET | /api/debts | авторизованные | Долги (студент — свои, преподаватель — выставленные им) |
| POST | /api/debts | teacher | Выставить задолженность |
| PUT | /api/debts/:id | teacher | Редактировать |
| PATCH | /api/debts/:id/status | teacher | Сменить статус |
| DELETE | /api/debts/:id | teacher | Удалить |
| GET | /api/reference/groups | teacher | Группы преподавателя |
| GET | /api/reference/groups/:id/students | teacher | Студенты группы |
| GET | /api/reference/groups/:id/disciplines | teacher | Дисциплины группы у преподавателя |

## Безопасность для VPS

- Обязательно задайте `JWT_SECRET` и `POSTGRES_PASSWORD` в `.env` (без значений по умолчанию).
- Для HTTPS поставьте перед `frontend` внешний reverse-proxy (Caddy/Traefik) с сертификатом.
