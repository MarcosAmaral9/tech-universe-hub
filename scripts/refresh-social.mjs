const secret = process.env.HOSTINGER_CRON_SECRET?.trim();
if (!secret) {
  console.error('Cadastre HOSTINGER_CRON_SECRET nos segredos do GitHub.');
  process.exit(1);
}
try {
  // Sem repetição automática: a resposta de uma publicação pode se perder.
  const response = await fetch('https://viciocode.com/api.php?action=social_refresh', {
    method: 'POST', headers: { 'X-Cron-Secret': secret }, signal: AbortSignal.timeout(240_000),
  });
  if (response.status === 409) console.log('Outra tarefa social já está em andamento.');
  else {
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || `Hostinger respondeu HTTP ${response.status}`);
    if (!['paused', 'idle', 'published', 'processing'].includes(result.status)) throw new Error('Publicação exige conferência no Painel Social.');
    console.log(`Instagram: ${result.status}${result.slug ? ` · ${result.slug}` : ''}. TikTok permanece manual.`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}