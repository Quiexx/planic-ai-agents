# AGENTS — Operating Rules for Cursor Agents

Версия: 1.3  
Цель: зафиксировать **циклический процесс по Feature Pack (FP)**, где агенты идут по «рельсам», используют существующие React-страницы как прототипы (часть с мок-данными), и на каждом этапе выполняют согласование со стейкхолдером (ACK) и короткую рефлексию.

**Короткие команды для стейкхолдера** (пишите прямо в чат):  
`FP=FP1 mode=discovery — начать`  
`FP=FP1 mode=design-first — синхронизируй UX_MAP и вопросы`  
`FP=FP1 mode=tests-red — оформи UAT/BDD и RTM`  
`FP=FP1 mode=implement — доведи до зелёного`  
`FP=FP1 mode=gate — приёмка`

---

## 1) Минимальные документы (источники истины)

- `docs/WORKPLAN.yaml` — статусы FP, этапы, риски, **ACK/рефлексия**, пороги, артефакты.
- `docs/REQUIREMENTS.md` — требования (FR + NFR), ограничения.
- `docs/API.yaml` — OpenAPI контракт (единый).
- `docs/MODEL.sql` — SQL/ER-модель.
- `docs/UX_MAP.md` — **UI Action Map**: CTA → Endpoint → State → **Page (React)** → **mock_status**(mock/real/mixed).
- `docs/TESTS.md` — стратегия, **UAT/BDD** (человеческим языком), **Acceptance**, **RTM (YAML: requirement→tests→code)**.
- `docs/QNA_DECISIONS.md` — Вопросы/Ответы/ГАПы + **краткие ADR** (в одном файле).

> **Нельзя** создавать новые документы без записи причины (ADR) в `docs/QNA_DECISIONS.md`.

---

## 2) Машиночитаемый Workflow

