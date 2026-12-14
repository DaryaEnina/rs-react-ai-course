# Decision log — Weather Dashboard (Task 1)

## 2026-12-11 — Организация разработки и архитектура Weather Dashboard

- **Did:** Определены подход к разработке, общая схема взаимодействия и распределение ответственности между функциональными областями; код приложения на этом шаге не создавался.
- **Options considered:** Начать с карты архитектуры, вертикального среза или тестов как спецификации; варианты декомпозиции через feature-компоненты, container/presentational-разделение или hook-centric логику; для коллекции рассматривались `useState` и `useReducer`; владельцем reducer мог быть корневой `App`, область сохранённых локаций или custom hook.
- **Decision & justification:** Вертикальный подход — у нас всего три дня, он позволит последовательно создавать небольшие работающие сценарии, быстрее находить ошибки интеграции и изучать архитектуру непосредственно в процессе разработки. Архитектура упрощена до комбинированной feature-based структуры: подходы дополняют друг друга, UI и логика разделяются там, где это упрощает код, а custom hooks выделяются по мере необходимости при появлении повторяющейся или самостоятельной логики. Для поискового поля и единиц измерения выбран `useState`, для списка сохранённых локаций и состояний их загрузки — `useReducer`, владельцем reducer является корневой компонент `App`.
- **Concepts explained:** Вертикальный и горизонтальный подходы к разработке; тонкий проверяемый пользовательский сценарий; передача данных вниз и событий наверх; feature-based декомпозиция; выборочное разделение UI и логики; критерии выделения custom hooks; разделение жизненных циклов поиска и отдельных локаций; различие между текущими units поиска и units сохранённой локации; границы persistence, fetch и Error Boundary.
- **Skills used:** /explain, /options, /log-decision
- **TODO:** Декомпозировать первый вертикальный срез;

## 2026-12-11 — Первый вертикальный срез Weather Dashboard

