# Decision log — Mini-shop (Task 3)

## 2026-12-26 — Архитектурные решения (старт)

- **Сделано:** Зафиксированы архитектурные решения для Task 3 (код не писался).
- **Рассмотренные варианты:** Redux Toolkit vs Zustand; форма стора/слайсов; Context vs store для темы; персистентность корзины (middleware vs кастомный хук).
- **Решения:**
  1. **Стейт-библиотека — Redux Toolkit.** Централизованное и предсказуемое управление состоянием, логические slices, избирательные подписки через `useSelector`, Redux DevTools; есть практический опыт работы с RTK. Напоминание: выбор связан с Task 4 (Redux → RTK Query).
  2. **Структура стора — два независимых slice:** `products` (каталог + загрузка/ошибка) и `cart` (содержимое корзины). Обоснование: разные обязанности и жизненные циклы, избирательные обновления.
  3. **Products slice:** `items: Product[]`, `status: 'idle' | 'loading' | 'succeeded' | 'failed'`, `error: string | null` — асинхронная загрузка каталога.
  4. **Cart slice:** `CartItem = { productId: number; quantity: number }` — только идентификатор и количество, без дублирования Product; каталог — единый источник данных.
  5. **Производные данные не хранятся** — вычисляются через `createSelector` (Reselect): количество единиц, общая стоимость, позиции корзины с полной информацией, товар по ID.
  6. **Производительность:** `useSelector` из React-Redux, учёт ссылочной стабильности селекторов.
  7. **Тема через Context API:** `useState` с `Theme = 'light' | 'dark'`; `ThemeProvider` вокруг всего приложения; применение через `data-theme` + CSS custom properties (декларативно, без `useEffect`/прямого DOM). `useReducer` отклонён как избыточный.
  8. **Персистентность корзины — собственный Redux middleware** синхронизирует `cart.items` с `localStorage`: гидратация через `preloadedState` в `configureStore`, runtime-валидация данных (unknown → типизированный CartItem с положительными целыми `productId`/`quantity`), ошибки персистентности не ломают стор. Сохраняются только `cart.items`.
- **Обоснование:** решения предложены студентом; технических противоречий с требованиями Task 3 не выявлено.
- **Концепции:** архитектура предложена студентом.
- **TODO:** стратегия тестов (unit/E2E), E2E scope (Playwright), роутер, рационал Context vs store для Feature 6, опциональная персистентность темы.

## 2026-12-26 — Фичи 2–3: Redux Toolkit store, products и cart

- **Сделано:** Реализованы Feature 2 (RTK + React-Redux, `configureStore` с слайсами `products`/`cart`, `Provider` в `main.tsx`) и Feature 3 (каталог через `fetchProducts`, `ProductCard` с `addToCart`, `CartPage` с `updateQuantity`/`removeFromCart` и производными `total` через `createSelector`, `Header` с `selectCartCount`). `CartItem` хранит только `productId` + `quantity`; `total` и `count` не хранятся. `addToCart` инкрементирует существующую позицию (частичное обновление). Проверки: `pnpm lint` OK, `pnpm build` OK (tsc + vite build), `pnpm format:fix` применён к 5 файлам.
- **Рассмотренные варианты:** Форма стора/слайсов (products/cart, CartItem id+quantity vs копия товара, производные vs хранимые) и partial updates — согласованы с предыдущим решением. Чтение: `docs/state-management.md` → Redux Toolkit.
- **Решение и обоснование:** Реализация соответствует зафиксированным решениям: два slice, `CartItem` только `productId`/`quantity`, производные данные через `createSelector`, отдельные селекторы для `Header`/`CartPage`. Smoke-тест `App.test.tsx` устарел и падает: не обёрнут в `<Provider>` (и селектор заголовка `/mini-shop/i` больше не соответствует текущей разметке).
- **Концепции:** n/a (код выполнен студентом; coach проверил соответствие принятым решениям).
- **TODO:** обновить/исправить устаревший smoke-тест (Provider + актуальный heading) и вернуть зелёные тесты; затем Feature 4 (cart summary/flyout), Feature 5 (theme Context), Feature 7 (persistence middleware — решение уже принято).

