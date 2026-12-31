import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { blogPosts } from "@/data/posts";
import { chronologicalPosts, plannedSlot, categoryLabel, socialCaption } from "@/lib/socialQueue";
import { ARTWORK_SIZES, socialArtworkSvg } from "@/lib/socialArtwork";
import type { BlogPost } from "@/types/blog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { ListOrdered, Download, Copy, Loader2, CalendarClock, Instagram } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ordered = chronologicalPosts(blogPosts);
const PAGE_SIZE = 8;
const dateLabel = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR");

async function makeArtwork(post: BlogPost, platform: "instagram" | "tiktok") {
  const response = await fetch(post.image);
  if (!response.ok) throw new Error("Não foi possível carregar a capa do artigo.");
  const blob = await response.blob();
  const imageData = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Não foi possível ler a capa."));
    reader.readAsDataURL(blob);
  });
  const url = URL.createObjectURL(new Blob([socialArtworkSvg(post, platform, imageData)], { type: "image/svg+xml" }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    const { width, height } = ARTWORK_SIZES[platform];
    canvas.width = width; canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Seu navegador não conseguiu preparar a arte.");
    context.drawImage(image, 0, 0);
    return canvas.toDataURL("image/jpeg", 0.92);
  } finally { URL.revokeObjectURL(url); }
}

