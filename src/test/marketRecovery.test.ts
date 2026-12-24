import { describe, it, expect, vi } from 'vitest';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { isHistorySnapshot, HISTORY_ASSETS, historyWindow } from '@/lib/historySnapshot';
import { cronProblems, cronWarnings, marketHealthProblems } from '../../scripts/lib-market-health.mjs';
import { prepareHistoryBootstrap } from '../../scripts/prepare-history-bootstrap.mjs';

function fixture() {
  const assets = Object.fromEntries(Object.entries(HISTORY_ASSETS).map(([type, codes]) => [type, Object.fromEntries(codes.map(code => [code, []]))]));
  assets.crypto.BTC = [{date: '2026-12-18', price: 10}, {date: '2026-12-20', price: 20}];
  return { generatedAt: '2026-12-21T00:00:00Z', assets };
}
describe('preços reais e lacunas', () => {
  it('exibe uma série parcial sem exigir completar os demais ativos', () => {
    expect(isHistorySnapshot(fixture())).toBe(true);
    const invalid = fixture(); invalid.assets.crypto.BTC[0].price = 0;
    expect(isHistorySnapshot(invalid)).toBe(false);
  });
  it('não aceita datas inexistentes ou repetidas', () => {
    const invalid = fixture(); invalid.assets.crypto.BTC[0].date = '2026-02-30';
    expect(isHistorySnapshot(invalid)).toBe(false);
    invalid.assets.crypto.BTC[0].date = '2026-12-20';
    expect(isHistorySnapshot(invalid)).toBe(false);
  });
  it('deixa o dia faltante em branco, sem interpolação', () => {
    const data = historyWindow(fixture().assets.crypto.BTC, 3, 'crypto', [], new Date('2026-12-21T12:00:00Z'));
    expect(data.map(p => [p.date, p.value])).toEqual([['2026-12-18',10],['2026-12-19',null],['2026-12-20',20]]);
  });
  it('B3 não cria lacunas em fins de semana e feriados presumidos', () => {
    const data = historyWindow([{date:'2026-12-18',price:10}], 3, 'b3', [], new Date('2026-12-21T12:00:00Z'));
    expect(data).toHaveLength(1);
  });
});
describe('alarmes', () => {
  it('registra dia incompleto como aviso sem reprovar a atualização', () => {
    const result = {action:'cron_refresh',timestamp:'2026-12-24',history:{steps:[{currency_error:'incomplete_provider_day'}, {currency_error:'incomplete_provider_day'}]}};
    expect(cronProblems(result)).toEqual([]);
    expect(cronWarnings(result)).toHaveLength(1);
    expect(cronWarnings(result)[0]).toContain('recuperação pendente');
  });
  it('mantém falhas reais fatais mesmo quando há dia incompleto', () => {
    const result = {action:'cron_refresh',timestamp:'2026-12-24',results:{rates:{ok:false},history:{steps:[{currency_error:'incomplete_provider_day'}, {currency_error:'unexpected'}]}}};
    expect(cronWarnings(result)).toHaveLength(1);
    expect(cronProblems(result)).toEqual(['Câmbio/metais: falha inesperada na recuperação', 'rates: cotações atuais não atualizadas']);
  });
  it('o chamador termina com sucesso para aviso e falha para cotações atuais não atualizadas', () => {
    const run = (ratesOk: boolean) => {
      const result = {action:'cron_refresh',timestamp:'2026-12-24',history:{steps:[{currency_error:'incomplete_provider_day'}]},results:{rates:{ok:ratesOk}}};
      const preload = `globalThis.fetch = async () => ({ok:true,status:200,json:async()=>(${JSON.stringify(result)})});`;
      return spawnSync(process.execPath, ['--import', `data:text/javascript,${encodeURIComponent(preload)}`, 'scripts/refresh-market.mjs'], {cwd:process.cwd(),encoding:'utf8',env:{...process.env,HOSTINGER_CRON_SECRET:'test-only-secret'}});
    };
    const warning = run(true);
    expect(warning.status).toBe(0);
    expect(warning.stdout).toContain('Aviso: Câmbio/metais');
    expect(warning.stdout + warning.stderr).not.toContain('test-only-secret');
    const failure = run(false);
    expect(failure.status).toBe(1);
    expect(failure.stderr).toContain('rates: cotações atuais não atualizadas');
  });
  it('detecta recusa por ativo mesmo quando o cron responde HTTP 200', () => {
    expect(cronProblems({action:'cron_refresh',timestamp:'2026-12-21',history:{steps:[{crypto:{XRP:{error:'quota'}}}]}})).toEqual(['crypto/XRP: recuperação recusada pela fonte']);
  });
  it('aceita conflito de tarefa somente no chamador e rejeita resposta inesperada', () => {
    expect(cronProblems({})).toContain('Resposta inesperada do cron');
  });
  it('avisa dados antigos, lacunas acima de dois dias e widgets ausentes', () => {
    const f = fixture();
    const problems = marketHealthProblems({...f,state:{crypto:{BTC:{missing_dates:['2026-12-17']}}}}, {}, new Date('2026-12-24T12:00:00Z'));
    expect(problems).toContain('crypto/BTC: último preço 2026-12-20');
    expect(problems).toContain('crypto/BTC: lacunas antigas (1): 2026-12-17');
    expect(problems).toContain('rates: cotações atuais ausentes ou antigas');
  });
  it('tolera a última sexta-feira da B3 até segunda-feira', () => {
    const f = fixture();
    for (const [group,codes] of Object.entries(HISTORY_ASSETS)) for (const code of codes) f.assets[group][code] = [{date: group === 'b3' ? '2026-12-18' : '2026-12-21',price:10}];
    const widgets = Object.fromEntries(['b3','crypto','rates'].map(k => [k,{_meta:{updatedAt:'2026-12-21T00:00:00Z'}}]));
    expect(marketHealthProblems(f,widgets,new Date('2026-12-21T12:00:00Z'))).toEqual([]);
  });
});
describe('abertura imediata', () => {
  it('salva cópia pública validada e preserva em falha posterior', async () => {
    const dir = mkdtempSync(path.join(tmpdir(),'history-test-')); const file = path.join(dir,'snapshot.json');
    try {
      const f = fixture();
      await prepareHistoryBootstrap(file, vi.fn().mockResolvedValue({ok:true,json:async()=>f}));
      await prepareHistoryBootstrap(file, vi.fn().mockRejectedValue(new Error('offline')));
      expect(JSON.parse(readFileSync(file,'utf8'))).toEqual(f);
      const malformed = {error:'unavailable'};
      await prepareHistoryBootstrap(file, vi.fn().mockResolvedValue({ok:true,json:async()=>malformed}));
      expect(JSON.parse(readFileSync(file,'utf8'))).toEqual(f);
    } finally {rmSync(dir,{recursive:true,force:true});}
  });
  it('sem cópia inicial e com falha não inventa valores nem bloqueia o envio', async () => {
    const dir = mkdtempSync(path.join(tmpdir(),'history-test-'));
    try { expect(await prepareHistoryBootstrap(path.join(dir,'snapshot.json'),vi.fn().mockRejectedValue(new Error('offline')))).toBeNull(); }
    finally {rmSync(dir,{recursive:true,force:true});}
  });
});