## 2026-12-27 — Фича 4: Cart summary/flyout

- **Сделано:** Реализована Feature 4 — компонент `CartSummary` (выпадающая корзина/флайаут) в `Header`. Показывает `count` позиций и `total` стоимость, список позиций с полной информацией о товаре и ссылкой "View cart" на `/cart`. Открывается/закрывается кликом на иконку корзины в хедере. Используются селекторы `selectCartCount`, `selectCartProducts`, `selectCartTotal` — корзина выводится через те же производные селекторы, что и на странице корзины. Положена внутри `Header` → `AppLayout` → на всех страницах, поэтому корзина доступна и сохраняет состояние при навигации между "/" и "/cart". Код выполнен студентом; coach проверил соответствие зафиксированным решениям.
- **Рассмотренные варианты:** не требуется — форма стора/селекторов согласована ранее (Feature 2–3); место корзины — глобальный хедер через `AppLayout`.
- **Решение и обоснование:** Реализация соответствует принятым решениям: производные данные через `createSelector`, `CartItem = { productId, quantity }`, избирательные подписки через `useSelector` (каталог не перерисовывается при изменении корзины). Проверки: `pnpm lint` OK, `pnpm format` OK, `pnpm build` OK.
- **Концепции:** n/a.
- **TODO:** исправить устаревший smoke-тест `App.test.tsx` (Provider, актуальный heading) и вернуть зелёные тесты; Feature 5 (theme Context), Feature 7 (persistence middleware — решение уже принято), Feature 8 (unit тесты), Feature 9 (E2E).

## 2026-12-27 — Фича 5: Тема через Context API

- **Сделано:** Реализована Feature 5 — светлая/тёмная тема через React Context. `ThemeContext.tsx`: `Theme = 'light' | 'dark'`, `useState<Theme>('light')`, `toggleTheme`, `ThemeProvider` оборачивает детей в `<div data-theme={theme}>` (декларативно, без `useEffect`/прямого DOM), хук `useTheme` с защитой от использования вне провайдера. `Header.tsx`: кнопка переключения темы через `useTheme()` (иконка ☾/☀, `aria-label`). `main.tsx`: `ThemeProvider` охватывает `<App />` — тема доступна всему приложению. `global.scss` + `_variables.scss`: CSS custom properties под `:root` и `[data-theme='dark']`, применяются к `body`. Реализация соответствует зафиксированному ранее решению (Context для темы, `useReducer` не нужен).
- **Рассмотренные варианты:** не требуется — форма темы согласована ранее (архитектурные решения).
- **Решение и обоснование:** Тема в Context, а не в сторе — меняется редко, нет смысла в избирательных подписках; `useState` достаточно для двух состояний. Проверки: `pnpm lint` OK, `pnpm format` OK, `pnpm build` OK.
- **Концепции:** n/a.
- **TODO:** исправить устаревший smoke-тест `App.test.tsx` (Provider, актуальный heading) и вернуть зелёные тесты; Feature 7 (persistence middleware — решение уже принято), Feature 8 (unit тесты), Feature 9 (E2E), рационал Context vs store для Feature 6 (реализация темы и корзины даёт материал для рационала).

## 2026-12-27 — Фича 6: Рационал Context vs store

