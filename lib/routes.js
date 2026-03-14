'use strict';

const querystring = require('querystring');
const html = require('./html.js');

const MAX_BODY_SIZE = 1 * 1024 * 1024; // 1 MB

/**
 * Обробка GET-запитів: повертає { statusCode, body } або null якщо маршрут не знайдено.
 */
function handleGet(pathname) {
  switch (pathname) {
    case '/':
    case '':
      return { statusCode: 200, body: html.homePage() };
    case '/about':
      return { statusCode: 200, body: html.aboutPage() };
    case '/contact':
      return { statusCode: 200, body: html.contactPage() };
    default:
      return null;
  }
}

/**
 * Валідація даних форми: name та email не порожні.
 */
function validateFormData(parsed) {
  const name = typeof parsed.name === 'string' ? parsed.name.trim() : '';
  const email = typeof parsed.email === 'string' ? parsed.email.trim() : '';
  if (!name || !email) return { valid: false };
  return { valid: true, name, email };
}

/**
 * Обробка POST /submit: парсинг application/x-www-form-urlencoded, валідація, відповідь.
 */
function handlePostSubmit(body) {
  let parsed;
  try {
    parsed = querystring.parse(body);
  } catch {
    return { statusCode: 400, body: html.errorPage('Bad Request', 'Invalid form data') };
  }

  const result = validateFormData(parsed);
  if (!result.valid) {
    return { statusCode: 400, body: html.errorPage('Bad Request', 'Invalid form data') };
  }

  const responseBody = html.submitSuccessPage(result.name, result.email);
  return { statusCode: 200, body: responseBody };
}

/**
 * Обробка запиту: визначає метод і pathname, повертає { statusCode, body }.
 * Для POST тіло передається окремо (зчитане з потоку з обмеженням розміру).
 */
function handleRequest(method, pathname, body) {
  if (method === 'GET') {
    const result = handleGet(pathname);
    if (result) return result;
    return { statusCode: 404, body: html.notFoundPage() };
  }

  if (method === 'POST') {
    if (pathname === '/submit') {
      return handlePostSubmit(body);
    }
    return { statusCode: 404, body: html.notFoundPage() };
  }

  return { statusCode: 404, body: html.notFoundPage() };
}

module.exports = {
  MAX_BODY_SIZE,
  handleRequest,
};
