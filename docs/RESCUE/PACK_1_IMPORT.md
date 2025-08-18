# Rescue brief — PACK_1_IMPORT

## Сводка несоответствий (DoD, CTA, артефакты, покрытия)
- **DoD/Acceptance**: нет подтверждения по CTA‑цепочкам (UI Action → Endpoint → State) smoke‑тестами; не зафиксированы сценарии 207/warnings для `POST /projects/{projectId}/sync` и навигационные флоу для Add Project.
- **Артефакты**:
  - `artifacts/front-tests-PACK_1_IMPORT-tests-green-2025-08-15.log` — пустой файл (0 строк), при этом статус «tests‑green» был заявлен.
  - Бэкенд «tests‑green»: coverage в артефакте `back-tests-PACK_1_IMPORT-tests-green-2025-08-15.log` показывает низкие значения (All files: Statements 8.19%, Lines 9.43%), что не соответствует целевым минимумам из `docs/10_Testing_Strategy.md`/`docs/GAPS.md`.
  - Присутствует пример предупреждений `artifacts/warnings-sync-PACK_1_IMPORT-2025-08-15.json`, но нет привязки к e2e.
- **Покрытие**:
  - e2e (Nest): файл `artifacts/back-tests-PACK_1_IMPORT-nest-e2e-2025-08-15.log` фиксирует низкое покрытие модуля `src/sync/service.ts` (Statements 6.55%), что подтверждает отсутствие сценариев частичного успеха.
- **Coverage Map**: связка UI → API задекларирована, но не подтверждена тестами.

## Что сломано/отсутствует функционально
- **Home → Add Project**: кнопка «Добавить проект» в `front/src/pages/Home.tsx` не имеет handler. По решению заказчика CTA должно вести на `/project/new` (формовый флоу), а не отправлять `POST /projects` напрямую; страницу следует убрать из общей навигации. Сейчас это не реализовано и не покрыто тестами.
- **Import → Apply (207)**: отсутствуют e2e/интеграционные тесты, проверяющие частичный успех `POST /projects/{projectId}/sync` со статусом 207 и отображение `warnings[]` в UI; не проверяется возможность копирования `code/ref/csvRow`.

## Корень проблем (процесс)
- Обновление статусов пакета на «tests‑green» без полноценных артефактов (пустые логи, отсутствие отчётов покрытия на фронте/бэке с целевыми порогами).
- Отсутствие обязательных CTA‑smoke тестов, привязывающих UI Actions к эндпоинтам и навигации (toasts/redirects).
- Недостаточное покрытие критического пути «Import → Sync → 207 + warnings» и «Projects → Add Project → /project/new → POST /projects (201/400/401/5xx)».

## Шаги спасения (Test‑First → Implement → Pack‑Status)
1) Test‑First (задачи):
   - Front (RTL):
     - Home: наличие кнопки «Add Project», клик приводит к навигации на `/project/new`; далее submit формы вызывает `POST /projects`; UI отражает успех (toast + возврат/обновление списка) и ошибки (inline/toast), проверка навигации обязательна.
     - Import: на клик «Apply» выполняется `POST /projects/{id}/sync`; при статусе 207 отображается баннер/таблица warnings, есть возможность скопировать `code/ref/csvRow` (использовать фикстуру из `artifacts/warnings-sync-*.json`).
   - Back (e2e/integration):
     - e2e: `POST /projects/{id}/sync` — сценарии 200 и 207 с `warnings[]` по схеме (`docs/04_API_Contract.yaml`).
     - integration: `POST /projects` — 201 (успех), 400 (валидация), 401/5xx — задекларированы и проверены возвратом `Error`.
2) Implement (минимально для прохождения тестов):
   - Front: реализовать навигацию «Add Project → /project/new», обрабатку submit формы с вызовом `POST /projects`, тосты/индикаторы; для Import — обработать 207 и отрисовать warnings + copy.
   - Back: обеспечить ответы по контракту (201/400/401/5xx для `/projects`, 200/207 для `/sync`) без изменения утверждённых схем (уточнения — через ADR/QUESTIONS, без правки OpenAPI до подтверждения).
3) Pack‑Status (артефакты и отчётность):
   - Сформировать и приложить артефакты: логи прогонов бек/фронт тестов, отчёты покрытия (target ≥ на Gate), примеры warnings.
   - Именование логов — включать идентификатор пакета и время (`YYYY-MM-DD-HHMM`) [[memory:6292269]].
   - Обновить `docs/Coverage.md` (UI Action Map) и `docs/RESCUE/PACK_1_IMPORT.md` секцией «Что сделано» после зелёных прогонов.

## DoD проверки для закрытия спасения
- CTA‑smoke: /projects → Add Project → (navigate) `/project/new` → Submit → POST /projects (201/400/401/5xx) — покрыто тестами (front RTL +, back integration +).
- CTA‑smoke: /import → Apply → POST /projects/{id}/sync (200/207 + warnings с copy) — покрыто тестами (front RTL +, back e2e +).
- Навигация/тосты: проверены в UI тестах согласно ответам.
- Артефакты: полные логи прогонов и coverage‑отчёты, размещённые в `artifacts/*`, ссылки добавлены в CHANGELOG.
- Coverage: целевые пороги выполнены для изменённых модулей (см. `docs/10_Testing_Strategy.md`).


