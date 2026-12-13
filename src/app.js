import { ADDRESS_KEY, createApi, saveAddress } from './api.js';

const byId = id => document.getElementById(id);
const address = byId('address');
const results = byId('results');
const search = byId('search');
const add = byId('add');
const connection = byId('connection');
const controls = [...search.elements, ...add.elements];
let api;
let busy = false;

function setBusy(next) {
  busy = next;
  for (const control of controls) control.disabled = busy || !api;
  for (const control of connection.elements) control.disabled = busy;
}

function render(entries) {
  const items = entries.map(entry => {
    const item = document.createElement('li');
    const term = document.createElement('strong');
    const definition = document.createElement('span');
    const example = document.createElement('p');
    term.textContent = entry.term;
    definition.textContent = entry.meaning + ' — ' + entry.translation;
    example.textContent = entry.example;
    item.append(term, definition, example);
    return item;
  });
  results.replaceChildren(...items);
  byId('results-status').textContent = entries.length ? '' : 'Словарь пока пуст.';
}

async function run(statusId, action) {
  if (busy) return;
  setBusy(true);
  const status = byId(statusId);
  status.textContent = 'Загрузка…';
  try {
    status.textContent = await action() || '';
  } catch (error) {
    status.textContent = error.message;
  } finally {
    setBusy(false);
  }
}

function connect() {
  return run('connection-status', async () => {
    api = undefined;
    results.replaceChildren();
    byId('results-status').textContent = '';
    byId('add-status').textContent = '';
    const candidate = createApi(address.value);
    const entries = await candidate.list();
    if (!Array.isArray(entries)) throw new Error('По этому адресу нет списка словаря.');
    address.value = saveAddress(localStorage, address.value);
    api = candidate;
    render(entries);
    return 'Сервер подключён.';
  });
}

connection.addEventListener('submit', event => {
  event.preventDefault();
  connect();
});

search.addEventListener('submit', event => {
  event.preventDefault();
  if (!api) return;
  const term = new FormData(search).get('term').trim();
  if (!term) return;
  results.replaceChildren();
  run('results-status', async () => {
    const entry = await api.find(term);
    render([entry]);
  });
});

byId('show-all').addEventListener('click', () => {
  if (api) run('results-status', async () => {
    const entries = await api.list();
    render(entries);
    return entries.length ? '' : 'Словарь пока пуст.';
  });
});

add.addEventListener('submit', event => {
  event.preventDefault();
  if (!api) return;
  const entry = Object.fromEntries(new FormData(add));
  run('add-status', async () => {
    const saved = await api.add(entry);
    add.reset();
    render([saved]);
    return 'Запись добавлена.';
  });
});

setBusy(false);
address.value = localStorage.getItem(ADDRESS_KEY) || '';
if (address.value) connect();
