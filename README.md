# Базовий HTTP сервер (Node.js)

HTTP-сервер на вбудованих модулях Node.js (`http`, `url`, `querystring`). Обробляє GET і POST запити, повертає статично згенеровані HTML сторінки та приймає дані форми.

## Структура проєкту

```
home-work-55/
├── server.js       # Точка входу, створення сервера, обмеження тіла, заголовки
├── lib/
│   ├── html.js     # Генерація HTML сторінок, санітизація (XSS)
│   └── routes.js   # Маршрутизація GET/POST, валідація форми
└── README.md
```

## Запуск

```bash
node server.js
```

Порт за замовчуванням: **3000**. Можна змінити через змінну середовища:

```bash
PORT=8080 node server.js
```

## Маршрути

| Метод | Маршрут   | Опис |
|-------|-----------|------|
| GET   | `/`       | Головна — "Welcome to the Home Page" |
| GET   | `/about`  | Сторінка About |
| GET   | `/contact`| Сторінка Contact + форма (name, email) для POST `/submit` |
| POST  | `/submit` | Приймає `application/x-www-form-urlencoded` (name, email), повертає підтвердження |

Неіснуючі маршрути → **404** з HTML "Page Not Found".

## Заголовки відповіді

- `Content-Type: text/html; charset=utf-8`
- `Content-Length` — розмір тіла в байтах
- `X-Content-Type-Options: nosniff`

## Помилки

- **400 Bad Request** — порожні або некоректні поля форми (name/email)
- **404 Not Found** — невідомий маршрут
- **413 Payload Too Large** — тіло POST > 1 МБ
- **500 Internal Server Error** — непередбачена помилка (HTML "Server Error")

## Тестування (Curl або Postman)

**GET:**

```bash
curl -i http://localhost:3000/
curl -i http://localhost:3000/about
curl -i http://localhost:3000/contact
curl -i http://localhost:3000/unknown
```

**POST /submit (успіх):**

```bash
curl -i -X POST http://localhost:3000/submit \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "name=John&email=john@example.com"
```

**POST /submit (400 — порожні дані):**

```bash
curl -i -X POST http://localhost:3000/submit \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "name=&email="
```

Форму також можна надсилати з браузера з сторінки **http://localhost:3000/contact**.
