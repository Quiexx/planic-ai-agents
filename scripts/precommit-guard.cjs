const { execSync } = require('node:child_process');

function getStaged() {
  const out = execSync('git diff --cached --name-only', { encoding: 'utf8' });
  return out.split('\n').filter(Boolean);
}

try {
  const changed = getStaged();

  const touchedSchemas = changed.some(p =>
    p.startsWith('docs/03_') || p.startsWith('docs/04_')
  );

  if (touchedSchemas) {
    const hasJustification =
      changed.includes('docs/QUESTIONS.md') ||
      changed.includes('docs/ANSWERS.md') ||
      changed.some(p => p.startsWith('docs/adr/'));

    if (!hasJustification) {
      console.error('❌ Изменения в схемах/контрактах требуют обновления docs/QUESTIONS.md или ADR в docs/adr/');
      process.exit(1);
    }
  }

  // Проверка Conventional Commits на последний коммит в staging нельзя —
  // проверим будущий message через commit-msg hook, если захочешь.
  process.exit(0);
} catch (e) {
  console.error('❌ precommit guard failed:', e.message);
  process.exit(1);
}
