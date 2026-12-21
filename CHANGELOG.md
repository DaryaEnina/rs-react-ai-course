# Decision log — Character Catalog (Task 2)

## 2026-12-17 — Архитектурные решения Task 2

- **Done:** Зафиксированы 8 архитектурных решений для Character Catalog (выбор роутера, структура URL, пагинация и поиск, master-detail, загрузка данных, архитектура, unit-тесты, E2E-тесты). Код не изменялся.
- **Options considered:** React Router vs TanStack Router (docs/router.md → Getting Started, API Reference); данные vs декларативный режим; `?page=2&search=rick` vs `/:page/:id` (docs/router.md → Basic Routing, Hooks); inline selectors vs Page Object Model (docs/README.md → Playwright).
- **Decision & justification:** React Router в Declarative Mode — знакомый декларативный API без лишней сложности Data Mode. `page` и `search` в query-параметрах как состояние каталога, `characterId` как path-параметр по требованию detail-роута. `page` всегда в URL (в т.ч. страница 1), смена поиска сбрасывает page на 1. Детали через `Outlet` рядом со списком, вертикально на мобильных. `useEffect` + `fetch`, API-логика вынесена из компонентов. AppLayout + CharactersLayout + AboutPage + NotFoundPage. Vitest + RTL с моками сети, покрытие ≥ 80%. Playwright в `e2e/`, 4 сценария, inline selectors, против сборки.
- **Concepts explained:** Decision gate (код не пишется без логированного выбора + обоснования), чтение документации перед принятием решения, нейтральный подбор вариантов.
- **Todo:** Установить react-router-dom; реализовать Features 1–9; ветка routing_{account}, PR в routing, деплой, SPA fallback.

## 2026-12-18 — Feature 1: Project setup

- **Done:** Настроено окружение на базе Vite + React + TypeScript. Подключены и настроены Oxlint и Oxfmt. Настроен Husky. Проверены lint, format, test и build.
- **Options considered:** архитектурные варианты не пересматривались — стек и инструменты взяты из плана Task 2; обоснования роутера, структуры URL и тестирования зафиксированы в записи от 2026-12-17.
- **Decision & justification:** согласно записи от 2026-12-17.
- **Concepts explained:** настройка Vite-проекта (React + TypeScript), конфигурация Oxlint и Oxfmt, Husky pre-commit, проверка линта, форматирования, тестов и сборки.

## 2026-12-18 — Feature 2: Router & nested layout

- **Done:** Подключён React Router в SPA-режиме через BrowserRouter. Настроена маршрутизация с помощью Routes и Route. Создан AppLayout с общим header, навигацией и Outlet. Создан CharactersLayout с отдельными областями списка и деталей и вложенным Outlet. Настроены маршруты Characters, About и вложенный маршрут с параметром characterId. Добавлена базовая страница AboutPage. Добавлены тесты маршрутизации с использованием MemoryRouter и проверкой разных URL.
- **Options considered:** варианты роутера и структуры URL не пересматривались — см. запись от 2026-12-17.
- **Decision & justification:** согласно записи от 2026-12-17.
- **Concepts explained:** BrowserRouter, Routes и Route, Outlet, вложенные маршруты, path-параметр characterId, тестирование маршрутизации через MemoryRouter.

## 2026-12-18 — Feature 3: List with URL-synced pagination

