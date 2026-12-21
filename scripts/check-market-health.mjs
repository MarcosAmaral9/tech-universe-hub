import { marketHealthProblems } from './lib-market-health.mjs';
import { validSnapshot } from './lib-history-data.mjs';
try {
  const read = async action => {
    const response = await fetch(`https://viciocode.com/api.php?action=${action}`, { signal: AbortSignal.timeout(20_000) });
    if (!response.ok) throw new Error(`${action}: HTTP ${response.status}`);
    return response.json();
  };
  const snapshot = await read('history_snapshot');
  if (!validSnapshot(snapshot)) throw new Error('Histórico público inválido');
  const widgets = await read('all');
  const problems = marketHealthProblems(snapshot, widgets);
  if (problems.length) throw new Error(problems.join('\n'));
  console.log('Histórico e cotações disponíveis, sem atraso ou lacunas antigas detectadas.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
