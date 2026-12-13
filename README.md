# ЛР7. Интерфейс словаря американского сленга

Страница на HTML, CSS и JavaScript для [сервера ЛР6](https://github.com/kartoha29/slang-dictionary). Показывает список, ищет и добавляет записи. Адрес сервера сохраняется в браузере.

```powershell
docker run --rm -p 127.0.0.1:8000:8000 -v slang-data:/data ghcr.io/kartoha29/slang-dictionary:latest
npm run build
py -m http.server 8080 --bind 127.0.0.1 --directory dist