- **Сделано:** Записан рационал, почему тема — в Context, а корзина — в стор (требование Feature 6, 5 баллов). Обоснование оформлено от имени студента.
- **Рассмотренные варианты:** Context vs Redux Toolkit для обоих случаев — согласовано ранее (архитектурные решения, Feature 5 и Feature 2–3).
- **Решение и обоснование:** Тема — Context API: глобальная UI-настройка, простая логика, нет необходимости в редьюсерах/селекторах/бизнес-логике, нет рендер-дрillinга пропсов. Корзина — Redux Toolkit:共享ное бизнес-состояние между компонентами и страницами, централизованное управление, предсказуемые обновления через редьюсеры, переиспользуемые селекторы для производных данных, Redux DevTools для отладки, персистентность через Redux middleware без привязки к UI. Итог: Context — для простого глобального UI-состояния, Redux Toolkit — для сложного общего состояния и бизнес-логики.
- **Концепции:** контекст не даёт избирательных подписок (каждый потребитель перерисовывается при любом изменении значения) — поэтому подходит для редко меняющейся темы, но не для часто меняющейся корзины.
- **TODO:** исправить устаревший smoke-тест `App.test.tsx` (Provider, актуальный heading) и вернуть зелёные тесты; Feature 8 (unit тесты), Feature 9 (E2E).

## 2026-12-27 — Фича 7: Персистентность корзины

- **Сделано:** Реализована Feature 7 — корзина сохраняется в `localStorage` через кастомный Redux middleware и восстанавливается при перезагрузке. `cartMiddleware.ts` перехватывает экшены `addToCart`/`removeFromCart`/`updateQuantity` и вызывает `saveCartItems(store.getState().cart.items)`. `cartStorage.ts`: `loadCartItems()` читает `localStorage`, делает `JSON.parse` → `unknown`, валидирует структуру (массив, каждый элемент — `CartItem` с положительными целыми `productId`/`quantity`), возвращает `[]` при любой ошибке (битый JSON, неверная структура, недоступность `localStorage`); `saveCartItems()` обёрнут в try/catch, ошибки записи логируются и не ломают стор. `store.ts`: гидратация через `preloadedState.cart.items = loadCartItems()`, middleware подключён через `getDefaultMiddleware().concat(cartPersistenceMiddleware)`. Сохраняются только `cart.items` (не products, не статусы, не производные). Реализация соответствует зафиксированному ранее решению.
- **Рассмотренные варианты:** middleware vs кастомный хук синхронизации — согласовано ранее (архитектурные решения).
- **Решение и обоснование:** middleware держат логику хранения отдельно от UI, Redux остаётся источником правды, персистентность не зависит от компонентов. Проверки: `pnpm lint` OK, `pnpm format` OK, `pnpm build` OK.
- **Концепции:** n/a.
- **TODO:** исправить устаревший smoke-тест `App.test.tsx` (Provider, актуальный heading) и вернуть зелёные тесты; Feature 8 (unit тесты), Feature 9 (E2E).

## 2026-12-28 — Feature 8: Unit tests (Vitest + RTL)

- **Сделано:** Добавлены unit-тесты для стора (slice/actions/selectors), компонентов и theme context; App.test.tsx обновлён под Provider. Все 97 тестов проходят; покрытие 100% по statements/branches/functions/lines.
- **Рассмотренные варианты:** Unit-тесты vs component-level vs E2E; мок API продуктов; тестирование theme context.
- **Решение и обоснование:** Declined by student — тесты написаны студентом; проверено зелёным прогоном pnpm test --run --coverage. Обоснование не дано.
- **Концепции:** n/a
- **TODO:** Feature 9 (E2E Playwright).

## 2026-12-28 — Feature 9: E2E tests (Playwright)

- **Сделано:** Добавлены E2E-тесты в e2e/example.spec.ts: загрузка приложения, добавление товара в корзину, увеличение количества, персистентность корзины после перезагрузки, переключение темы. Используется page.route для мокирования API продуктов. Все 5 тестов проходят (pnpm e2e).
- **Рассмотренные варианты:** E2E-сценарии (add to cart, quantity, persist across navigation/reload, theme toggle); изоляция через чистый localStorage; стаббинг внешнего API через page.route vs реальный API.
- **Решение и обоснование:** Declined by student — тесты написаны студентом; проверено зелёным прогоном pnpm e2e. Обоснование не дано.
- **Концепции:** n/a
- **TODO:** n/a
