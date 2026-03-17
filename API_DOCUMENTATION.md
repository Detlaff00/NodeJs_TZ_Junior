# API Documentation

Базовый URL: `http://localhost:3000`

## Auth

### POST `/auth/register`
Регистрация пользователя.

**Body:**
```json
{
  "firstName": "Ivan",
  "lastName": "Ivanov",
  "middleName": "Ivanovich",
  "birthDate": "1995-05-20",
  "email": "ivan@example.com",
  "password": "StrongPass123"
}
```

**Response 201:**
```json
{
  "user": {
    "id": "uuid",
    "firstName": "Ivan",
    "lastName": "Ivanov",
    "middleName": "Ivanovich",
    "birthDate": "1995-05-20T00:00:00.000Z",
    "email": "ivan@example.com",
    "role": "USER",
    "status": "ACTIVE",
    "createdAt": "...",
    "updatedAt": "..."
  },
  "accessToken": "...",
  "refreshToken": "..."
}
```

### POST `/auth/login`
Авторизация пользователя.

**Body:**
```json
{
  "email": "ivan@example.com",
  "password": "StrongPass123"
}
```

**Response 200:** такой же как у `/auth/register`.

### POST `/auth/refresh`
Обновление токенов.

**Body:**
```json
{
  "refreshToken": "..."
}
```

**Response 200:** такой же как у `/auth/register`.

### POST `/auth/logout`
Выход пользователя (revocation refresh токена).

**Body:**
```json
{
  "refreshToken": "..."
}
```

**Response 204:** No Content

## Users (Bearer Access Token)

### GET `/users/:id`
Доступ: админ или сам пользователь.

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Response 200:**
```json
{
  "id": "uuid",
  "firstName": "Ivan",
  "lastName": "Ivanov",
  "middleName": "Ivanovich",
  "birthDate": "1995-05-20T00:00:00.000Z",
  "email": "ivan@example.com",
  "role": "USER",
  "status": "ACTIVE",
  "createdAt": "...",
  "updatedAt": "..."
}
```

### GET `/users`
Доступ: только админ.

**Query:** `?page=1&limit=20`

**Response 200:**
```json
{
  "data": [
    {
      "id": "uuid",
      "firstName": "Ivan",
      "lastName": "Ivanov",
      "middleName": "Ivanovich",
      "birthDate": "1995-05-20T00:00:00.000Z",
      "email": "ivan@example.com",
      "role": "USER",
      "status": "ACTIVE",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ],
  "page": 1,
  "limit": 20,
  "total": 1
}
```

### PATCH `/users/:id/block`
Блокировка пользователя. Доступ: админ или сам пользователь.

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Response 200:**
```json
{
  "id": "uuid",
  "firstName": "Ivan",
  "lastName": "Ivanov",
  "middleName": "Ivanovich",
  "birthDate": "1995-05-20T00:00:00.000Z",
  "email": "ivan@example.com",
  "role": "USER",
  "status": "BLOCKED",
  "createdAt": "...",
  "updatedAt": "..."
}
```

### PATCH `/users/:id/unblock`
Разблокировка пользователя. Доступ: только админ.

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Response 200:**
```json
{
  "id": "uuid",
  "firstName": "Ivan",
  "lastName": "Ivanov",
  "middleName": "Ivanovich",
  "birthDate": "1995-05-20T00:00:00.000Z",
  "email": "ivan@example.com",
  "role": "USER",
  "status": "ACTIVE",
  "createdAt": "...",
  "updatedAt": "..."
}
```
