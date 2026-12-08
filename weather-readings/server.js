const { execFile } = require('node:child_process');
const { join } = require('node:path');
const express = require('express');
const mongoose = require('mongoose');
const add = require('./modules/add');
const update = require('./modules/update');
const remove = require('./modules/remove');
const { list, find, minimum } = require('./modules/read');

const app = express();
const port = Number(process.env.PORT || 3007);
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27027/vyap_lab7';
const url = `http://localhost:${port}/`;

app.use(express.json());
for (const directory of ['css', 'html', 'js', 'resource']) {
  app.use(`/${directory}`, express.static(join(__dirname, directory)));
}
app.get('/', (request, response) => response.sendFile(join(__dirname, 'html/index.html')));

function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function readingData(body = {}) {
  const { region, temperature, precipitation, date } = body;
  if (typeof region !== 'string' || !region.trim() ||
      !Number.isFinite(temperature) || !Number.isFinite(precipitation) ||
      precipitation < 0 || !isDate(date)) {
    const error = new Error('Проверьте регион, температуру, осадки и дату.');
    error.status = 400;
    throw error;
  }
  return { region, temperature, precipitation, date };
}

function sendReading(response, reading) {
  if (!reading) {
    return response.status(404).json({ error: 'Запись не найдена.' });
  }
  return response.json(reading);
}

app.get('/api/readings', async (request, response) => response.json(await list()));

app.get('/api/readings/minimum', async (request, response) => {
  const { date } = request.query;
  if (date !== undefined && !isDate(date)) {
    return response.status(400).json({ error: 'Укажите корректную дату.' });
  }
  return response.json(await minimum(date));
});

app.get('/api/readings/:id', async (request, response) => {
  return sendReading(response, await find(request.params.id));
});

app.post('/api/readings', async (request, response) => {
  return response.status(201).json(await add(readingData(request.body)));
});

app.put('/api/readings/:id', async (request, response) => {
  return sendReading(response, await update(request.params.id, readingData(request.body)));
});

app.delete('/api/readings/:id', async (request, response) => {
  return sendReading(response, await remove(request.params.id));
});

app.use((error, request, response, next) => {
  if (error.status === 400 || error instanceof mongoose.Error.ValidationError) {
    return response.status(400).json({ error: 'Проверьте значения полей.' });
  }
  if (error instanceof mongoose.Error.CastError) {
    return response.status(400).json({ error: 'Некорректный ID записи.' });
  }

  console.error(error);
  return response.status(500).json({ error: 'Не удалось выполнить запрос.' });
});

mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 })
  .then(() => {
    app.listen(port, '127.0.0.1', () => {
      console.log(url);
      if (process.argv.includes('--open')) {
        execFile('open', [url]);
      }
    });
  })
  .catch((error) => {
    console.error('Не удалось подключиться к MongoDB:', error.message);
    process.exitCode = 1;
  });