- **Done:** Реализован список персонажей Rick and Morty с URL-синхронизированной пагинацией. Загрузка списка через `src/api/charactersApi.ts` (fetch с Rick and Morty API). Типы `Character` и `CharactersResponse` в `src/types/character.ts`. Хук `useCharacters` управляет загрузкой, loading и error, хранит список и `totalPages`. Хук `usePagination` читает номер страницы из URL-параметра `page`, изменяет URL при переключении, сохраняет остальные query-параметры, валидирует номер страницы (некорректные значения и страницы за пределами диапазона без автоматического изменения URL). Предыдущие запросы отменяются через `AbortController`. 404 ответа API обрабатываются отдельно от общих ошибок API. Компоненты `CharacterCard`, `CharacterList`, `Pagination`. Страница `CharactersPage` интегрирована с API, списком и пагинацией. Unit-тесты для API, хуков и `CharactersPage`.
- **Options considered:** варианты не пересматривались — решения по роутеру, структуре URL (`page` в query-параметрах) и тестированию зафиксированы в записи от 2026-12-17.
- **Decision & justification:** согласно записи от 2026-12-17 — React Router Declarative Mode, `page` всегда в URL, поиск сбрасывает page на 1.
- **Concepts explained:** URL как источник истины для пагинации, валидация query-параметров, отмена запросов AbortController, разделение логики между хуками и компонентами.
- **Results:** `pnpm test` — 5 файлов, 29 тестов passed. `pnpm coverage` — Statements 98.75%, Branches 96.77%, Functions 100%, Lines 100%. `pnpm build` — успешно. `pnpm lint` — успешно, без предупреждений после исправления `no-shadow`.

## 2026-12-18 — Feature 4: Master-detail via Outlet

- **Done:** Реализовано отображение деталей персонажа рядом со списком через вложенный маршрут и `Outlet` (`App.tsx`, `CharactersLayout`). Маршрут `:characterId` рендерит `CharacterDetailsPage` внутри `CharactersLayout`. Детали загружаются по ID через хук `useCharacter` и `fetchCharacter` из `src/api/charactersApi.ts`. Предыдущий запрос отменяется через `AbortController` при смене ID. 404 ответа API (персонаж не найден) обрабатывается отдельно от общих ошибок API через `isNotFoundError`. Закрытие деталей через ссылку "Close" возвращает на `/characters` с сохранением всех query-параметров (в т.ч. `page`). Компонент и хук покрыты unit-тестами (`CharacterDetailsPage.test.tsx`, `useCharacter.test.tsx`).
- **Options considered:** варианты не пересматривались — решения по роутеру, структуре URL (`characterId` как path-параметр) и тестированию зафиксированы в записи от 2026-12-17.
- **Decision & justification:** согласно записи от 2026-12-17 — React Router Declarative Mode, детали через `Outlet` рядом со списком, `characterId` как path-параметр.
- **Concepts explained:** вложенные маршруты и `Outlet`, path-параметры, сохранение query-параметров при навигации, отмена запросов AbortController, разделение 404 и общих ошибок API.
- **Results:** `pnpm test` — все тесты passed. `pnpm coverage` — 98.41%. `pnpm build` — успешно. `pnpm lint` — успешно. `pnpm format` — успешно.

## 2026-12-19 — Feature 5: Search reflected in URL

- **Done:** Реализован поиск персонажей по имени с синхронизацией со строкой запроса URL. Поисковый ввод (`type="search"`) на странице персонажей связан с отдельным хуком `useCharacterSearch`, который читает и записывает параметр `search` через `useSearchParams()`. При вводе или очистке поиска параметр `search` добавляется или удаляется из URL, а страница сбрасывается на `page=1` (включая при первичной загрузке с пустым поиском). Остальные query-параметры (в т.ч. `page`) сохраняются при смене поиска и при пагинации. API вызова `fetchCharacters(page, searchQuery)` передаёт поисковый запрос в параметр `name` Rick & Morty API; отмены устаревших запросов через `AbortController`, обработка 404 API как "No characters found." Unit-тесты покрывают чтение поиска из URL, обновление `search` со сбросом страницы на 1, удаление параметра при очистке, сохранение остальных query-параметров, `fetchCharacters` с аргументом поиска, сценарий 404 API и валидацию страницы.
- **Options considered:** варианты не пересматривались — структура URL (`page` и `search` в query-параметрах, сброс page на 1 при смене поиска) и декларативный режим React Router зафиксированы в записи от 2026-12-17.
- **Decision & justification:** согласно записи от 2026-12-17 — поиск и страница в query-параметрах, смена поиска сбрасывает page на 1.
- **Concepts explained:** `useSearchParams` для чтения/записи query-параметров, URL как источник истины для поиска и пагинации, отмена запросов AbortController, разделение логики между хуками и компонентами.
- **Results:** `pnpm test` — 9 файлов, 64 теста passed. Исходный код и тесты не изменялись.

