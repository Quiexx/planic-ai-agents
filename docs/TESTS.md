# TESTS

## 1. Strategy
- Levels: UAT (e2e), System/Integration, Unit.
- Triggers: on PR + nightly.
- Coverage thresholds (global):
  - Backend: lines ≥ 60%, functions ≥ 50%, branches ≥ 45%, statements ≥ 60%
  - Frontend: lines ≥ 80%, functions ≥ 70%, branches ≥ 65%, statements ≥ 80%

## 2. UAT / BDD Scenarios (plain language)
- UAT-001: [Title]
  - Preconditions: …
  - Steps (user language): …
  - Expected (UI): …
  - Expected (DB/API): …

## 3. System / Integration / Unit (summary)
- Back: …
- Front: …

## 4. RTM (Requirements Traceability Matrix)
```yaml
rtm:
  - req: FR-001
    tests:
      uat: [UAT-001]
      system: [SYS-…]
      unit: [UNIT-…]
    code_targets:
      front: ["src/pages/…", "src/components/…"]
      back:  ["src/modules/…/controller.ts", "…/service.ts"]
  - req: FR-002
    tests: { … }
    code_targets: { … }


## 5. Acceptance Checklist (per FP)

* [ ] Все релевантные UAT сценарии зелёные
* [ ] Пороги coverage достигнуты (см. Strategy)
* [ ] RTM покрывает требования
* [ ] UX\_MAP.md актуален (CTA/Endpoints/Pages/Mock)
* [ ] QNA\_DECISIONS.md — ADR по крит. решениям