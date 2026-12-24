import { cronProblems, cronWarnings } from './lib-market-health.mjs';
const secret = process.env.HOSTINGER_CRON_SECRET;
if (!secret) {
  console.error('Cadastre HOSTINGER_CRON_SECRET nos segredos do GitHub, igual ao CRON_SECRET privado da Hostinger.');
  process.exit(1);
}
try {
  // O segredo vai só no cabeçalho HTTPS da Hostinger, nunca na URL nem nos logs.
  const response = await fetch('https://viciocode.com/api.php?action=cron_refresh', {
    method: 'POST', headers: { 'X-Cron-Secret': secret }, signal: AbortSignal.timeout(290_000),
  });
  if (response.status === 409) {
    console.log('A Hostinger já está executando uma atualização; esta chamada não iniciou outra.');
  } else {
    if (!response.ok) throw new Error(`Hostinger respondeu HTTP ${response.status}`);
    const result = await response.json();
    const problems = cronProblems(result);
    for (const warning of cronWarnings(result)) console.log(`Aviso: ${warning}`);
    console.log('A tarefa terminou. A verificação diária confere as datas e a disponibilidade pública.');
    if (problems.length) throw new Error(problems.join('; '));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
