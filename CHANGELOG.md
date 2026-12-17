# Decision log — Character Catalog (Task 2)

## 2026-12-17 — Архитектурные решения Task 2

- **Done:** Зафиксированы 8 архитектурных решений для Character Catalog (выбор роутера, структура URL, пагинация и поиск, master-detail, загрузка данных, архитектура, unit-тесты, E2E-тесты). Код не изменялся.
- **Options considered:** React Router vs TanStack Router (docs/router.md → Getting Started, API Reference); данные vs декларативный режим; `?page=2&search=rick` vs `/:page/:id` (docs/router.md → Basic Routing, Hooks); inline selectors vs Page Object Model (docs/README.md → Playwright).
- **Decision & justification:** React Router в Declarative Mode — знакомый декларативный API без лишней сложности Data Mode. `page` и `search` в query-параметрах как состояние каталога, `characterId` как path-параметр по требованию detail-роута. `page` всегда в URL (в т.ч. страница 1), смена поиска сбрасывает page на 1. Детали через `Outlet` рядом со списком, вертикально на мобильных. `useEffect` + `fetch`, API-логика вынесена из компонентов. AppLayout + CharactersLayout + AboutPage + NotFoundPage. Vitest + RTL с моками сети, покрытие ≥ 80%. Playwright в `e2e/`, 4 сценария, inline selectors, против сборки.
- **Concepts explained:** Decision gate (код не пишется без логированного выбора + обоснования), чтение документации перед принятием решения, нейтральный подбор вариантов.
- **Todo:** Установить react-router-dom; реализовать Features 1–9; ветка routing_{account}, PR в routing, деплой, SPA fallback.
