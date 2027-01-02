import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthContext } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Instagram } from "lucide-react";

type Delivery = { slug: string; status: string; is_new: number; error_code: string | null; published_at: string | null; media_id: string | null; reel_ready?: boolean };
type State = { settings: { enabled: number; initialized: number; tested: number; validated_at: string | null; reel_tested?: number; reel_audio_version?: string; api_host?: string }; posts: Delivery[] };
export const deliveryLabel = (status: string) => ({ pending: "Aguardando", processing: "Preparando no Instagram", publishing: "Confirmando publicação", published: "Publicado", review: "Conferência necessária" }[status] || "Estado desconhecido");

async function request(operation?: string, extra: Record<string, string> = {}) {
  const response = await fetch(`/api.php?action=${operation ? "social_control" : "social_status"}`, {
    credentials: "same-origin", cache: "no-store", method: operation ? "POST" : "GET",
    ...(operation ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify({ operation, ...extra }) } : {}),
  });
  let result;
  try { result = await response.json(); } catch { throw new Error("O controle do Instagram ainda não está disponível. Envie o novo api.php à Hostinger."); }
  if (!response.ok || result.error) throw new Error(result.error || "Não foi possível consultar o Instagram.");
  return result;
}

export default function InstagramAutomationPanel() {
  const { isAdmin } = useAuthContext();
  const preview = window.location.hostname.includes("lovable") || window.location.hostname === "localhost";
  const client = useQueryClient();
  const { toast } = useToast();
  const state = useQuery<State>({ queryKey: ["instagram-automation"], queryFn: () => request(), enabled: !preview && isAdmin, retry: false, refetchInterval: 30_000 });
  const mutation = useMutation({ mutationFn: ({ operation, extra }: { operation: string; extra?: Record<string, string> }) => request(operation, extra),
    onSuccess: result => { client.invalidateQueries({ queryKey: ["instagram-automation"] }); toast({ title: result.status === "processing" ? "Reel em processamento. Retome o teste em alguns minutos." : "Controle do Instagram atualizado." }); },
    onError: error => { client.invalidateQueries({ queryKey: ["instagram-automation"] }); toast({ title: error.message, variant: "destructive" }); },
  });
  const run = (operation: string, extra?: Record<string, string>) => mutation.mutate({ operation, extra });
  const settings = state.data?.settings;
  const published = state.data?.posts.filter(p => p.status === "published") || [];
  const volumeTested = !!Number(settings?.reel_tested) && settings?.reel_audio_version === "viciocode-original-v2";
  const unityPublished = published.some(p => p.slug === "ac-unity-jogo-frente-tempo-paris");
  const reviews = state.data?.posts.filter(p => p.status === "review" || p.status === "publishing") || [];
  return <Card className="border-primary/30">
    <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Instagram className="h-5 w-5 text-primary" />Automação do Instagram</CardTitle></CardHeader>
    <CardContent className="space-y-4 text-sm">
      {preview ? <p>Os controles reais só funcionam na Hostinger, com sua conta de administrador. Na prévia, nenhuma postagem é enviada.</p> : !isAdmin ? <p>Entre com a conta de administrador para consultar a campanha.</p> : <>
        {state.isPending && <p role="status">Consultando a campanha...</p>}
        {state.isError && <p role="alert">{state.error.message}</p>}
        {settings && <div className="space-y-2">
          <p className="font-semibold">{Number(settings.enabled) && volumeTested ? "Instagram automático ativo" : "Instagram automático pausado"} · {published.length} artigos publicados</p>
          <p>Conta: {settings.validated_at ? "@viciocode validada" : "validação pendente"} · Teste de Reel: {volumeTested ? "publicado (+40%)" : "pendente (+40%)"}</p>
          <p>Formato: Reel 1080 × 1920 · oito segundos · trilha original no MP4. Volume da trilha +40%. AC Rogue não será repetido; AC Unity pode repetir somente como teste autorizado. Após confirmar esse teste, o próximo do acervo é AC Syndicate.</p>
          <p className="text-muted-foreground">Acervo às 12h e 19h de Brasília. Novidades entram após a entrega completa na Hostinger. O GitHub pode atrasar o horário; não há disparos retroativos do acervo.</p>
        </div>}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => state.refetch()} disabled={mutation.isPending}>Atualizar status</Button>
          <Button variant="outline" onClick={() => run("sync")} disabled={mutation.isPending}>Sincronizar fila</Button>
          <Button variant="outline" onClick={() => run("validate")} disabled={mutation.isPending}>Validar conta Instagram</Button>
          <Button variant="outline" onClick={() => { if (window.confirm("Preparar uma nova publicação de AC Unity para testar o volume +40%? O Reel anterior será preservado no Instagram; o registro antigo ficará guardado. Nada é publicado ao preparar.")) run("prepare_unity_retest", { confirmation: "REPETIR AC UNITY" }); }} disabled={mutation.isPending || !!Number(settings?.enabled) || !unityPublished || volumeTested || reviews.length > 0}>Preparar novo teste de AC Unity</Button>
          <Button onClick={() => { if (window.confirm("Publicar de verdade um Reel de oito segundos com trilha em @viciocode, usando o próximo artigo pendente? Se estiver em processamento, retomaremos o mesmo teste.")) run("test", { confirmation: "PUBLICAR" }); }} disabled={mutation.isPending || !settings?.validated_at || !!Number(settings?.reel_tested) || !Number(settings?.initialized)}>Publicar teste de Reel</Button>
          <Button onClick={() => { if (window.confirm("Ativar a publicação automática do acervo às 12h/19h e das novidades após a entrega na Hostinger?")) run("activate"); }} disabled={mutation.isPending || !volumeTested || !!Number(settings?.enabled) || reviews.length > 0}>Ativar automação</Button>
          <Button variant="outline" onClick={() => run("pause")} disabled={mutation.isPending || !Number(settings?.enabled)}>Pausar automação</Button>
        </div>
        {reviews.map(post => <div key={post.slug} className="rounded-lg border border-destructive p-3 space-y-2">
          <p className="font-semibold">Conferência necessária: {post.slug}</p><p>{post.error_code || "Confirmação interrompida."}</p>
          <p>Não reenviamos resultados incertos. Confira a publicação em @viciocode antes de continuar.</p>
          <Button variant="outline" disabled={mutation.isPending} onClick={() => { const id = window.prompt("ID numérico da publicação real correspondente a este artigo:"); if (id) run("resolve_published", { slug: post.slug, media_id: id }); }}>Confirmar publicação existente</Button>
          {post.error_code === "container_not_ready" && <Button variant="outline" disabled={mutation.isPending} onClick={() => run("retry_processing", { slug: post.slug })}>Repreparar arte não publicada</Button>}
        </div>)}
        {!!state.data?.posts.length && <details><summary className="cursor-pointer">Estados reais dos {state.data.posts.length} artigos</summary><ul className="mt-3 max-h-64 overflow-auto space-y-2">{state.data.posts.map(post => <li key={post.slug} className="border-b border-border py-2 break-words">{post.slug} — {deliveryLabel(post.status)}{Number(post.is_new) ? " · novidade" : ""}{post.status === "pending" ? (post.reel_ready ? " · vídeo pronto" : " · aguardando lote de vídeos") : ""}{post.published_at ? ` · ${new Date(post.published_at.replace(" ", "T") + "Z").toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}` : ""}</li>)}</ul></details>}
      </>}
      <p className="text-muted-foreground">A campanha começa desligada. Validar a conta não publica nada; o teste de Reel exige confirmação e é uma postagem real. Baixe o mesmo MP4 e copie a legenda na fila para publicar manualmente no TikTok.</p>
    </CardContent>
  </Card>;
}