# User Service (Express + Prisma + Postgres)

Сервис управления пользователями с регистрацией, авторизацией и RBAC.

## Возможности
- Регистрация и авторизация (JWT access + refresh)
- Получение пользователя по ID (админ или сам пользователь)
- Получение списка пользователей (только админ)
- Блокировка пользователя (админ или сам пользователь)
- Блокировка запрещает логин и доступ к защищённым endpoint

## Технологии
- Node.js + TypeScript
- Express
- Prisma ORM + PostgreSQL
- Zod валидация
- JWT + bcrypt

## Быстрый старт
1. Установите зависимости:
   ```bash
   npm install
   ```
2. Создайте `.env` на основе `.env.example`.
3. Примените миграции и сгенерируйте Prisma Client:
   ```bash
   npx prisma migrate dev --name init
   ```
4. Засидьте admin пользователя:
   ```bash
   npm run seed
   ```
5. Запуск в dev-режиме:
   ```bash
   npm run dev
   ```

## Скрипты
- `npm run dev` — запуск в dev
- `npm run build` — сборка
- `npm run start` — запуск собранного приложения
- `npm run lint` — линтер
- `npm run test` — unit тесты
- `npm run test:e2e` — e2e тесты

## Документация
- `API_DOCUMENTATION.md`
- `ARCHITECTURE.md`
- `SETUP_GUIDE.md`