export default function SocialQueuePanel() {
  const [params, setParams] = useSearchParams();
  const { toast } = useToast();
  const search = params.get("fila-busca") || "";
  const category = params.get("fila-categoria") || "todas";
  const platform = params.get("fila-formato") === "tiktok" ? "tiktok" : "instagram";
  const filtered = ordered.filter(p => (category === "todas" || p.category === category) && `${p.title} ${p.slug}`.toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR")));
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(totalPages, Math.max(1, Math.floor(Number(params.get("fila-pagina"))) || 1));
  const selected = ordered.find(p => p.slug === params.get("fila-artigo")) || ordered[0];
  const reelBatch = useQuery<{ slugs: string[] }>({ queryKey: ["social-reel-batch"], queryFn: async () => {
    const response = await fetch("/assets/social/reels/batch.json", { cache: "no-store" });
    if (!response.ok) throw new Error("O lote de vídeos ainda não foi entregue na Hostinger.");
    const batch = await response.json();
    if (!Array.isArray(batch.slugs)) throw new Error("Lote de vídeos inválido.");
    return batch;
  }, retry: false, staleTime: 60_000 });
  const reelAvailable = !!reelBatch.data?.slugs.includes(selected.slug);
  const reelUrl = `/assets/social/reels/${selected.slug}.mp4?audio=v2`;
  const downloadReel = async () => {
    try {
      const response = await fetch(reelUrl);
      if (!response.ok) throw new Error("Não foi possível baixar o vídeo. Aguarde a entrega do lote.");
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a"); link.href = url; link.download = `${selected.slug}.mp4`; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
    } catch (error) { toast({ title: error instanceof Error ? error.message : "Falha ao baixar vídeo", variant: "destructive" }); }
  };
  const artwork = useQuery({ queryKey: ["social-artwork", selected?.slug, platform, selected?.image, selected?.title], queryFn: () => makeArtwork(selected, platform), enabled: !!selected, staleTime: Infinity, gcTime: 5 * 60 * 1000, retry: false });
  const update = (values: Record<string, string>) => setParams(previous => {
    const next = new URLSearchParams(previous);
    Object.entries(values).forEach(([key, value]) => value ? next.set(key, value) : next.delete(key));
    return next;
  });
  const download = () => {
    if (!artwork.data) return;
    const link = document.createElement("a");
    link.href = artwork.data; link.download = `${selected.slug}-${platform}.jpg`; link.click();
  };
  const copyCaption = async () => {
    try { await navigator.clipboard.writeText(socialCaption(selected)); toast({ title: "Legenda copiada!" }); }
    catch { toast({ title: "Não foi possível copiar. Selecione o texto da legenda abaixo.", variant: "destructive" }); }
  };

  return <Card className="border-primary/30">
    <CardHeader>
      <CardTitle className="flex items-center gap-2 text-lg"><ListOrdered className="h-5 w-5 text-primary" />Fila de artigos</CardTitle>
      <p className="text-sm text-muted-foreground">Do mais antigo ao mais recente, com as capas originais do site. As artes de teste anteriores não entram nesta fila.</p>
    </CardHeader>
    <CardContent className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-lg border border-border p-3"><p className="text-xl font-bold text-primary">{ordered.length}</p><p className="text-xs text-muted-foreground">artigos na fila</p></div>
        <div className="rounded-lg border border-border p-3"><p className="text-xl font-bold">{Math.ceil(ordered.length / 2)} dias</p><p className="text-xs text-muted-foreground">a dois antigos por dia</p></div>
        <div className="rounded-lg border border-border p-3"><p className="text-lg font-bold">12:00 · 19:00</p><p className="text-xs text-muted-foreground">horário de Brasília</p></div>
        <div className="rounded-lg border border-border p-3"><p className="text-lg font-bold">TikTok manual</p><p className="text-xs text-muted-foreground">vídeo e legenda para baixar</p></div>
      </div>
      <div className="rounded-lg border border-border bg-muted/40 p-4 space-y-2 text-sm">
        <p className="flex items-center gap-2 font-semibold"><Instagram className="h-4 w-4" />Instagram — planejamento do acervo</p>
        <p className="text-muted-foreground">Os dias abaixo são uma previsão relativa ao início, não uma confirmação de envio. Consulte o quadro Automação do Instagram para os estados reais. TikTok permanece manual.</p>
        <p className="text-muted-foreground">Novos artigos têm prioridade após a confirmação das páginas e artes na Hostinger, com a automação ativa.</p>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <Input aria-label="Buscar na fila" placeholder="Buscar artigo na fila..." value={search} onChange={e => update({ "fila-busca": e.target.value, "fila-pagina": "1" })} />
        <Select value={category} onValueChange={value => update({ "fila-categoria": value, "fila-pagina": "1" })}>
          <SelectTrigger aria-label="Categoria da fila" className="sm:w-60"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="todas">Todas as categorias</SelectItem>{["ia", "invest", "geek", "otaku"].map(value => <SelectItem key={value} value={value}>{categoryLabel(value)}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">{filtered.length} artigos encontrados · ordem cronológica</p>
          {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(post => {
            const index = ordered.findIndex(p => p.slug === post.slug);
            const slot = plannedSlot(index);
            return <button key={post.id} onClick={() => update({ "fila-artigo": post.slug })} aria-pressed={post.slug === selected.slug} className={`w-full text-left rounded-lg border p-3 transition-colors ${post.slug === selected.slug ? "border-primary bg-primary/10" : "border-border bg-card"}`}>
              <div className="flex items-start gap-3">
                <span className="text-sm font-mono text-primary shrink-0">#{index + 1}</span>
                <div className="min-w-0 space-y-1"><p className="text-sm font-semibold">{post.title}</p><p className="text-xs text-muted-foreground">{categoryLabel(post.category)} · {dateLabel(post.date)}</p><p className="flex items-center gap-1 text-xs text-muted-foreground"><CalendarClock className="h-3 w-3" />Dia {slot.day} · {slot.time} · aguardando início</p></div>
              </div>
            </button>;
          })}
          {filtered.length === 0 && <p className="py-8 text-center text-muted-foreground">Nenhum artigo encontrado na fila.</p>}
          <div className="flex items-center justify-between pt-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => update({ "fila-pagina": String(page - 1) })}>Anterior</Button>
            <span className="text-xs text-muted-foreground">Página {page} de {totalPages}</span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => update({ "fila-pagina": String(page + 1) })}>Próxima</Button>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-4">
          <h3 className="font-semibold">Reel para Instagram e TikTok</h3>
          {reelBatch.isPending ? <p role="status">Consultando lote de vídeos...</p> : reelBatch.isError ? <p className="text-sm text-muted-foreground">{reelBatch.error.message} Na prévia, os arquivos publicados não ficam disponíveis automaticamente.</p> : reelAvailable ? <>
            <video key={selected.slug} controls preload="metadata" playsInline poster={`/assets/social/${selected.slug}-tiktok.jpg`} src={reelUrl} aria-label={`Reel: ${selected.title}`} className="max-h-[520px] w-full rounded-lg" />
            <p className="text-sm text-muted-foreground">1080 × 1920 · oito segundos · trilha com volume +40%, igual nas duas redes. Não acrescente música no TikTok se quiser manter o áudio igual.</p>
            <Button onClick={downloadReel}><Download className="h-4 w-4 mr-2" />Baixar vídeo MP4</Button>
          </> : <p className="text-sm text-muted-foreground">Este artigo não está no lote atual. Preparamos os próximos 40 pendentes e os novos após cada envio, com reposição diária.</p>}
          <h3 className="font-semibold">Arte de apoio</h3>
          <Select value={platform} onValueChange={value => update({ "fila-formato": value })}>
            <SelectTrigger aria-label="Formato da arte"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="instagram">Instagram · 1080 × 1350 (4:5)</SelectItem><SelectItem value="tiktok">TikTok manual · 1080 × 1920 (9:16)</SelectItem></SelectContent>
          </Select>
          <div className="min-h-32 flex items-center justify-center">
            {artwork.isPending && <p role="status" className="flex gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Preparando a arte...</p>}
            {artwork.isError && <div role="alert" className="space-y-2 text-sm"><p>{artwork.error.message}</p><Button variant="outline" onClick={() => artwork.refetch()}>Tentar preparar novamente</Button></div>}
            {artwork.data && <img src={artwork.data} alt={`Arte ${platform === "instagram" ? "Instagram" : "TikTok"}: ${selected.title}`} className="max-h-[520px] max-w-full rounded-lg object-contain" />}
          </div>
          <div className="flex flex-wrap gap-2"><Button onClick={download} disabled={!artwork.data}><Download className="h-4 w-4 mr-2" />Baixar arte JPG</Button><Button variant="outline" onClick={copyCaption}><Copy className="h-4 w-4 mr-2" />Copiar legenda</Button></div>
          <Badge variant="outline">Capa original · sem geração por IA</Badge>
          <div className="space-y-2"><p className="text-sm font-semibold">Legenda base</p><p className="whitespace-pre-wrap text-sm text-muted-foreground break-words">{socialCaption(selected)}</p></div>
        </div>
      </div>
    </CardContent>
  </Card>;
}
