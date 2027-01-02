<?php
error_reporting(E_ALL & ~E_DEPRECATED);
// Isolated SQLite fixtures exercise the production PHP rules. No network or live database.
$source=file_get_contents($argv[1]);
$start=strpos($source,'function socialSlot(');$end=strpos($source,"if (in_array(\$action, ['social_status'",$start);
$functions=substr($source,$start,$end-$start);
$graphStart=strpos($functions,'function socialGraph(');$graphEnd=strpos($functions,'function socialValidate(',$graphStart);
$functions=substr($functions,0,$graphStart).'
function socialGraph(string $host,string $path,array $params=[],bool $write=false): array {
    $GLOBALS["calls"][]=$path;
    $GLOBALS["graph_params"][]=$params;
    if (str_ends_with($path,"/media_publish")) {
        if (!empty($GLOBALS["lose_publish"])) throw new RuntimeException("Instagram: HTTP 0, código 0, detalhe 0");
        return ["id"=>"987"];
    }
    if (str_ends_with($path,"/media")) return ["id"=>"654"];
    if ($path==="654") return ["status_code"=>$GLOBALS["container_status"] ?? "FINISHED"];
    return ["id"=>"123","username"=>"viciocode"];
}
'.substr($functions,$graphEnd);
$root=$argv[2];
$functions=str_replace('__DIR__',var_export($root,true),$functions);
// Only dialect spelling is adapted; queue and delivery functions remain the production functions.
$functions=str_replace('INSERT IGNORE','INSERT OR IGNORE',$functions);
eval($functions);
function check($value,string $name): void { if (!$value) throw new RuntimeException('FAILED: '.$name); $GLOBALS['checks'][]=$name; }
function dbFixture(): PDO {
    $db=new PDO('sqlite::memory:');$db->setAttribute(PDO::ATTR_ERRMODE,PDO::ERRMODE_EXCEPTION);
    $db->sqliteCreateFunction('UTC_TIMESTAMP',fn()=>gmdate('Y-m-d H:i:s'));
    $db->exec('CREATE TABLE social_settings (id INTEGER PRIMARY KEY,enabled INT,initialized INT,api_host TEXT,validated_at TEXT,tested INT,reel_tested INT,reel_audio_version TEXT)');
    $db->exec("INSERT INTO social_settings VALUES (1,0,0,NULL,NULL,0,0,NULL)");
    $db->exec('CREATE TABLE social_test_history (slug TEXT,audio_version TEXT,previous_delivery TEXT,created_at TEXT,PRIMARY KEY(slug,audio_version))');
    $db->exec('CREATE TABLE social_posts (slug TEXT PRIMARY KEY,title TEXT,caption TEXT,article_date TEXT,sort_order INT,artwork TEXT,is_new INT,status TEXT,container_id TEXT,media_id TEXT,slot_key TEXT UNIQUE,error_code TEXT,updated_at TEXT,published_at TEXT,reel_audio_version TEXT)');
    return $db;
}
function row(string $slug,string $status='pending',int $new=0,?string $slot=null): array {return ['slug'=>$slug,'status'=>$status,'is_new'=>$new,'slot_key'=>$slot];}
check(socialSlot(new DateTimeImmutable('2026-12-26T15:00:00Z'))==='2026-12-26-12','12h de Brasília');
check(socialSlot(new DateTimeImmutable('2026-12-26T22:00:00Z'))==='2026-12-26-19','19h de Brasília');
check(socialSlot(new DateTimeImmutable('2026-12-26T21:59:00Z'))===null,'não antecipa acervo');
check(socialChoose([row('primeiro'),row('segundo')],null)===null,'acervo não sai fora dos horários');
check(socialChoose([row('primeiro'),row('segundo')],'2026-12-26-12')['slug']==='primeiro','acervo segue ordem');
check(socialChoose([row('primeiro','published',0,'2026-12-26-12'),row('segundo')],'2026-12-26-12')===null,'horário não duplica acervo');
check(socialChoose([row('antigo'),row('novo','pending',1)],null)['slug']==='novo','novidade tem prioridade');
check(socialChoose([row('antigo','published',0,'2026-12-26-12'),row('novo','pending',1)],'2026-12-26-12')['slug']==='novo','novidade não perde prioridade após horário usado');
check(socialChoose([row('pendente','processing'),row('novo','pending',1)],null)['slug']==='pendente','retoma contêiner sem recriar');
$manifest=json_decode(file_get_contents($root.'/assets/social/queue.json'),true);
$db=dbFixture(); socialSync($db);
check((int)$db->query('SELECT COUNT(*) FROM social_posts')->fetchColumn()===1,'importa apenas artigo e arte completos em produção');
check((int)$db->query('SELECT initialized FROM social_settings')->fetchColumn()===0,'entrega parcial não estabelece acervo');
// Finish delivery of the second article.
copy($root.'/post/primeiro.html',$root.'/post/segundo.html');
file_put_contents($root.'/post/segundo.html',str_replace('/primeiro','/segundo',file_get_contents($root.'/post/segundo.html')));
copy($root.'/assets/social/primeiro-instagram.jpg',$root.'/assets/social/segundo-instagram.jpg');
socialSync($db);
check((int)$db->query('SELECT initialized FROM social_settings')->fetchColumn()===1,'acervo inicia após entrega completa');
check((int)$db->query('SELECT SUM(is_new) FROM social_posts')->fetchColumn()===0,'acervo não vira novidade');
$third=$manifest['posts'][0];$third['slug']='terceiro';$third['url']='https://viciocode.com/post/terceiro';$third['instagram']['artwork']='/assets/social/terceiro-instagram.jpg';$third['order']=3;
$manifest['posts'][]=$third;file_put_contents($root.'/assets/social/queue.json',json_encode($manifest));
file_put_contents($root.'/post/terceiro.html',str_replace('/primeiro','/terceiro',file_get_contents($root.'/post/primeiro.html')));copy($root.'/assets/social/primeiro-instagram.jpg',$root.'/assets/social/terceiro-instagram.jpg');
socialSync($db);
check((int)$db->query("SELECT is_new FROM social_posts WHERE slug='terceiro'")->fetchColumn()===1,'artigo posterior confirmado vira novidade');
check(socialRun($db)['status']==='paused','não publica antes da ativação');
foreach (['primeiro','segundo','terceiro'] as $slug) {
    copy($root.'/assets/social/primeiro-tiktok.jpg', $root.'/assets/social/'.$slug.'-tiktok.jpg');
    $file=$root.'/assets/social/reels/'.$slug.'.mp4';
    file_put_contents($file, str_repeat('test-fixture', 10));
    file_put_contents($file.'.json', json_encode(['slug'=>$slug,'width'=>1080,'height'=>1920,'seconds'=>8,'videoCodec'=>'h264','audioCodec'=>'aac','audio'=>'viciocode-original-v2','gain'=>1.4,'bytes'=>filesize($file),'sha256'=>hash_file('sha256',$file)]));
}
check(socialReadyReel('primeiro',$root),'Reel valida dimensões duração áudio e hash');
file_put_contents($root.'/assets/social/reels/primeiro.mp4', 'truncated');
check(!socialReadyReel('primeiro',$root),'Reel rejeita arquivo incompleto');
file_put_contents($root.'/assets/social/reels/primeiro.mp4',str_repeat('test-fixture',10));
clearstatcache();
$GLOBALS['IG_USER_ID']='123';$GLOBALS['calls']=[];socialValidate($db);
$GLOBALS['container_status']='IN_PROGRESS';$test=socialRun($db,true);
check($test['status']==='processing','teste aguarda processamento');
$GLOBALS['container_status']='FINISHED';$test=socialRun($db,true);
check($test['status']==='published','teste confirmado registra publicação');
check((int)$db->query('SELECT reel_tested FROM social_settings')->fetchColumn()===1,'teste de Reel libera automação');
check(count(array_filter($GLOBALS['graph_params'],fn($p)=>($p['media_type'] ?? '')==='REELS' && isset($p['video_url']) && !isset($p['image_url']) && !isset($p['audio_configuration'])))===1,'publica Reel com trilha do próprio MP4');
check((int)$db->query('SELECT tested FROM social_settings')->fetchColumn()===1,'teste real libera ativação');
check(count(array_filter($GLOBALS['calls'],fn($p)=>$p==='123/media'))===1,'retomada não recria contêiner');
try {socialRun($db,true);check(false,'teste não repete');} catch(RuntimeException $e){check(str_contains($e->getMessage(),'já foi publicado'),'teste não repete');}
socialSync($db);check($db->query("SELECT status FROM social_posts WHERE slug='primeiro'")->fetchColumn()==='published','sincronização preserva entregas');
$db->exec('UPDATE social_settings SET enabled=1');$GLOBALS['lose_publish']=true;
try {socialRun($db);}catch(RuntimeException $e){}
check($db->query("SELECT status FROM social_posts WHERE slug='terceiro'")->fetchColumn()==='review','resposta perdida fica em revisão');
$beforeCalls=count($GLOBALS['calls']);try{socialRun($db);}catch(RuntimeException $e){}
check(count($GLOBALS['calls'])===$beforeCalls,'resposta perdida nunca reenviada');
$db->exec("UPDATE social_posts SET status='published',is_new=0,slot_key='previous-slot',published_at=UTC_TIMESTAMP() WHERE slug='terceiro'");
$db->exec("UPDATE social_posts SET slot_key='previous-test' WHERE slug='primeiro'");
$db->exec("UPDATE social_posts SET status='processing',container_id='654' WHERE slug='segundo'");
check(socialRun($db)['status']==='idle','máximo de dois antigos por dia');
$bad=$third;$bad['slug']='../../escape';check(!socialReadyArticle($bad,$root),'rejeita caminho externo');
$bad=$third;$bad['url']='https://example.com/post/terceiro';check(!socialReadyArticle($bad,$root),'rejeita artigo de outro domínio');
$legacyDb=dbFixture();
$legacyDb->exec("UPDATE social_settings SET initialized=1,enabled=1,reel_tested=1,reel_audio_version='viciocode-original-v2',api_host='graph.facebook.com',validated_at=UTC_TIMESTAMP()");
$legacyDb->exec("INSERT INTO social_posts (slug,status,is_new,artwork,container_id,slot_key,sort_order,article_date) VALUES ('primeiro','processing',0,'/assets/social/primeiro-instagram.jpg','654','reel-test',1,'2026-01-19')");
$beforeCalls=count($GLOBALS['calls']);
check(socialRun($legacyDb)['status']==='review','contêiner de áudio antigo não certifica novo volume');
check(count($GLOBALS['calls'])===$beforeCalls,'contêiner antigo não é publicado automaticamente');
$retestDb=dbFixture();
$insert=$retestDb->prepare("INSERT INTO social_posts (slug,status,is_new,sort_order,article_date,slot_key,container_id,media_id,published_at) VALUES (?,?,0,?,'2026-01-19',?,?,?,UTC_TIMESTAMP())");
$insert->execute(['ac-rogue','published',1,'test','rogue-container','rogue-media']);
$insert->execute(['ac-unity-jogo-frente-tempo-paris','published',2,'reel-test','old-unity-container','old-unity-media']);
$insert->execute(['ac-syndicate-revolucao-industrial-londres','pending',3,NULL,NULL,NULL]);
$retestDb->exec("UPDATE social_settings SET initialized=1,reel_tested=1,api_host='graph.facebook.com',validated_at=UTC_TIMESTAMP(),enabled=1");
check(socialRun($retestDb)['status']==='paused','volume antigo não libera automação');
try {socialPrepareUnityRetest($retestDb,'REPETIR AC UNITY');check(false,'reteste exige pausa');}catch(RuntimeException $e){check(str_contains($e->getMessage(),'Pause'),'reteste exige pausa');}
$retestDb->exec('UPDATE social_settings SET enabled=0');
try {socialPrepareUnityRetest($retestDb,'');check(false,'reteste exige confirmação');}catch(RuntimeException $e){check(str_contains($e->getMessage(),'Confirme'),'reteste exige confirmação');}
$unity='ac-unity-jogo-frente-tempo-paris';
copy($root.'/assets/social/primeiro-tiktok.jpg',$root.'/assets/social/'.$unity.'-tiktok.jpg');
$f=$root.'/assets/social/reels/'.$unity.'.mp4';file_put_contents($f,str_repeat('test-fixture',10));
file_put_contents($f.'.json',json_encode(['slug'=>$unity,'width'=>1080,'height'=>1920,'seconds'=>8,'videoCodec'=>'h264','audioCodec'=>'aac','audio'=>'viciocode-original-v2','gain'=>1.4,'bytes'=>filesize($f),'sha256'=>hash_file('sha256',$f)]));
socialPrepareUnityRetest($retestDb,'REPETIR AC UNITY');
check($retestDb->query("SELECT media_id FROM social_posts WHERE slug='ac-rogue'")->fetchColumn()==='rogue-media','reteste preserva AC Rogue');
$history=json_decode($retestDb->query('SELECT previous_delivery FROM social_test_history')->fetchColumn(),true);
check($history['media_id']==='old-unity-media','reteste arquiva confirmação anterior de Unity');
check($retestDb->query("SELECT status FROM social_posts WHERE slug='$unity'")->fetchColumn()==='pending','reteste prepara somente AC Unity');
check((int)$retestDb->query('SELECT reel_tested FROM social_settings')->fetchColumn()===0,'reteste bloqueia ativação até confirmação');
$retestDb->exec("UPDATE social_posts SET status='published',media_id='new-unity-media' WHERE slug='$unity'");
$ordered=$retestDb->query('SELECT * FROM social_posts ORDER BY sort_order')->fetchAll(PDO::FETCH_ASSOC);
check(socialChoose($ordered,'2026-12-31-12')['slug']==='ac-syndicate-revolucao-industrial-londres','automação começa em AC Syndicate depois do teste Unity');
try {socialPrepareUnityRetest($retestDb,'REPETIR AC UNITY');check(false,'novo teste não reinicia duas vezes');}catch(RuntimeException $e){check(str_contains($e->getMessage(),'já foi preparado'),'novo teste não reinicia duas vezes');}
$retestDb->exec("UPDATE social_posts SET status='review' WHERE slug='ac-syndicate-revolucao-industrial-londres'");
try {socialPrepareUnityRetest($retestDb,'REPETIR AC UNITY');check(false,'reteste bloqueia resultados incertos');}catch(RuntimeException $e){check(str_contains($e->getMessage(),'Conclua'),'reteste bloqueia resultados incertos');}
echo json_encode($GLOBALS['checks']);
