import { execSync } from 'node:child_process';

const changed = execSync('git diff --cached --name-only', { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean);

const touchedDocs = changed.some(p =>
  p.startsWith('docs/03_') || p.startsWith('docs/04_') || p.startsWith('docs/adr/') || p === 'docs/ANSWERS.md'
);

if (touchedDocs) {
  const hasQuestions = changed.includes('docs/QUESTIONS.md') || changed.includes('docs/ANSWERS.md') || changed.some(p => p.startsWith('docs/adr/'));
  if (!hasQuestions) {
    console.error('❌ Изменения в схемах/контрактах требуют обновления docs/QUESTIONS.md или ADR в docs/adr/');
    process.exit(1);
  }
}

const lastCommitMsg = execSync('git log -1 --pretty=%B', { encoding: 'utf8' }).trim();
if (!/^(feat|fix|docs|test|refactor|chore|perf)(\(.+\))?:\s.+/.test(lastCommitMsg)) {
  console.error('❌ Commit message должен соответствовать Conventional Commits, например: "feat(api): add tasks endpoint"');
  process.exit(1);
}
