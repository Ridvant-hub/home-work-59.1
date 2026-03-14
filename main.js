console.log('#54. JavaScript homework example file');

const fs = require('fs').promises;

/*
 *
 * #1
 *
 * Технічне завдання для розробки функції "writeFileAsync"
 * ...
 */

async function writeFileAsync(filename, content) {
  try {
    await fs.writeFile(filename, content, 'utf8');
    console.log('Файл успішно записано');
  } catch (error) {
    console.error('Помилка при записі файлу:', error);
    throw error;
  }
}

// ! Приклад використання:
// writeFileAsync('example.txt', 'Привіт, це тестовий файл!')

/*
 *
 * #2
 *
 * Технічне завдання для розробки функції "readFileAsync"
 * ...
 */

async function readFileAsync(filename) {
  try {
    const content = await fs.readFile(filename, 'utf8');
    console.log('Файл успішно прочитано:', content);
    return content;
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.error('Файл не існує:', filename);
    } else {
      console.error('Помилка при читанні файлу:', error);
    }
    throw error;
  }
}

// ! Приклад використання:
// readFileAsync('example.txt')
//   .then((content) => {
//     console.log('Прочитаний вміст:', content)
//   })
//   .catch((error) => {
//     console.error('Помилка:', error)
//   })

/*
 *
 * #3
 *
 * Технічне завдання для розробки функції "deleteFileAsync"
 * ...
 */

async function deleteFileAsync(filename) {
  try {
    await fs.unlink(filename);
    console.log('Файл успішно видалено');
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.error('Файл не існує:', filename);
    } else {
      console.error('Помилка при видаленні файлу:', error);
    }
    throw error;
  }
}

// ! Приклад використання:
// writeFileAsync('example.txt', 'Привіт, це тестовий файл!').then(() => {
//   deleteFileAsync('example.txt')
// })

module.exports = { writeFileAsync, readFileAsync, deleteFileAsync };
