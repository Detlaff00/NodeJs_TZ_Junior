# Setup Guide

## Требования
- Node.js 18+
- PostgreSQL 14+

## Настройка
1. Скопируйте `.env.example` в `.env` и заполните значения.
2. Создайте базу данных `user_service` в Postgres.

## Миграции и Prisma Client
```bash
npx prisma migrate dev --name init
```

## Seed admin
```bash
npm run seed
```

## Запуск
```bash
npm run dev
```

## Полезные команды Prisma
```bash
npx prisma studio
npx prisma migrate dev
npx prisma generate
```
