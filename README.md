# Лабораторная №7. Интерфейс словаря американского сленга

Страница для сервера из [лабораторной №6](https://github.com/kartoha29/slang-dictionary).
Она показывает словарь, ищет сокращения и добавляет записи. Код подготовлен с помощью ChatGPT.

## Как запустить сервер

Имя образа, предусмотренное в ЛР6: `ghcr.io/kartoha29/slang-dictionary:latest`.
Скачивание из GHCR зависит от успешной публикации и публичной видимости пакета.

```powershell
docker pull ghcr.io/kartoha29/slang-dictionary:latest
docker run --rm -p 127.0.0.1:8000:8000 -v slang-data:/data ghcr.io/kartoha29/slang-dictionary:latest
```

Если GHCR ещё недоступен, используй Dockerfile из ЛР6.

```powershell
git clone https://github.com/kartoha29/slang-dictionary.git
cd slang-dictionary
docker build -t slang-dictionary .
docker run --rm -p 127.0.0.1:8000:8000 -v slang-data:/data slang-dictionary
```

Проверь http://127.0.0.1:8000/entries в браузере. Оставь контейнер запущенным.

## Как открыть интерфейс локально

Установи Node.js 24. Внешних зависимостей у проекта нет.
В корне проекта ЛР7 выполни в отдельном терминале:

```powershell
npm test
npm run check
npm run build
py -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Открой http://127.0.0.1:8080 и введи `http://127.0.0.1:8000` в поле «Адрес сервера».
Нажми «Подключиться». Попробуй найти `ngl`, затем добавь, например, `imo`.
Перезагрузи страницу и проверь, что она снова подключилась к сохранённому адресу.

На опубликованной странице адрес сервера тот же, если контейнер запущен на том же
компьютере. Если браузер запросит доступ к локальной сети для этой страницы,
разреши доступ. Если доступ блокируется, проверь работу локальной страницы.

## Как устроен проект

- `src/index.html` задаёт поля и кнопки. `src/style.css` отвечает за оформление.
- `src/app.js` связывает формы с сервером и показывает ответы. После успешного
  подключения адрес сохраняется в localStorage, то есть в памяти браузера.
  Записи словаря сохраняет сервер в SQLite.
- `src/api.js` проверяет адрес, вызывает GET /entries, GET /entries/{term}
  и POST /entries и переводит типовые ошибки в понятные сообщения.
- `npm test` проверяет адрес, его сохранение, запросы и обработку ошибок.
  В тестах используется подставной ответ сервера.
- `npm run check` проверяет синтаксис JavaScript.
- `npm run build` копирует файлы готового сайта в папку dist.

## GitHub Actions и GitHub Pages

1. Создай отдельный пустой публичный репозиторий `slang-dictionary-ui`. Загрузи
   содержимое проекта в ветку `main`, включая папку `.github`.
2. В Settings → Pages установи Source = GitHub Actions.
3. Открой Actions → Publish interface → Run workflow и выбери main.
   При следующих обновлениях main публикация запустится автоматически.
4. После успешной публикации открой Settings → Pages → Visit site.
   Вставь адрес сайта в поле Website раздела About на главной странице репозитория.
5. Создай ветку от main, внеси небольшое изменение и открой Pull Request.
   В Actions появятся две проверки: tests и syntax. На защите покажи оба результата.

[Настройка GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