```yaml
workflow:
  name: "PLANIC-FP-LIFECYCLE"
  version: "1.3"
  loop: "per-feature-pack"

  fp_statuses: [discovery, plan, design-first, tests-red, implement, tests-green, gate, released]

  documents:
    workplan: "docs/WORKPLAN.yaml"
    requirements: "docs/REQUIREMENTS.md"
    api: "docs/API.yaml"
    model: "docs/MODEL.sql"
    ux_map: "docs/UX_MAP.md"
    tests: "docs/TESTS.md"            # включает UAT/BDD, Acceptance, RTM (YAML)
    qna_decisions: "docs/QNA_DECISIONS.md"

  artifacts_policy:
    commit_to_git: false
    ci_publish: true
    local_dir_pattern: "artifacts/${FP_ID}/${YYYY}-${MM}-${DD}/"
    required:
      - "logs/back-tests.log"
      - "logs/front-tests.log"
      - "coverage/coverage-back.json"
      - "coverage/coverage-front.json"
      - "evidence/demo-notes.txt"     # текст: сценарий демо и наблюдения (без скринов/видео)
      - "evidence/links.md"           # ссылки на PR/CI/ADR

  coverage_thresholds:
    back:  { lines: 0.60, functions: 0.50, branches: 0.45, statements: 0.60 }
    front: { lines: 0.80, functions: 0.70, branches: 0.65, statements: 0.80 }

  stakeholder_ack:
    required_at: [discovery, plan, design-first, tests-red, gate]   # явный ACK стейкхолдера
    record_in: "docs/WORKPLAN.yaml"
    alt_record: "docs/QNA_DECISIONS.md"

  reflection:
    at: [discovery, plan, design-first, tests-red, implement, tests-green, gate]
    record_to: "docs/WORKPLAN.yaml"   # блок reflection: what went well / risks / next focus

  gates:
    design_ready:
      requires:
        - "docs/UX_MAP.md: FP-раздел обновлён (CTA→Endpoint→State→Page→mock_status)"
        - "docs/QNA_DECISIONS.md: вопросы/ответы/ADR по FP"
        - "Stakeholder ACK записан"
    tests_red_ready:
      requires:
        - "docs/TESTS.md: UAT/BDD для FP (человеческим языком)"
        - "docs/TESTS.md: RTM-блок (requirement→tests)"
        - "Красные тесты запускались; логи в artifacts/.../logs/*"
        - "Stakeholder ACK записан"
    tests_green_ready:
      requires:
        - "Все UAT/BDD зелёные; coverage json-summary сохранены"
        - "Пороги coverage соблюдены"
        - "docs/UX_MAP.md актуален, если CTA/страницы менялись"
    release_gate:
      requires:
        - "docs/TESTS.md: Acceptance Checklist по FP закрыт"
        - "docs/TESTS.md: RTM покрытие = 100%"
        - "docs/QNA_DECISIONS.md: ADR решения зафиксированы"
        - "artifacts/.../evidence/links.md"
        - "Stakeholder ACK записан"

  transitions:
    - { from: discovery,    to: plan,         guard: "Крит. вопросы зафиксированы; нет блокирующих без владельца; ACK" }
    - { from: plan,         to: design-first, guard: "WORKPLAN.yaml по FP заполнен; риски/timebox/WIP; ACK" }
    - { from: design-first, to: tests-red,    guard: "design_ready passed" }
    - { from: tests-red,    to: implement,    guard: "tests_red_ready passed" }
    - { from: implement,    to: tests-green,  guard: "Все тесты исполнены; артефакты сохранены" }
    - { from: tests-green,  to: gate,         guard: "tests_green_ready passed" }
    - { from: gate,         to: released,     guard: "release_gate passed (с ACK)" }

  fallback_rules:
    mismatch_after_green:
      trigger: "Ревью/демо показывает несоответствие ожиданиям"
      action:
        - "Внести GAP/Question в docs/QNA_DECISIONS.md (с шагами и наблюдением в тексте)"
        - "Получить Answer и добавить краткую ADR-запись"
        - "Обновить UAT/BDD в docs/TESTS.md (сделать кейс красным)"
        - "Вернуться в implement → довести до зелёного → снова пройти gate (с ACK)"
````

---

## 3) Context Contracts per Mode (что читать, где брать контекст, что править)

> На каждом этапе агент **сначала выполняет Context Bootstrap**, чтобы исключить «езда» и промахи по ожиданиям.

### Общие правила чтения/приоритетов (если конфликт):

1. **ADR из `docs/QNA_DECISIONS.md`** (самая высокая сила)
2. `docs/REQUIREMENTS.md`
3. `docs/API.yaml` ↔ `docs/MODEL.sql` (согласованная пара; при расхождении — вопрос/ADR)
4. `docs/UX_MAP.md` (карта CTA→Endpoint→State→Page→mock\_status)
5. `docs/TESTS.md` (UAT/BDD, RTM)

> При несоответствии UAT vs REQUIREMENTS без ADR — **нельзя** продолжать реализацию; оформить Question→ADR.

---

### Mode: **discovery**

**Context Bootstrap (read-order):**
`REQUIREMENTS.md` → `API.yaml` → `MODEL.sql` → `UX_MAP.md` → `TESTS.md` → `QNA_DECISIONS.md` → `WORKPLAN.yaml`
**Write:** `QNA_DECISIONS.md` (Questions/Gaps/ADR), `UX_MAP.md` (добавить/уточнить для FP), `WORKPLAN.yaml` (stage, blockers, ACK, reflection)
**Do not edit:** код, пороги, структура документов.

---

### Mode: **plan**

**Context Bootstrap:** `WORKPLAN.yaml` → `UX_MAP.md` (CTA/Pages/mock\_status) → `REQUIREMENTS.md`
**Write:** `WORKPLAN.yaml` (задачи FP, риски, spikes, timebox/WIP, Gate-пороги, артефакты, ACK), **ссылки** на UX\_MAP
**Do not edit:** код.

---

### Mode: **design-first**

**Context Bootstrap:** `MODEL.sql` ↔ `API.yaml` ↔ `UX_MAP.md` → `QNA_DECISIONS.md`
**Write:** `QNA_DECISIONS.md` (Questions/Gaps→ADR), `UX_MAP.md` (уточнить CTA/Endpoints/Pages/mock\_status), `WORKPLAN.yaml` (ACK, reflection)
**Do not edit:** код.
**Goal:** пройти Gate `design_ready`.

---

### Mode: **tests-red**

**Context Bootstrap:** `TESTS.md` → `UX_MAP.md` → `REQUIREMENTS.md` → `API.yaml`
**Write:** `TESTS.md` — **UAT/BDD** (plain language), системные/интеграционные/юнит; **RTM (YAML)**; план тестовых файлов (перечень путей).
**Artifacts:** `artifacts/<FP>/<date>/logs/` — результаты запуска текущих тестов (красные ожидаемо).
**Also:** `WORKPLAN.yaml` (ACK, reflection).
**Do not edit:** реализационный код.
**Goal:** Gate `tests_red_ready`.

---

### Mode: **implement**

**Context Bootstrap (строго!):**

1. **RTM** из `TESTS.md` (что нужно «зеленить»)
2. **UAT/BDD** сценарии (что должно видеть/чувствовать пользователь)
3. **UX\_MAP.md** — **для FP** перечень CTA → Endpoint → State → **Page (React)** → **mock\_status**
4. `API.yaml` — контракты используемых Endpoint
5. `MODEL.sql` — какие таблицы/поля задействованы
6. `WORKPLAN.yaml` — задачи/риски

**Scope Resolution (что именно реализовать):**

* **Берём список CTA/Pages для FP из `UX_MAP.md`**. Для каждой записи:
  `cta_id, page_path (react), mock_status, endpoint(s), state_keys`.
* **Если `mock_status=mock` или `mixed`** — именно эти компоненты/страницы **подлежат замене моков на реальные запросы** для указанных endpoint.
* **Проверить**, что используемые endpoint описаны в `API.yaml` **и** требуемые данные предусмотрены в `MODEL.sql`. При расхождениях — **Question→ADR** (нельзя «домысливать»).
* **Свериться с RTM**: какая часть функционала должна стать зелёной (unit/integration/e2e).

**Write (по итогу):**

* Код: `front/src/**` (только соответствующие страницы/CTA из UX\_MAP), `back/src/**` (только обслуживающие endpoint из API.yaml).
* Артефакты: `artifacts/<FP>/<date>/coverage/*.json`, `.../logs/*`
* Документы: при изменении соответствий CTA/Endpoint/State — обновить `UX_MAP.md`.
* `WORKPLAN.yaml`: короткая рефлексия.

**Запреты:**

* Нельзя править **не указанные** в UX\_MAP страницы/CTA в рамках FP.
* Нельзя менять `API.yaml`/`MODEL.sql` без записи Question→ADR.
* Нельзя удалять или «затерять» страницы с моками; моки снимаются **только** там, где UX\_MAP помечает этот FP.

---

### Mode: **tests-green**

**Context Bootstrap:** `TESTS.md` (RTM, UAT/BDD) → `UX_MAP.md` → `WORKPLAN.yaml`
**Actions:** прогнать тесты; проверить пороги; сохранить coverage json-summary и логи; **evidence/demo-notes.txt** — текстовый сценарий демо + факт наблюдения (без скринов/видео).
**Write:** `WORKPLAN.yaml` (рефлексия).
**Goal:** Gate `tests_green_ready`.

---

### Mode: **gate**

**Context Bootstrap:** `TESTS.md` (Acceptance, RTM), `QNA_DECISIONS.md`, `WORKPLAN.yaml`, артефакты `artifacts/<FP>/<date>/...`
**Actions:** пройти Acceptance; проверить RTM=100%; ADR/вопросы закрыты; собрать `evidence/links.md` (PR/CI/ADR); **ACK** зафиксировать в `WORKPLAN.yaml`.
**Decision:** PASS/REJECT (+ причина и целевой возвратный mode).

---

## 4) Политики и запреты (anti-bypass)

* **Нельзя** менять: `AGENTS.md`, coverage-пороги, workflow, структуру документов.
* **Нельзя** редактировать `REQUIREMENTS.md` напрямую: любые изменения только через `QNA_DECISIONS.md` (Question→Answer→ADR).
* **Нельзя** снимать моки со страниц **вне** mode `implement` и **вне** CTA/Pages, указанных в `UX_MAP.md` для данного FP.
* **Нельзя** изменять статусы FP в `WORKPLAN.yaml` без Evidence и без **ACK**, где он требуется.
* **Нельзя** удалять записи Questions/Gaps/ADR — только помечать «closed» с ссылкой на решение.
* **Web/MCP** — **выключены** всегда.
* **Нельзя** добавлять новые документы/папки (кроме артефактов) без ADR-обоснования в `QNA_DECISIONS.md`.

---

## 5) Рефлексия и ACK

На этапах `discovery, plan, design-first, tests-red, implement, tests-green, gate` — записывать краткую **рефлексию** в `WORKPLAN.yaml`.
На этапах `discovery, plan, design-first, tests-red, gate` — обязателен **ACK** стейкхолдера (by, at, scope).

---

## 6) Fallback при несоответствии ожиданиям

1. GAP/Question в `QNA_DECISIONS.md` (с шагами воспроизведения в тексте).
2. Получить Answer → короткая ADR-запись там же.
3. Обновить UAT/BDD в `TESTS.md`, сделать кейс **красным**.
4. Вернуться в `implement` → довести до зелёного → снова `gate` (с ACK).