- **Did:** Создан первый вертикальный срез Weather Dashboard. Реализован поиск города через Open-Meteo Geocoding API. Добавлена загрузка текущей погоды через Forecast API. Добавлены состояния загрузки и ошибки. Добавлена отмена предыдущего запроса через `AbortController` при изменении города или размонтировании. Добавлено отображение названия города и страны, полученных от API. Добавлено преобразование WMO weather code в текстовое описание. Добавлен переключатель `metric`/`imperial` с передачей единиц измерения через props и запросом температуры в соответствующей системе.
- **Options considered:** Ранее зафиксированные варианты для этого среза не пересматривались в этой записи: вертикальный подход, комбинированная feature-based структура, `useState` для поискового поля и единиц измерения, а для будущей коллекции сохранённых локаций — `useReducer` с владельцем в корневом `App` (см. предыдущую запись); чтение для эффектов — `docs/hooks.md` → Basic Hooks (`useEffect`). Отдельные новые gated-решения по деталям fetch-слоя в этой сессии не записывались.
- **Decision & justification:** Unresolved (not student's call) — детали fetch-слоя (AbortController и защита от устаревших ответов, автоматический перезапрос при смене units после поиска, отсутствие перезапроса при повторном submit того же города) реализованы в срезе, но как отдельные решения с обоснованием студента не зафиксированы; обоснование задним числом не придумываю.
- **Concepts explained:** Двухшаговый запрос Geocoding → Forecast; очистка эффекта и отмена через `AbortController`; защита от обновления состояния отменённым запросом; явные loading/error-состояния; передача `units` вниз через props и преобразование их в `temperature_unit` для API; отображение API-названия города и страны; преобразование WMO weather code в описание.
- **Skills used:** /review
- **TODO:** Запустить и по фактическим результатам записать `pnpm test`, `pnpm lint`, `pnpm format`, `pnpm build` (в этой записи они не отмечены как выполненные); разобрать находки review (в том числе импорт в `src/app/App.test.tsx`, размещение селектора units рядом с кнопкой Search, `console.log` при смене units, неполную карту WMO-кодов, пустую страну в заголовке и недостижимую ветку `!city`); подтвердить ожидаемое поведение при смене units после поиска и при повторном submit того же города; далее — сохранённые локации, `useLocalStorage`, Error Boundary и тестовая стратегия отдельными следующими шагами.

## 2026-12-12 — Реализация поиска и текущей погоды, валидация API и тесты

- **Did:** Реализованы `SearchFeature` и `CurrentWeatherFeature`; ответственность разделена между `WeatherDashboardLayout` (состояние города и единиц, композиция), feature-компонентами (поиск и текущая погода) и shared components. Выполнена интеграция Open-Meteo Geocoding API и Forecast API: поиск координат по городу, затем загрузка текущей температуры и WMO weather code в выбранных единицах. Добавлена runtime-валидация ответов API и обработка ошибок, включая некорректные структуры, невалидные значения и невалидный JSON. Добавлены `AbortController`, cleanup эффекта и защита от устаревших запросов. Добавлены `WeatherCard` и `WeatherIcon`, а также утилиты определения погодных условий и описаний. Добавлены unit/component tests для компонентов, API и утилит. Реализована обработка `metric`/`imperial` с передачей единиц через props и запросом температуры в соответствующей системе. По результатам предыдущего review исправлены размещение переключателя единиц рядом с поиском, устранён вложенный `<main>`, уточнена семантика состояния загрузки, усилены валидация API и тесты. Известные фактические результаты проверок: 14 API tests passed; ранее общий запуск — 72 tests passed (9 test files); production build и TypeScript проходили успешно; форматирование после исправлений прошло успешно; по последнему известному результату после форматирования lint показывал 7 warnings и 0 errors. Старые результаты не выдаются за повторный запуск после последних изменений.
- **Options considered:** Сохранение fetch lifecycle в `CurrentWeatherFeature` или вынос в `useCurrentWeather`; единый `SearchFeature` или отделение переключателя единиц; группировка тестов по логическим блокам; прямые тесты `WeatherCard` и интеграционный пользовательский сценарий; сохранение `getWeatherDescription` как отдельной утилиты. Критерии: переиспользование и тестируемость логики, читаемость и навигация по тестам, цена рефакторинга без выгоды только ради строк; чтение — `docs/hooks.md` → Basic Hooks (`useEffect`) и Custom Hooks, `docs/README.md` → Data fetching и Testing strategy.
- **Decision & justification:** Ранее зафиксированные решения остаются в силе: вертикальный срез, комбинированная feature-based структура, `useState` для поиска и единиц измерения, а для будущей коллекции сохранённых локаций — `useReducer` с владельцем в корневом `App`. Unresolved (not student's call) — отдельные архитектурные решения по `useCurrentWeather`, разделению `SearchFeature`, судьбе `getWeatherDescription` и интеграционному тестовому слою с обоснованием студентки не зафиксированы.
- **Concepts explained:** Двухшаговый запрос Geocoding → Forecast; runtime-валидация ответов на границе API; человекочитаемое отображение ошибок без технического текста API; `AbortController`, cleanup эффекта и защита от stale resolve/rejection; семантика loading-состояния через `<output>`; разделение container/feature-логики и presentational `WeatherCard`/`WeatherIcon`; слои тестов API, компонентов и утилит с мокированием внешних вызовов; различие между ранее полученными результатами проверок и повторным запуском после последних изменений.
- **Skills used:** /review
- **TODO:** После последних изменений повторно запустить полный набор проверок и записать актуальные фактические результаты вместо ранее полученных; разобрать 7 предупреждений линтера; обсудить и зафиксировать решения по `useCurrentWeather`, разделению `SearchFeature`, `getWeatherDescription`, группировке тестов и интеграционному сценарию; далее отдельными шагами реализовать сохранённые локации, `useLocalStorage` и Error Boundary — эта функциональность ещё не завершена.

## 2026-12-12 — Feature 4: источник координат для SavedLocation (решение D1)

- **Did:** Зафиксировано архитектурное решение для Feature 4 (Saved Locations): координаты для `SavedLocation` берутся из результата текущей погоды.
- **Options considered:** A — возвращать координаты вместе с результатом текущей погоды (расширить внутренний контракт `WeatherData` полями `latitude`/`longitude`); B — при добавлении локации повторно выполнять Geocoding API по названию города; C — хранить только название города и получать координаты при последующей загрузке.
- **Decision & justification:** Выбран вариант A: по `TASK.md` у `SavedLocation` обязательны `latitude` и `longitude`; при текущем поиске координаты уже получены на этапе Geocoding API и использованы для запроса Forecast API; повторный geocoding при добавлении создал бы лишний сетевой запрос; передача уже полученных координат позволяет использовать существующие данные без повторного обращения к API.
- **Concepts explained:** Геокодирование и Forecast — два шага одной цепочки; внутренний контракт функции API-функции (`fetchCurrentWeather`) может включать данные, полученные на предыдущем шаге; граница между внутренним контрактом и внешним API.
- **Skills used:** /options, /log-decision
- **TODO:** Расширить контракт `WeatherData` полями `latitude` и `longitude` (в `weatherApi.ts` и потребителях); затем реализовать reducer для коллекции сохранённых локаций с per-item lifecycle и `useLocalStorage`.

## 2026-12-13 — Feature 4: реализация Saved Locations

- **Did:** Реализованы добавление и удаление сохранённых локаций с хранением координат, единиц измерения и погодных данных для каждой локации. Состояния коллекции и per-item lifecycle (`idle`, `loading`, `success`, `error`) управляются через `useReducer`; погода обновляется отдельно для каждой локации по сохранённым координатам Open-Meteo, ошибки обрабатываются, запросы отменяются через `AbortController` в cleanup эффекта. Saved Locations интегрированы в `WeatherDashboardLayout`; добавлены тесты для reducer, hooks и компонентов.
- **Options considered:** Ранее зафиксированные решения — `useReducer` для коллекции сохранённых локаций (запись от 2026-12-11) и координаты из результата текущей погоды, вариант A/D1 (запись от 2026-12-12); чтение — `docs/hooks.md` → Advanced Hooks (`useReducer`), Basic Hooks (`useEffect`).
- **Decision & justification:** Реализованы ранее зафиксированные решения по `useReducer` и источнику координат (D1); новые gated-решения на этом шаге не пересматривались.
- **Concepts explained:** Чистый reducer и per-item fetch lifecycle; отмена запросов через cleanup эффекта; хранение units и погодных данных на уровне каждой локации.
- **Skills used:** /review
- **TODO:** Feature 5 (`useLocalStorage`) и Feature 7 (Error Boundary) — отдельными следующими шагами; фактические результаты проверок записать после их запуска.

## 2026-12-13 — Feature 5: Persistence через `useLocalStorage`

- **Did:** Создан универсальный generic-хук `useLocalStorage<T>` в `src/shared/hooks/useLocalStorage.ts` с методами `readStoredValue`/`writeStoredValue`, без собственного React state: чтение через `unknown` после `JSON.parse` с необязательным runtime-валидатором, запись через `JSON.stringify`; отсутствие `window`, недоступность `localStorage`, битый JSON, невалидная структура и ошибки записи (квота, недоступность) обрабатываются fallback-ом без падения приложения; зависимости `useCallback` — `[key, initialValue, isValid]` для чтения и `[key]` для записи. Хук интегрирован в `useSavedLocations`: persisted-форма `Omit<SavedLocation, 'status' | 'error'>`, lazy-инициализация reducer из storage, синхронизация эффектом, восстановление с `status: 'idle'`; runtime-валидатор проверяет поля и конечность чисел, включая производную форму `weather` (`tempC`/`code`/`fetchedAt`, а не поля `WeatherData`). Добавлены тесты хука и интеграционные тесты восстановления/записи/удаления; фактические результаты проверок после реализации: `pnpm test` — 132 tests passed (15 файлов), `pnpm lint` — чисто, `pnpm format` — все файлы соответствуют формату, `pnpm build` — успешно.
- **Options considered:** A — отдельный универсальный `useLocalStorage<T>`-адаптер рядом с независимым reducer (lazy-init + эффект записи в `useSavedLocations`); B — специализированный хук, сам владеющий reducer с persistence внутри. Критерии: единый источник истины, переиспользуемость и тестируемость хука и reducer по отдельности, риск рассинхронизации; отдельно обсуждались сохранение всего `SavedLocation[]` как есть против устойчивой persisted-формы без временных полей. Чтение — `docs/hooks.md` → Custom Hooks, Basic Hooks (`useEffect`), Advanced Hooks (`useReducer`).
- **Decision & justification:** Студент зафиксировал вариант A: persistence выносится в отдельный универсальный хук, `useSavedLocations` сохраняет только устойчивую часть локаций без `status`/`error`, чтобы временное состояние загрузки не восстанавливалось после перезагрузки, а существующий reducer остаётся независимым от `localStorage` и единственным источником истины.
- **Concepts explained:** Lazy initializer у `useReducer`; эффект синхронизации без cleanup при отсутствии подписок и async-операций; `unknown` и сужение данных runtime-валидатором вместо `any`; стабильность колбэков и влияние литералов на зависимости; недоступность `window.localStorage` в приватных режимах и при квоте; persisted-DTO как отделение устойчивых данных от per-item lifecycle; проверка жизненного цикла показала, что восстановленный `status: 'idle'` сам запрос не запускает (эффект обновления управляется `refreshVersion` и ручным refresh), поэтому автообновления после reload нет — только показ сохранённого кэша погоды.
- **TODO:** Feature 7 (Error Boundary) — следующим отдельным шагом.

## 2026-12-14 — Feature 7: Error Boundary decisions

- **Did:** Recorded architectural decisions for Error Boundary implementation before coding.
- **Options considered:**
  - Boundary placement: single root boundary in App.tsx wrapping WeatherDashboardLayout vs per-feature boundaries vs hybrid
  - Fallback UI: generic message + retry vs detailed error + dismiss vs dev/prod split
  - Logging: console.error with stack vs external service vs minimal
  - Test trigger: header button (always visible) vs hidden test-only vs fallback-embedded vs dev-tools
- **Decision & justification:**
  - Boundary wraps WeatherDashboardLayout directly in App.tsx (single root) — simpler for this learning task; production would use per-feature boundaries.
  - Test button placed in Header, always visible (not dev-only) to demonstrate boundary.
  - Fallback shows retry option for recovery.
  - Errors logged to console with component stack.
- **Concepts explained:** Error Boundary as class component (only one allowed); componentDidCatch/getDerivedStateFromError lifecycle; fallback UI replaces errored subtree; reset clears error state for retry.
- **TODO:** Implement ErrorBoundary component, tests, integrate into App.tsx, add test button in Header.
- **Skills used:** /options, /log-decision

## 2026-12-14 — Feature 7: Error Boundary implementation

- **Did:** Implemented Error Boundary as a class component in `src/shared/components/ErrorBoundary/ErrorBoundary.tsx` with fallback UI, retry functionality, and console logging. Integrated into `App.tsx` wrapping `WeatherDashboardLayout`. Added test trigger button in Header of `WeatherDashboardLayout` (always visible). Created unit tests covering render, fallback, error logging, and retry behavior.
- **Options considered:** Single root boundary in App.tsx vs per-feature boundaries; always-visible test button vs dev-only; fallback with retry vs dismiss-only; console logging with component stack.
- **Decision & justification:**
  - Boundary wraps WeatherDashboardLayout in App.tsx — simpler for learning task; production would use per-feature boundaries.
  - Test button in Header, always visible — demonstrates boundary per TASK.md requirement.
  - Fallback shows retry for recovery — user can recover without reload.
  - Errors logged to console with component stack — meets logging requirement.
- **Concepts explained:** Error Boundary as class component (only one allowed); getDerivedStateFromError/componentDidCatch lifecycle; fallback UI replaces errored subtree; reset clears error state for retry.
- **TODO:** Run full check suite (test, lint, format, build) to confirm all pass.
- **Skills used:** /review
