import { HISTORY_CODES } from './lib-history-data.mjs';
export function cronProblems(result) {
  if (result?.action !== 'cron_refresh' || !result?.timestamp) return ['Resposta inesperada do cron'];
  const problems = [];
  const history = result.history ?? result.results?.history;
  if (!history) problems.push('Resultado da recuperação ausente');
  for (const step of history?.steps ?? []) {
    for (const group of ['b3', 'crypto']) {
      for (const [code, data] of Object.entries(step[group] ?? {})) {
        if (data?.error) problems.push(`${group}/${code}: recuperação recusada pela fonte`);
      }
    }
    if (step.currency_error && step.currency_error !== 'incomplete_provider_day') problems.push('Câmbio/metais: falha inesperada na recuperação');
  }
  for (const group of ['b3', 'crypto', 'rates']) {
    if (result.results?.[group]?.ok === false) problems.push(`${group}: cotações atuais não atualizadas`);
  }
  return problems;
}

export function cronWarnings(result) {
  const history = result?.history ?? result?.results?.history;
  return (history?.steps ?? []).some(step => step.currency_error === 'incomplete_provider_day')
    ? ['Câmbio/metais: dia incompleto na fonte; recuperação pendente. Os preços disponíveis são preservados e a verificação diária continua alertando lacunas antigas.']
    : [];
}

export function marketHealthProblems(snapshot, widgets, now = new Date()) {
  const problems = [];
  if (!snapshot?.assets || !snapshot.generatedAt) return ['Histórico público indisponível'];
  const age = iso => (now.getTime() - Date.parse(iso)) / 86_400_000;
  for (const [group, assets] of Object.entries(snapshot.assets)) {
    const limit = group === 'b3' ? 3 : 2;
    for (const code of HISTORY_CODES[group] ?? []) {
      const points = assets[code] ?? [];
      const last = points.at(-1)?.date;
      if (!last || !Number.isFinite(age(last + 'T12:00:00Z')) || age(last + 'T12:00:00Z') > limit) {
        problems.push(`${group}/${code}: último preço ${last ?? 'ausente'}`);
      }
      const oldGaps = (snapshot.state?.[group]?.[code]?.missing_dates ?? []).filter(date => age(date + 'T12:00:00Z') > 2);
      if (oldGaps.length) problems.push(`${group}/${code}: lacunas antigas (${oldGaps.length}): ${oldGaps.join(', ')}`);
    }
  }
  for (const group of ['b3', 'crypto', 'rates']) {
    const updated = widgets?.[group]?._meta?.updatedAt;
    if (!updated || !Number.isFinite(age(updated)) || age(updated) > (group === 'b3' ? 3 : 2)) problems.push(`${group}: cotações atuais ausentes ou antigas`);
  }
  return problems;
}
