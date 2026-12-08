// Демо-данные: преподаватель, группа, студенты, дисциплины и один долг.
// Запуск: node src/seed.js (после применения схемы)
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pool from './db.js';
import crypto from 'node:crypto';

// Функция для генерации случайного 8-символьного пароля
function generateRandomPassword() {
    return crypto.randomBytes(4).toString('hex');
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function seed() {
    await pool.query(fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8'));

    // --- 1. Преподаватель ---
    const teacherPass = generateRandomPassword();
    const teacherHash = await bcrypt.hash(teacherPass, 10);
    const teacher = await upsertUser('ivanov@tyuiu.ru', teacherHash, 'Иванов Иван Иванович', 'teacher');
    
    console.log(`👨‍🏫 Преподаватель: ivanov@tyuiu.ru | Пароль: ${teacherPass}`);

    // --- 2. Студенты ---
    const students = [
        ['smirnov@tyuiu.ru', 'Смирнов Алексей Дмитриевич'],
        ['kuznecova@tyuiu.ru', 'Кузнецова Мария Романовна'],
        ['popov@tyuiu.ru', 'Попов Дмитрий Евгеньевич'],
        ['fedorova@tyuiu.ru', 'Федорова Анна Алексеевна'],
        ['vasilev@tyuiu.ru', 'Васильев Павел Сергеевич'],
    ];

    const { rows: [group] } = await pool.query(
        `INSERT INTO groups (name) VALUES ('МЛп-24-3')
         ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
    );

    for (const [email, name] of students) {
        const studentPass = generateRandomPassword();
        const studentHash = await bcrypt.hash(studentPass, 10);
        
        const user = await upsertUser(email, studentHash, name, 'student');
        
        console.log(`🎓 Студент: ${email} | Пароль: ${studentPass}`);
        
        await pool.query(
            `INSERT INTO students (user_id, group_id) VALUES ($1, $2)
             ON CONFLICT (user_id) DO UPDATE SET group_id = EXCLUDED.group_id`,
            [user.id, group.id],
        );
    }

    // --- 3. Дисциплины ---
    const disciplines = [
    'Системы информационной безопасности',
    'Сетевые технологии',
    'Основы ИБ',
    'Криптография',
    'Защита информации',
    'Компьютерные сети',
    ];
    
    for (const name of disciplines) {
        const { rows: [disc] } = await pool.query(
            `INSERT INTO disciplines (name) VALUES ($1)
             ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
            [name],
        );
        await pool.query(
            `INSERT INTO group_disciplines (group_id, discipline_id, teacher_id) VALUES ($1, $2, $3)
             ON CONFLICT DO NOTHING`,
            [group.id, disc.id, teacher.id],
        );
    }

    console.log('\n✅ Демо-данные успешно загружены! Сохраните пароли выше.');
    await pool.end();
}

async function upsertUser(email, hash, fullName, role) {
    const { rows } = await pool.query(
        `INSERT INTO users (email, password_hash, full_name, role) VALUES ($1, $2, $3, $4)
         ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name
         RETURNING id, full_name, role`,
        [email, hash, fullName, role],
    );
    return rows[0];
}

seed().catch(async (err) => {
    console.error(err);
    await pool.end();
    process.exit(1);
});
