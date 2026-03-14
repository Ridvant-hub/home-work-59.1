'use strict';

const CONTENT_TYPE = 'text/html; charset=utf-8';

/**
 * Санітизація для захисту від XSS (екранування HTML-символів).
 */
function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Базова HTML-сторінка з мінімальною структурою.
 */
function page(title, bodyContent) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${escapeHtml(title)}</title>
</head>
<body>
${bodyContent}
</body>
</html>`;
}

/**
 * Генерація сторінок для GET-маршрутів.
 */
function homePage() {
  return page(
    'Home',
    '<h1>Home</h1>\n<p>Welcome to the Home Page.</p>'
  );
}

function aboutPage() {
  return page(
    'About',
    '<h1>About</h1>\n<p>Learn more about us.</p>'
  );
}

function contactPage() {
  const form = `<h1>Contact</h1>
<p>Get in touch.</p>
<form action="/submit" method="post" enctype="application/x-www-form-urlencoded">
  <p><label>Name: <input type="text" name="name" required></label></p>
  <p><label>Email: <input type="email" name="email" required></label></p>
  <p><button type="submit">Submit</button></p>
</form>`;
  return page('Contact', form);
}

/**
 * Сторінка 404 Not Found.
 */
function notFoundPage() {
  return page(
    'Page Not Found',
    '<h1>Page Not Found</h1>\n<p>Page Not Found</p>'
  );
}

/**
 * Сторінка підтвердження після успішного POST /submit.
 * name та email вже санітизовані.
 */
function submitSuccessPage(name, email) {
  const body = `<h1>Form Submitted</h1>
<p>Name: ${escapeHtml(name)}</p>
<p>Email: ${escapeHtml(email)}</p>`;
  return page('Form Submitted', body);
}

/**
 * Сторінка помилки (400, 413, 500).
 */
function errorPage(title, message) {
  return page(title, `<h1>${escapeHtml(title)}</h1>\n<p>${escapeHtml(message)}</p>`);
}

module.exports = {
  CONTENT_TYPE,
  escapeHtml,
  page,
  homePage,
  aboutPage,
  contactPage,
  notFoundPage,
  submitSuccessPage,
  errorPage,
};