## 2026-12-21 — Feature 6: About page

- **Done:** Создана страница About (`src/pages/AboutPage/AboutPage.tsx`, `AboutPage.scss`) с информацией об авторе (имя, роль, ссылка на GitHub) и ссылкой на курс RS School React. Маршрут `/about` зарегистрирован в `src/App.tsx`. Ссылка на About добавлена в навигацию `AppLayout`. Написаны unit-тесты `AboutPage.test.tsx` (проверка информации об авторе, ссылок на GitHub и курс, атрибутов `target="_blank"` и `rel="noopener noreferrer"` внешних ссылок). Маршрут About покрыт тестом маршрутизации в `App.test.tsx`.
- **Options considered:** варианты не пересматривались — роутер, структура URL и декларативный режим зафиксированы в записи от 2026-12-17. About — отдельная страница, не требует новых архитектурных решений.
- **Decision & justification:** согласно записи от 2026-12-17 — React Router Declarative Mode, About через отдельный маршрут `/about` в общем `AppLayout` с `Outlet`.
- **Concepts explained:** регистрация страницы в маршрутизации, навигация через `NavLink`, безопасность внешних ссылок (`target="_blank"`, `rel="noopener noreferrer"`), тестирование страницы через `MemoryRouter`.
- **Results:** `pnpm test` — AboutPage тесты passed. `pnpm lint` — успешно. `pnpm format` — успешно.
- **TODO:** Feature 7 (404 page), Feature 8 (unit tests coverage), Feature 9 (E2E Playwright), ветка routing_{account}, PR в routing, деплой с SPA fallback.

## 2026-12-21 — Feature 7: 404 page

- **Done:** Создана страница NotFoundPage (`src/pages/NotFoundPage/NotFoundPage.tsx`, `NotFoundPage.scss`) с заголовком «404», понятным сообщением «Oops! The page you are looking for does not exist.» и ссылкой «Back to home» на `/characters?page=1` через `Link` (React Router, без прямого манипулирования DOM). Дикий маршрут `<Route path="*" element={<NotFoundPage />} />` зарегистрирован в `src/App.tsx` вложенным в общий `AppLayout`, поэтому 404 рендерится внутри общей разметки с `Outlet`. Написаны unit-тесты `NotFoundPage.test.tsx` (проверка заголовка «404», текста сообщения, ссылки «Back to home» с правильным `href`).
- **Options considered:** варианты не пересматривались — роутер, структура URL и декларативный режим зафиксированы в записи от 2026-12-17. Дикий маршрут — стандартный способ обработки неизвестных маршрутов в React Router.
- **Decision & justification:** согласно записи от 2026-12-17 — React Router Declarative Mode, 404 через wildcard-маршрут `*` внутри `AppLayout`.
- **Concepts explained:** wildcard-маршрут `path="*"` для обработки неизвестных маршрутов, вложенность в `AppLayout` через `Outlet`, навигация через `Link` вместо `window.location`, тестирование 404-страницы через `MemoryRouter`.
- **Results:** `pnpm test` — NotFoundPage тесты passed. `pnpm lint` — успешно. `pnpm format` — успешно. Coverage (по данным прогона): 100% statements, branches, functions и lines.
- **TODO:** Feature 8 (unit tests coverage), Feature 9 (E2E Playwright), ветка routing_{account}, PR в routing, деплой с SPA fallback.