## Интеграция с процессом
- Этот brief обязателен для Test-First, Implement и Pack-Status.
- Все ответы в `docs/ANSWERS.md`, относящиеся к Rescue, должны закрывать GAPS/QUESTIONS и оформляться как ADR при необходимости.
- Нельзя переводить PACK_1_IMPORT в `tests-green` без подтверждения выполнения DoD из этого документа.

## Добавленные тесты (Test-First)
- Back E2E: `back/test/e2e/sync/sync.e2e-spec.ts` — сценарий `POST /projects/{id}/sync` → ожидается `207` + `warnings[]` по `docs/04_API_Contract.yaml`.
- Back Unit: `back/test/unit/sync.service.spec.ts` — минимальный вызов `runSync` с DoD‑ожиданием наличия `warnings[]` (покрытие `src/sync/service.ts`).
- Front RTL: `front/src/__tests__/projects/add-project.cta.test.tsx` — CTA «Add Project» существует и доступен; клик ведёт на `/project/new`; сабмит вызывает `POST /projects`; UI обновляется.

### Дополнения (Front tests)
- Добавлен тест навигации с Home: `front/src/__tests__/projects/home-add-project.nav.test.tsx` — проверяет, что кнопка на Home ведёт на `#/project/new`.
- Усилен тест Add Project: `front/src/__tests__/projects/add-project.cta.test.tsx` — проверяет вызов `POST /projects` с корректным телом.

### Актуальные причины падений (Front)
- Кнопка Home «Создать/Добавить проект» не навигирует на `#/project/new` (отсутствует handler навигации).
- Страница Add Project не вызывает `POST /projects`; сабмит приводит к ошибке в консоли (`404 Not Found` на `POST http://localhost:5173/projects`), т.к. отсутствует вызов API/прокси.

## Причины падения сейчас
- Back:
  - Не удаётся разрешить зависимости `@nestjs/*`, `typeorm`, `csv-parse/sync` при сборке тестов и сборе покрытия (ошибки TS2307). Требуется корректная установка deps/tsconfig и/или тестовые стабы БД.
  - E2E ожидает `207` на `/projects/{id}/sync`, тогда как текущий контроллер возвращает `200` и не управляет статусом 207, а также требует доступной БД (`DATABASE_URL`).
- Front:
  - Неверный шаблон исключения покрытия `coveragePathIgnorePatterns: ["**/__tests__/**"]` приводит к `Invalid regular expression`. Нужна корректная экранизация/путь.
  - UI не вызывает `POST /projects` при сабмите формы `/project/new` (мок‑сообщение), из‑за чего ожидания DoD не выполняются.

## Артефакты логов
- `artifacts/back-tests-PACK_1_IMPORT-rescue-red-<YYYY-MM-DD>.log` — сохранён вывод падения бек‑тестов.
- `artifacts/front-tests-PACK_1_IMPORT-rescue-red-<YYYY-MM-DD>.log` — сохранён вывод падения фронт‑тестов.

## Пользовательские тест‑кейсы (для покрытия DoD PACK_1_IMPORT)
- **Home / Проекты**:
  - Загрузка/ошибка/пусто: при открытии вижу индикатор загрузки; при ошибке — сообщение; при пустой БД — «Нет проектов».
  - Поиск/сортировка/пагинация: поиск по name фильтрует список; сортировка по name меняет порядок; пагинация переключает страницы.
  - CTA Add Project: кнопка «Добавить проект» ведёт на страницу формы `#/project/new`.
- **/project/new (Создание проекта)**:
  - Успех 201: при корректном вводе проект создаётся; после сабмита — возврат на Home и новый проект виден в списке.
  - Ошибки: 400 (валидация) → понятное сообщение; 401 (неавторизован) → ошибка; 5xx (БД/сервер) → ошибка, без «призрачных» проектов.
  - API base: запрос отправляется на `http://localhost:3000/projects` с телом по контракту.
- **/import (Импорт CSV)**:
  - Применить: нажатие «Применить» вызывает `POST /projects/{id}/sync`.
  - Полный успех 200: получаю «Импорт выполнен» без предупреждений.
  - Частичный успех 207: отображается таблица `warnings[]` (code/ref/csvRow), доступна копия данных предупреждения.
  - Ошибка сети/сервера: показывается ошибка, повторная попытка доступна.
  - Идемпотентность: повторный импорт не создаёт дубликаты по `taiga_id/ref`.
- **История Taiga / Политики Sync**:
  - Учитывается `created_at` (ранний start, поздний finish); дефолтный статус‑маппинг применяется.
  - Временные сбои внешнего API ретраятся; некритичные проблемы попадают в `warnings`, импорт не падает целиком.
  - Объекты, исчезнувшие из CSV, помечаются как удалённые (soft delete).
- **Инфраструктура/Негативы (видимые пользователю)**:
  - При неконфигурированной БД создание проекта завершается 5xx; список проектов не содержит синтетических записей.
  - Список проектов отзывчив под поиском/сортировкой.
- **Артефакты и принятие**:
  - Логи и отчёты покрытия для фронта/бэка приложены в `artifacts/*`; имена логов включают ID пакета и время.
  - Покрытия включают позитивные/негативные сценарии (включая 5xx на создание и 207 + warnings на импорт).
