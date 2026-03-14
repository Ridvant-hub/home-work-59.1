const { writeFileAsync, readFileAsync, deleteFileAsync } = require('./main.js');

(async () => {
  await writeFileAsync('example.txt', 'Привіт, це тестовий файл!');
  await readFileAsync('example.txt');
  await deleteFileAsync('example.txt');
})();
