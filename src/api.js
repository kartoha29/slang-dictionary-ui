export const ADDRESS_KEY = 'slang-dictionary-server';

export function normalizeAddress(value) {
  const cleaned = value.trim();
  if (!cleaned) throw new Error('Введи адрес сервера.');
  let url;
  try {
    url = new URL(cleaned.includes('://') ? cleaned : 'http://' + cleaned);
  } catch {
    throw new Error('Проверь адрес сервера, например localhost:8000.');
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash) {
    throw new Error('Введи адрес сервера без пути, например localhost:8000.');
  }
  return url.origin;
}

export function saveAddress(storage, value) {
  const address = normalizeAddress(value);
  storage.setItem(ADDRESS_KEY, address);
  return address;
}

export function createApi(address, fetcher = fetch) {
  const base = normalizeAddress(address);

  async function request(path, options) {
    let response;
    try {
      response = await fetcher(base + path, { signal: AbortSignal.timeout(8000), ...options });
    } catch (error) {
      if (error.name === 'TimeoutError') throw new Error('Сервер долго отвечает.');
      throw new Error('Не удалось подключиться. Проверь адрес и запуск сервера.');
    }
    if (response.status === 404) throw new Error('Такого слова пока нет в словаре.');
    if (response.status === 409) throw new Error('Такая запись уже есть.');
    if (response.status === 400) throw new Error('Проверь, что все поля заполнены и в слове нет символа /.'); 
    if (!response.ok) throw new Error('Сервер вернул ошибку ' + response.status + '.');
    try {
      return await response.json();
    } catch {
      throw new Error('По этому адресу нет ответа словаря в формате JSON.');
    }
  }

  return {
    list: () => request('/entries'),
    find: term => request('/entries/' + encodeURIComponent(term.trim())),
    add: entry => request('/entries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry)
    })
  };
}
