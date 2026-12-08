const form = document.querySelector('#reading-form');
const minimumForm = document.querySelector('#minimum-form');
const minimumResult = document.querySelector('#minimum-result');
const status = document.querySelector('#status');
const title = document.querySelector('#form-title');
const save = document.querySelector('#save');
const reset = document.querySelector('#reset-form');
const rows = document.querySelector('#readings');
let selectedId = '';

async function request(path = '', method = 'GET', data) {
  const options = {
    method,
    headers: data ? { 'Content-Type': 'application/json' } : undefined,
    body: data ? JSON.stringify(data) : undefined
  };
  let response;
  try {
    response = await fetch(`/api/readings${path}`, options);
  } catch {
    throw new Error('Нет связи с сервером ЛР 7. Запустите «Запуск.command», оставьте окно Терминала открытым и повторите действие.');
  }
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error);
  }
  return result;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('ru-RU', { timeZone: 'UTC' });
}

async function loadReadings() {
  const readings = await request();
  rows.replaceChildren();

  if (readings.length === 0) {
    const cell = rows.insertRow().insertCell();
    cell.colSpan = 5;
    cell.textContent = 'В журнале пока нет измерений.';
    return;
  }

  for (const reading of readings) {
    const row = rows.insertRow();
    for (const value of [formatDate(reading.date), reading.region, reading.temperature, reading.precipitation]) {
      row.insertCell().textContent = value;
    }
    const actions = row.insertCell();
    actions.className = 'row-actions';
    const edit = document.createElement('button');
    edit.textContent = 'Выбрать';
    edit.addEventListener('click', () => selectReading(reading._id));
    const remove = document.createElement('button');
    remove.textContent = 'Удалить';
    remove.className = 'danger';
    remove.addEventListener('click', () => removeReading(reading._id));
    actions.append(edit, remove);
  }
}

async function selectReading(id) {
  try {
    const reading = await request(`/${id}`);
    selectedId = reading._id;
    form.elements.region.value = reading.region;
    form.elements.date.value = reading.date.slice(0, 10);
    form.elements.temperature.value = reading.temperature;
    form.elements.precipitation.value = reading.precipitation;
    title.textContent = 'Редактирование измерения';
    save.textContent = 'Сохранить изменения';
    reset.textContent = 'Отменить выбор';
    status.textContent = '';
    form.elements.region.focus();
  } catch (error) {
    status.textContent = error.message;
  }
}

async function removeReading(id) {
  try {
    await request(`/${id}`, 'DELETE');
    if (selectedId === id) {
      form.reset();
    }
    await loadReadings();
    minimumResult.textContent = 'Выберите способ поиска.';
    status.textContent = 'Запись удалена.';
  } catch (error) {
    status.textContent = error.message;
  }
}

form.addEventListener('reset', () => {
  selectedId = '';
  title.textContent = 'Новое измерение';
  save.textContent = 'Добавить запись';
  reset.textContent = 'Очистить';
  status.textContent = '';
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = {
    region: form.elements.region.value.trim(),
    date: form.elements.date.value,
    temperature: form.elements.temperature.valueAsNumber,
    precipitation: form.elements.precipitation.valueAsNumber
  };
  const id = selectedId;
  save.disabled = true;
  try {
    if (id) {
      await request(`/${id}`, 'PUT', data);
    } else {
      await request('', 'POST', data);
    }
    form.reset();
    await loadReadings();
    minimumResult.textContent = 'Выберите способ поиска.';
    status.textContent = id ? 'Запись обновлена.' : 'Запись добавлена.';
  } catch (error) {
    status.textContent = error.message;
  } finally {
    save.disabled = false;
  }
});

async function showMinimum(date) {
  try {
    const path = date ? `/minimum?date=${encodeURIComponent(date)}` : '/minimum';
    const reading = await request(path);
    const label = date ? `Минимум за ${formatDate(date)}` : 'Минимум за всё время';
    const result = reading
      ? `${reading.temperature} °C · ${reading.region}${date ? '' : ` · ${formatDate(reading.date)}`}`
      : 'нет измерений';
    minimumResult.textContent = `${label} — ${result}.`;
    console.log(minimumResult.textContent);
  } catch (error) {
    minimumResult.textContent = error.message;
  }
}

minimumForm.addEventListener('submit', (event) => {
  event.preventDefault();
  showMinimum(minimumForm.elements.date.value);
});

document.querySelector('#minimum-all').addEventListener('click', () => showMinimum());

loadReadings().catch((error) => {
  status.textContent = error.message;
});
