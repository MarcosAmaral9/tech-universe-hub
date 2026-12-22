import fs from 'node:fs';
import path from 'node:path';
import { validSnapshot } from './lib-history-data.mjs';
export async function prepareHistoryBootstrap(file, fetcher = fetch) {
  let previous = null;
  try { previous = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* Primeira publicação */ }
  try {
    const response = await fetcher('https://viciocode.com/api.php?action=history_snapshot', { signal: AbortSignal.timeout(20_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const value = await response.json();
    if (!validSnapshot(value)) throw new Error('cópia inválida');
    if (!validSnapshot(previous) || Date.parse(value.generatedAt) >= Date.parse(previous.generatedAt)) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file + '.tmp', JSON.stringify(value));
      fs.renameSync(file + '.tmp', file);
      console.log('Histórico público validado preparado para abertura imediata.');
      return value;
    }
  } catch { console.warn('Histórico público não disponível; preservando a última cópia validada, se existir.'); }
  return validSnapshot(previous) ? previous : null;
}
if (process.argv[1]?.endsWith('prepare-history-bootstrap.mjs')) await prepareHistoryBootstrap(process.env.HISTORY_BOOTSTRAP_FILE ?? '/tmp/viciocode-history/snapshot.json');
