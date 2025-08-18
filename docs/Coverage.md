# Coverage — UI Action Map (explicit)

| Screen     | Action (UI)  | Flow                               | Endpoint / Method            | Expected statuses                    | Notes                                          |
|------------|---------------|------------------------------------|------------------------------|--------------------------------------|------------------------------------------------|
| /projects  | Add Project   | onClick → navigate `/project/new`  | POST /projects               | 201 (Created), 400, 401, 5xx         | Submit form → POST; refresh list; toast; errors inline/toast |
| /import    | Apply         | onClick → syncProject              | POST /projects/{id}/sync     | 200 (OK), 207 (Partial + warnings)   | 207 → show warnings[]; allow copy code/ref/csvRow; toast on error |

Источник истины для CTA‑связок — этот документ. Подробная таблица компонентов ранее была в `docs/UX/Coverage.md` и удалена по решению, чтобы избежать дублирования.
