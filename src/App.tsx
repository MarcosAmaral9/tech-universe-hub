import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import OfflineGuard from "@/components/OfflineGuard";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider } from "@/contexts/AuthContext";
import Layout from "@/components/Layout";
import ScrollToTop from "@/components/ScrollToTop";
import PWAUpdatePrompt from "@/components/PWAUpdatePrompt";
import CommentSyncToast from "@/components/CommentSyncToast";
import Index from "./pages/Index";
import CookieConsent from "./components/CookieConsent";
import { lazy, Suspense, useEffect } from "react";
 
// Apply saved font size on app load
const FONT_SIZE_KEY = "viciocode_font_size";
const savedFontSize = localStorage.getItem(FONT_SIZE_KEY);
if (savedFontSize) {
  document.documentElement.classList.add(`font-${savedFontSize}`);
}
 
// ── Limpeza de caches de widget obsoletos (migração para cache de servidor) ──
// Remove todas as versões antigas de cache de widget do localStorage
// O cache agora é centralizado no MySQL do servidor
const _oldWidgetKeys = [
  "b3_stock_cache", "b3_stock_cache_v2", "b3_stock_cache_v3",
  "crypto_cache", "crypto_cache_v2", "crypto_cache_v3",
  "exchange_rates_cache", "exchange_rates_cache_v2", "exchange_rates_cache_v3",
  "viciocode_cache_version",
];
_oldWidgetKeys.forEach((k) => localStorage.removeItem(k));
// ────────────────────────────────────────────────────────────────────────────
 
// Apply saved accent color on app load
const ACCENT_COLOR_KEY = "viciocode_accent_color";
const accentColorMap: Record<string, string> = {
  cyan: "187 85% 43%",
  purple: "270 70% 55%",
  green: "142 70% 45%",
  orange: "25 95% 55%",
  pink: "330 80% 60%",
  blue: "220 90% 55%",
};
const savedAccent = localStorage.getItem(ACCENT_COLOR_KEY);
if (savedAccent && accentColorMap[savedAccent]) {
  document.documentElement.style.setProperty("--primary", accentColorMap[savedAccent]);
  document.documentElement.style.setProperty("--ring", accentColorMap[savedAccent]);
}
 
// Lazy-loaded pages — only downloaded when user navigates to them
const NotFound = lazy(() => import("./pages/NotFound"));
const OtakuPage = lazy(() => import("./pages/OtakuPage"));
const IAPage = lazy(() => import("./pages/IAPage"));
const InvestimentosPage = lazy(() => import("./pages/InvestimentosPage"));
const GeekPage = lazy(() => import("./pages/GeekPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const ContentPolicyPage = lazy(() => import("./pages/ContentPolicyPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const InstallPage = lazy(() => import("./pages/InstallPage"));
const ArchivePage = lazy(() => import("./pages/ArchivePage"));
const AdvertisingPolicyPage = lazy(() => import("./pages/AdvertisingPolicyPage"));
const AuthorPage = lazy(() => import("./pages/AuthorPage"));
const TagPage = lazy(() => import("./pages/TagPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const OfflineSettingsPage = lazy(() => import("./pages/OfflineSettingsPage"));
const CotacoesPage = lazy(() => import("./pages/CotacoesPage"));
const HistoricoCotacoesPage = lazy(() => import("./pages/HistoricoCotacoesPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const PublicProfilePage = lazy(() => import("./pages/PublicProfilePage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const GoogleAuthCallback = lazy(() => import("./pages/GoogleAuthCallback"));
 
// Lazy-loaded posts
 
const DiferencaMangasManhuas = lazy(() => import("./pages/posts/DiferencaMangasManhuas"));
const DiferenciarManhuasManhwas = lazy(() => import("./pages/posts/DiferenciarManhuasManhwas"));
const MelhoresManhwasSistema = lazy(() => import("./pages/posts/MelhoresManhwasSistema"));
const IATransformandoDublagem = lazy(() => import("./pages/posts/IATransformandoDublagem"));
const IARemasterizacaoJogos = lazy(() => import("./pages/posts/IARemasterizacaoJogos"));
const InvestirEmTecnologia2026 = lazy(() => import("./pages/posts/InvestirEmTecnologia2026"));
const TesouroDireto2026 = lazy(() => import("./pages/posts/TesouroDireto2026"));
const RendaPassiva2026 = lazy(() => import("./pages/posts/RendaPassiva2026"));
const CarteiraIniciantes2026 = lazy(() => import("./pages/posts/CarteiraIniciantes2026"));
const BitcoinCripto2026 = lazy(() => import("./pages/posts/BitcoinCripto2026"));
const IRPF2026 = lazy(() => import("./pages/posts/IRPF2026"));
const IAMercadoFinanceiro2026 = lazy(() => import("./pages/posts/IAMercadoFinanceiro2026"));
const EducacaoFinanceira3Baldes = lazy(() => import("./pages/posts/EducacaoFinanceira3Baldes"));
const FIIs2026 = lazy(() => import("./pages/posts/FIIs2026"));
const SairDasDividas2026 = lazy(() => import("./pages/posts/SairDasDividas2026"));
const PlanejamentoFinanceiro2026 = lazy(() => import("./pages/posts/PlanejamentoFinanceiro2026"));
const CalculadorasFinanceiras = lazy(() => import("./pages/posts/CalculadorasFinanceiras"));
const VikingsLegadoRagnar = lazy(() => import("./pages/posts/VikingsLegadoRagnar"));
const HellLetLooseSimulador = lazy(() => import("./pages/posts/HellLetLooseSimulador"));
const Avatar2009Tecnologia = lazy(() => import("./pages/posts/Avatar2009Tecnologia"));
const AvatarCaminhoDaAgua = lazy(() => import("./pages/posts/AvatarCaminhoDaAgua"));
const Avatar3FogoECinzas = lazy(() => import("./pages/posts/Avatar3FogoECinzas"));
const AvatarFrontiersOfPandora = lazy(() => import("./pages/posts/AvatarFrontiersOfPandora"));
const AvatarPortal = lazy(() => import("./pages/posts/AvatarPortal"));
const AssassinsCreedPortal = lazy(() => import("./pages/posts/AssassinsCreedPortal"));
const ACValhalla = lazy(() => import("./pages/posts/ACValhalla"));
const ACShadows = lazy(() => import("./pages/posts/ACShadows"));
const ACOdyssey = lazy(() => import("./pages/posts/ACOdyssey"));
const ACBlackFlag = lazy(() => import("./pages/posts/ACBlackFlag"));
const ACOrigins = lazy(() => import("./pages/posts/ACOrigins"));
const ACMirage = lazy(() => import("./pages/posts/ACMirage"));
const AC3Remastered  = lazy(() => import("./pages/posts/AC3Remastered"));
const AC1Altair      = lazy(() => import("./pages/posts/AC1Altair"));
const AC2Ezio        = lazy(() => import("./pages/posts/AC2Ezio"));
const ACBrotherhood  = lazy(() => import("./pages/posts/ACBrotherhood"));
const ACRevelations  = lazy(() => import("./pages/posts/ACRevelations"));
const SoloLeveling      = lazy(() => import("./pages/posts/SoloLeveling"));
const Tsukimichi        = lazy(() => import("./pages/posts/Tsukimichi"));
const MugenGacha        = lazy(() => import("./pages/posts/MugenGacha"));
const KizokuTensei      = lazy(() => import("./pages/posts/KizokuTensei"));
const HellMode          = lazy(() => import("./pages/posts/HellMode"));
const IsekaiNonbiriNouka = lazy(() => import("./pages/posts/IsekaiNonbiriNouka"));
const MaousamaRetry     = lazy(() => import("./pages/posts/MaousamaRetry"));
const OkirakuRyoushu    = lazy(() => import("./pages/posts/OkirakuRyoushu"));
const ACSyndicate = lazy(() => import("./pages/posts/ACSyndicate"));
const ACUnity = lazy(() => import("./pages/posts/ACUnity"));
const ACRogue = lazy(() => import("./pages/posts/ACRogue"));
const ACRanking2026 = lazy(() => import("./pages/posts/ACRanking2026"));
const ChatGPTvsGeminiClaude2026 = lazy(() => import("./pages/posts/ChatGPTvsGeminiClaude2026"));
const IAGanharDinheiro2026 = lazy(() => import("./pages/posts/IAGanharDinheiro2026"));
const IATrabalho2026 = lazy(() => import("./pages/posts/IATrabalho2026"));
const AppsIAProdutividade2026 = lazy(() => import("./pages/posts/AppsIAProdutividade2026"));
const IAGenerativaIniciantes2026 = lazy(() => import("./pages/posts/IAGenerativaIniciantes2026"));
const DeepfakesIA2026 = lazy(() => import("./pages/posts/DeepfakesIA2026"));
const IAEducacao2026 = lazy(() => import("./pages/posts/IAEducacao2026"));
const AgentesIA2026 = lazy(() => import("./pages/posts/AgentesIA2026"));
const IASaude2026 = lazy(() => import("./pages/posts/IASaude2026"));
const RegulamentacaoIA2026 = lazy(() => import("./pages/posts/RegulamentacaoIA2026"));
const AnimesAguardados2026 = lazy(() => import("./pages/posts/AnimesAguardados2026"));
const GuiaCosplay2026 = lazy(() => import("./pages/posts/GuiaCosplay2026"));
const MangaVsAnime2026 = lazy(() => import("./pages/posts/MangaVsAnime2026"));
const CulturaOtakuBrasil2026 = lazy(() => import("./pages/posts/CulturaOtakuBrasil2026"));
const JogosAnime2026 = lazy(() => import("./pages/posts/JogosAnime2026"));
const AprenderJaponesAnime2026 = lazy(() => import("./pages/posts/AprenderJaponesAnime2026"));
const Isekai2026 = lazy(() => import("./pages/posts/Isekai2026"));
const MerchandisingOtaku2026 = lazy(() => import("./pages/posts/MerchandisingOtaku2026"));
const MelhoresMangas2026 = lazy(() => import("./pages/posts/MelhoresMangas2026"));
const SaudeMentalOtaku2026 = lazy(() => import("./pages/posts/SaudeMentalOtaku2026"));
const IACriatividade2026 = lazy(() => import("./pages/posts/IACriatividade2026"));
const IAPrivacidadeDados2026 = lazy(() => import("./pages/posts/IAPrivacidadeDados2026"));
const ETFs2026 = lazy(() => import("./pages/posts/ETFs2026"));
const EconomiaDomestica2026 = lazy(() => import("./pages/posts/EconomiaDomestica2026"));
// ── 17 Mar 2026 ──────────────────────────────────────────────────────────────
const CDB2026Guia            = lazy(() => import("./pages/posts/CDB2026Guia"));
const PrevidenciaPrivada2026 = lazy(() => import("./pages/posts/PrevidenciaPrivada2026"));
const IACodigo2026           = lazy(() => import("./pages/posts/IACodigo2026"));
const ModelosIAOpenSource2026= lazy(() => import("./pages/posts/ModelosIAOpenSource2026"));
const BaldursGate3Review2026 = lazy(() => import("./pages/posts/BaldursGate3Review2026"));
const DragonAgeVeilguard2026 = lazy(() => import("./pages/posts/DragonAgeVeilguard2026"));
const DemonSlayerHashira2026 = lazy(() => import("./pages/posts/DemonSlayerHashira2026"));
const OnePieceFinalSaga2026  = lazy(() => import("./pages/posts/OnePieceFinalSaga2026"));
const CrimsonDesertPortal = lazy(() => import("./pages/posts/CrimsonDesertPortal"));
const CrimsonDesertGuiaCompleto = lazy(() => import("./pages/posts/CrimsonDesertGuiaCompleto"));
const CrimsonDesertPersonagens = lazy(() => import("./pages/posts/CrimsonDesertPersonagens"));
const CrimsonDesertPatches = lazy(() => import("./pages/posts/CrimsonDesertPatches"));
const CrimsonDesertVendasReview = lazy(() => import("./pages/posts/CrimsonDesertVendasReview"));
const CrimsonDesertCombate = lazy(() => import("./pages/posts/CrimsonDesertCombate"));
const CrimsonDesertReview = lazy(() => import("./pages/posts/CrimsonDesertReview"));
const CrimsonDesertBuilds = lazy(() => import("./pages/posts/CrimsonDesertBuilds"));
const CrimsonDesertMapa     = lazy(() => import("./pages/posts/CrimsonDesertMapa"));
const CrimsonDesertBosses      = lazy(() => import("./pages/posts/CrimsonDesertBosses"));
const CrimsonDesertIniciantes  = lazy(() => import("./pages/posts/CrimsonDesertIniciantes"));
const CrimsonDesertEquipamentos = lazy(() => import("./pages/posts/CrimsonDesertEquipamentos"));
const TensuraGuiaCompleto   = lazy(() => import("./pages/posts/TensuraGuiaCompleto"));
const TensuraPersonagens    = lazy(() => import("./pages/posts/TensuraPersonagens"));
const TensuraPortal         = lazy(() => import("./pages/posts/TensuraPortal"));
const OverlordGuiaCompleto  = lazy(() => import("./pages/posts/OverlordGuiaCompleto"));
const OverlordPersonagens   = lazy(() => import("./pages/posts/OverlordPersonagens"));
const OverlordPortal        = lazy(() => import("./pages/posts/OverlordPortal"));
const SocialPanelPage = lazy(() => import("./pages/SocialPanelPage"));
// 22 Mar 2026 — Finanças
const SelicComecaCair2026    = lazy(() => import("./pages/posts/SelicComecaCair2026"));
const Bitcoin2026ValeComprar = lazy(() => import("./pages/posts/Bitcoin2026ValeComprar"));
const IAFinancasPessoais2026 = lazy(() => import("./pages/posts/IAFinancasPessoais2026"));
const FIIs2026AindaVale      = lazy(() => import("./pages/posts/FIIs2026AindaVale"));
// 27 Mar 2026 — Finanças
const PoupancaVsCDBTesouro2026 = lazy(() => import("./pages/posts/PoupancaVsCDBTesouro2026"));
const ReservaEmergencia2026    = lazy(() => import("./pages/posts/ReservaEmergencia2026"));
// 28 Mar 2026 — IA
const IACiberseguranca2026     = lazy(() => import("./pages/posts/IACiberseguranca2026"));
const PromptEngineering2026    = lazy(() => import("./pages/posts/PromptEngineering2026"));
// 03 Abr 2026
const Gemini25ProVsGPT4o        = lazy(() => import("./pages/posts/Gemini25ProVsGPT4o"));
const IABrasilAdocao2026       = lazy(() => import("./pages/posts/IABrasilAdocao2026"));
const InflacaoProtegerInvestimentos2026 = lazy(() => import("./pages/posts/InflacaoProtegerInvestimentos2026"));
const FIIsDefensivosAbril2026  = lazy(() => import("./pages/posts/FIIsDefensivosAbril2026"));
// 04 Abr 2026 — Geek + Otaku
const LancamentosGamesAbril2026 = lazy(() => import("./pages/posts/LancamentosGamesAbril2026"));
const AbsoluteBatmanGame2026    = lazy(() => import("./pages/posts/AbsoluteBatmanGame2026"));
const ReZeroTemporada4          = lazy(() => import("./pages/posts/ReZeroTemporada4"));
const TemporadaAnimesAbril2026  = lazy(() => import("./pages/posts/TemporadaAnimesAbril2026"));
// 09 Abr 2026 — Finanças
const GuerraIraPetrobras2026 = lazy(() => import("./pages/posts/GuerraIraPetrobras2026"));
// 11 Abr 2026
const ClaudeOpusVsSonnet2026 = lazy(() => import("./pages/posts/ClaudeOpusVsSonnet2026"));
const NegocioOnlineIA2026 = lazy(() => import("./pages/posts/NegocioOnlineIA2026"));
const ETFsB3Guia2026 = lazy(() => import("./pages/posts/ETFsB3Guia2026"));
const CortarGastos2026 = lazy(() => import("./pages/posts/CortarGastos2026"));
const NintendoSwitch2Guia2026 = lazy(() => import("./pages/posts/NintendoSwitch2Guia2026"));
const GTAVI2026 = lazy(() => import("./pages/posts/GTAVI2026"));
const JujutsuKaisenGuia2026 = lazy(() => import("./pages/posts/JujutsuKaisenGuia2026"));
const OpenAiFinanciamento2026      = lazy(() => import("./pages/posts/OpenAiFinanciamento2026"));
const Gemini25ProVsClaude2026      = lazy(() => import("./pages/posts/Gemini25ProVsClaude2026"));
const OuroMaximaHistorica2026      = lazy(() => import("./pages/posts/OuroMaximaHistorica2026"));
const AcoesBrasileirasBaratas2026  = lazy(() => import("./pages/posts/AcoesBrasileirasBaratas2026"));
const NintendoSwitch2Completo2026  = lazy(() => import("./pages/posts/NintendoSwitch2Completo2026"));
const ZeldaOcarinaRemake2026       = lazy(() => import("./pages/posts/ZeldaOcarinaRemake2026"));
const NarutoEspeciais2026          = lazy(() => import("./pages/posts/NarutoEspeciais2026"));
const BigThree2026                 = lazy(() => import("./pages/posts/BigThree2026"));
// ── 13 Abr 2026 ──────────────────────────────────────────────────────────────
const AgentesIAAutonomos2026       = lazy(() => import("./pages/posts/AgentesIAAutonomos2026"));
const IATrabalho2026Impacto        = lazy(() => import("./pages/posts/IATrabalho2026Impacto"));
const IbovespaRecordeSelic2026     = lazy(() => import("./pages/posts/IbovespaRecordeSelic2026"));
const TesouroPrefixadoVsIPCA2026   = lazy(() => import("./pages/posts/TesouroPrefixadoVsIPCA2026"));
const NovaTabelaIR2026             = lazy(() => import("./pages/posts/NovaTabelaIR2026"));
const BoletimFocusJulho2026        = lazy(() => import("./pages/posts/BoletimFocusJulho2026"));
const ElonMuskTrilionario2026      = lazy(() => import("./pages/posts/ElonMuskTrilionario2026"));
const RecuperacaoJudicialEmpresas2026 = lazy(() => import("./pages/posts/RecuperacaoJudicialEmpresas2026"));
const AvancoRobotica2026 = lazy(() => import("./pages/posts/AvancoRobotica2026"));
const RobosChina2026 = lazy(() => import("./pages/posts/RobosChina2026"));
const ZooxCarrosSemMotoristaAmazon2026 = lazy(() => import("./pages/posts/ZooxCarrosSemMotoristaAmazon2026"));
const PonyAiComboiosCaminhoes2026 = lazy(() => import("./pages/posts/PonyAiComboiosCaminhoes2026"));
const MinidramasIARedesSociais2026 = lazy(() => import("./pages/posts/MinidramasIARedesSociais2026"));
const DiscordBrasilSuspensao2026 = lazy(() => import("./pages/posts/DiscordBrasilSuspensao2026"));
const PragmataCapcom2026           = lazy(() => import("./pages/posts/PragmataCapcom2026"));
const SarosPS52026                 = lazy(() => import("./pages/posts/SarosPS52026"));
const OnePieceElbaf2026            = lazy(() => import("./pages/posts/OnePieceElbaf2026"));
const SpringSeasonAnimes2026       = lazy(() => import("./pages/posts/SpringSeasonAnimes2026"));
// ── 20 Abr 2026 ───────────────────────────────────────────────────────
const McpProtocol2026           = lazy(() => import("./pages/posts/McpProtocol2026"));
const ClaudeCoworkSaas2026      = lazy(() => import("./pages/posts/ClaudeCoworkSaas2026"));
const CopomAbril2026            = lazy(() => import("./pages/posts/CopomAbril2026"));
const DolarQueda2026            = lazy(() => import("./pages/posts/DolarQueda2026"));
const DiabloLordOfHatred2026    = lazy(() => import("./pages/posts/DiabloLordOfHatred2026"));
const GtaViNovembro2026         = lazy(() => import("./pages/posts/GtaViNovembro2026"));
const JJKTemporada42026         = lazy(() => import("./pages/posts/JJKTemporada42026"));
const FreierenTemporada32026    = lazy(() => import("./pages/posts/FreierenTemporada32026"));
// ── 30 Abr 2026 ───────────────────────────────────────────────────────
const AnthropicMythosGoogle2026      = lazy(() => import("./pages/posts/AnthropicMythosGoogle2026"));
const MagnificentSevenResultados2026 = lazy(() => import("./pages/posts/MagnificentSevenResultados2026"));
const OfflineReaderPage = lazy(() => import("./pages/OfflineReaderPage"));
const SuperMarioGalaxyMovie2026      = lazy(() => import("./pages/posts/SuperMarioGalaxyMovie2026"));
const DragonBallBeerus2026           = lazy(() => import("./pages/posts/DragonBallBeerus2026"));
// ── 04 Mai 2026 (Finanças G1) ─────────────────────────────────────────
const PnadDesempregoMarco2026        = lazy(() => import("./pages/posts/PnadDesempregoMarco2026"));
const CopomSelic145Maio2026          = lazy(() => import("./pages/posts/CopomSelic145Maio2026"));
const PetroleoBrent125Ormuz2026      = lazy(() => import("./pages/posts/PetroleoBrent125Ormuz2026"));
// ── Páginas dedicadas das regiões de Pywel (Crimson Desert) ──
const PailunePage              = lazy(() => import("./pages/regions/PailunePage"));
const HernandPage              = lazy(() => import("./pages/regions/HernandPage"));
const DemenissPage             = lazy(() => import("./pages/regions/DemenissPage"));
const DelesyiaPage             = lazy(() => import("./pages/regions/DelesyiaPage"));
const CrimsonDesertRegionPage  = lazy(() => import("./pages/regions/CrimsonDesertRegionPage"));
// ── 04 Mai 2026 ───────────────────────────────────────────────────────
const GptTrabalhadorDigital2026    = lazy(() => import("./pages/posts/GptTrabalhadorDigital2026"));
const BerkshireAbelMeeting2026     = lazy(() => import("./pages/posts/BerkshireAbelMeeting2026"));
const EldenRingNightreign2026      = lazy(() => import("./pages/posts/EldenRingNightreign2026"));
const KaijuNo8Temporada22026       = lazy(() => import("./pages/posts/KaijuNo8Temporada22026"));
// ── 28 Mai 2026 IA e Otaku ───────────────────────────────────────────────────────
const DolaAI2026                     = lazy(() => import("./pages/posts/DolaAI2026"));
const Seedance20IA2026               = lazy(() => import("./pages/posts/Seedance20IA2026"));
const ReMonster2026                  = lazy(() => import("./pages/posts/ReMonster2026"));
const IsekaiMokushirokuMynoghra2026  = lazy(() => import("./pages/posts/IsekaiMokushirokuMynoghra2026"));
const SunoAIMusica2026               = lazy(() => import("./pages/posts/SunoAIMusica2026"));
const LciLca2026Guia                 = lazy(() => import("./pages/posts/LciLca2026Guia"));
const AcoesDividendos2026            = lazy(() => import("./pages/posts/AcoesDividendos2026"));
const BDR2026Guia                    = lazy(() => import("./pages/posts/BDR2026Guia"));
const BlackMythWukongGuia2024        = lazy(() => import("./pages/posts/BlackMythWukongGuia2024"));
const KingdomComeDeliverance2Guia2025 = lazy(() => import("./pages/posts/KingdomComeDeliverance2Guia2025"));
const MonsterHunterWildsGuia2025     = lazy(() => import("./pages/posts/MonsterHunterWildsGuia2025"));
const AstroBotGuiaGoty2024           = lazy(() => import("./pages/posts/AstroBotGuiaGoty2024"));
const IndianaJonesGreatCircleGuia2024 = lazy(() => import("./pages/posts/IndianaJonesGreatCircleGuia2024"));
const GhostOfTsushimaGuia            = lazy(() => import("./pages/posts/GhostOfTsushimaGuia"));
const DebenturesCriCra2026           = lazy(() => import("./pages/posts/DebenturesCriCra2026"));
const DeclararFiiIR2026              = lazy(() => import("./pages/posts/DeclararFiiIR2026"));
const FundosMultimercado2026         = lazy(() => import("./pages/posts/FundosMultimercado2026"));
const AnimeVerao2026                 = lazy(() => import("./pages/posts/AnimeVerao2026"));
const AnimeVerao2026DiasSemana       = lazy(() => import("./pages/posts/AnimeVerao2026DiasSemana"));
const GhostOfYoteiGuia               = lazy(() => import("./pages/posts/GhostOfYoteiGuia"));
const Helldivers2Guia2024            = lazy(() => import("./pages/posts/Helldivers2Guia2024"));
const HellLetLooseVietnamMapas2026   = lazy(() => import("./pages/posts/HellLetLooseVietnamMapas2026"));
const HellLetLooseVietnamArmas2026   = lazy(() => import("./pages/posts/HellLetLooseVietnamArmas2026"));
const CriarAgentesIaGuia2026         = lazy(() => import("./pages/posts/CriarAgentesIaGuia2026"));
const IABrasilPoliticasEmpresas2026  = lazy(() => import("./pages/posts/IABrasilPoliticasEmpresas2026"));
const IAFilmesSeries2026  = lazy(() => import("./pages/posts/IAFilmesSeries2026"));
const IAJogosIndustria2026  = lazy(() => import("./pages/posts/IAJogosIndustria2026"));
const IAmTheFatedVillainGuia2026  = lazy(() => import("./pages/posts/IAmTheFatedVillainGuia2026"));
const CityLordLiuFengGuia2026  = lazy(() => import("./pages/posts/CityLordLiuFengGuia2026"));
const FallWithEmperorLarcyGuia2026 = lazy(() => import("./pages/posts/FallWithEmperorLarcyGuia2026"));
const CotacoesCriptoHistoria2026 = lazy(() => import("./pages/posts/CotacoesCriptoHistoria2026"));
const MelhoresIAsImagensVideos2026 = lazy(() => import("./pages/posts/MelhoresIAsImagensVideos2026"));
const N8nWhatsAppAgenciaViagens2026 = lazy(() => import("./pages/posts/N8nWhatsAppAgenciaViagens2026"));
const InvestimentosExteriorIR2026 = lazy(() => import("./pages/posts/InvestimentosExteriorIR2026"));
const TheGreatestEstateDeveloperGuia2026 = lazy(() => import("./pages/posts/TheGreatestEstateDeveloperGuia2026"));
const ManorLordsGuia2026 = lazy(() => import("./pages/posts/ManorLordsGuia2026"));
const MinhaProximaVidaComoVila2026 = lazy(() => import("./pages/posts/MinhaProximaVidaComoVila2026"));
const TenseiShitaraKenDeshita2026 = lazy(() => import("./pages/posts/TenseiShitaraKenDeshita2026"));
const HowNotToSummonDemonLord2026 = lazy(() => import("./pages/posts/HowNotToSummonDemonLord2026"));
const ReleaseThatWitch2026 = lazy(() => import("./pages/posts/ReleaseThatWitch2026"));
const StarWarsGuerraDosClonesGuia2026 = lazy(() => import("./pages/posts/StarWarsGuerraDosClonesGuia2026"));
const PorVocePursuitOfJadeGuia2026 = lazy(() => import("./pages/posts/PorVocePursuitOfJadeGuia2026"));
const InfluenciaChinaBrasil2026 = lazy(() => import("./pages/posts/InfluenciaChinaBrasil2026"));
const ANoivaDaPresilhaDouradaGuia2026 = lazy(() => import("./pages/posts/ANoivaDaPresilhaDouradaGuia2026"));
const TodoMundoOdeiaOChrisGuia2026 = lazy(() => import("./pages/posts/TodoMundoOdeiaOChrisGuia2026"));
const TheLastKingdomGuia2026 = lazy(() => import("./pages/posts/TheLastKingdomGuia2026"));
const PeakyBlindersGuia2026 = lazy(() => import("./pages/posts/PeakyBlindersGuia2026"));
const PlataformasVariasIAs2026 = lazy(() => import("./pages/posts/PlataformasVariasIAs2026"));
const NanoBananaGuia2026 = lazy(() => import("./pages/posts/NanoBananaGuia2026"));
const IAForaDeControleCasosReais2026 = lazy(() => import("./pages/posts/IAForaDeControleCasosReais2026"));
const DrexTokenizacao2026 = lazy(() => import("./pages/posts/DrexTokenizacao2026"));
const CarrosCombustaoEletricosChineses2026 = lazy(() => import("./pages/posts/CarrosCombustaoEletricosChineses2026"));
const StarWarsOutlawsGuia2026 = lazy(() => import("./pages/posts/StarWarsOutlawsGuia2026"));
const FinanciarOuAlugar2026 = lazy(() => import("./pages/posts/FinanciarOuAlugar2026"));
const TenseiKizokuKanteiSkill2026 = lazy(() => import("./pages/posts/TenseiKizokuKanteiSkill2026"));
const SoloLevelingAnimeGuia2026 = lazy(() => import("./pages/posts/SoloLevelingAnimeGuia2026"));
const MandateOrderGuia2026 = lazy(() => import("./pages/posts/MandateOrderGuia2026"));
const MedievalDynastyGuia2026 = lazy(() => import("./pages/posts/MedievalDynastyGuia2026"));
const UbtechU1RoboCompanhia2026 = lazy(() => import("./pages/posts/UbtechU1RoboCompanhia2026"));
const AcoesCrescimentoVsDividendos2026 = lazy(() => import("./pages/posts/AcoesCrescimentoVsDividendos2026"));
const CambioDolarProtecao2026        = lazy(() => import("./pages/posts/CambioDolarProtecao2026"));
const ComoEscolherPrevidencia2026    = lazy(() => import("./pages/posts/ComoEscolherPrevidencia2026"));
const ConsorcioInvestimento2026      = lazy(() => import("./pages/posts/ConsorcioInvestimento2026"));
const SilentHill2RemakeGuia2024      = lazy(() => import("./pages/posts/SilentHill2RemakeGuia2024"));
const MetaphorReFantazioGuia2024     = lazy(() => import("./pages/posts/MetaphorReFantazioGuia2024"));
const FinalFantasyVIIRebirthGuia2024 = lazy(() => import("./pages/posts/FinalFantasyVIIRebirthGuia2024"));
const DragonsDogma2Guia2024          = lazy(() => import("./pages/posts/DragonsDogma2Guia2024"));
const BalatroGuia2024                = lazy(() => import("./pages/posts/BalatroGuia2024"));
const VibeCoding2026                 = lazy(() => import("./pages/posts/VibeCoding2026"));
const PerplexityAI2026               = lazy(() => import("./pages/posts/PerplexityAI2026"));
const Grok3XAI2026                   = lazy(() => import("./pages/posts/Grok3XAI2026"));
const MushokuTenseiT32026            = lazy(() => import("./pages/posts/MushokuTenseiT32026"));
const BleachTYBWParte4               = lazy(() => import("./pages/posts/BleachTYBWParte4"));
const YoujoSenkiT22026               = lazy(() => import("./pages/posts/YoujoSenkiT22026"));
const BannerlordPortal               = lazy(() => import("./pages/posts/BannerlordPortal"));
const BannerlordGuiaCompleto         = lazy(() => import("./pages/posts/BannerlordGuiaCompleto"));
const BannerlordCulturasReinos       = lazy(() => import("./pages/posts/BannerlordCulturasReinos"));
const BannerlordArvoresTropas        = lazy(() => import("./pages/posts/BannerlordArvoresTropas"));
const BannerlordMelhoresTropas       = lazy(() => import("./pages/posts/BannerlordMelhoresTropas"));
const BannerlordTerritoriosFaccoes   = lazy(() => import("./pages/posts/BannerlordTerritoriosFaccoes"));
const BannerlordWarSailsExpansao     = lazy(() => import("./pages/posts/BannerlordWarSailsExpansao"));
const BannerlordModsEssenciais       = lazy(() => import("./pages/posts/BannerlordModsEssenciais"));
const StarWarsPortal = lazy(() => import("./pages/posts/StarWarsPortal"));
const GtaViPortal                    = lazy(() => import("./pages/posts/GtaViPortal"));
const GtaViPreVendaEdicoes2026       = lazy(() => import("./pages/posts/GtaViPreVendaEdicoes2026"));
const GtaViPrecosBrasilDolar2026     = lazy(() => import("./pages/posts/GtaViPrecosBrasilDolar2026"));
const GtaViPlataformasRequisitos2026 = lazy(() => import("./pages/posts/GtaViPlataformasRequisitos2026"));
const GtaViMecanicasGameplay2026     = lazy(() => import("./pages/posts/GtaViMecanicasGameplay2026"));
const GtaViTrailersMarketing2026     = lazy(() => import("./pages/posts/GtaViTrailersMarketing2026"));
const GtaViMapaLeonida2026           = lazy(() => import("./pages/posts/GtaViMapaLeonida2026"));
const Gemini37FlashBusca2026         = lazy(() => import("./pages/posts/Gemini37FlashBusca2026"));
const Selic14OndeInvestir2026        = lazy(() => import("./pages/posts/Selic14OndeInvestir2026"));
const Gamescom2026OQueEsperar        = lazy(() => import("./pages/posts/Gamescom2026OQueEsperar"));
const AnimesOutono2026Estreias       = lazy(() => import("./pages/posts/AnimesOutono2026Estreias"));
const HistoriaInteligenciaArtificial2026 = lazy(() => import("./pages/posts/HistoriaInteligenciaArtificial2026"));
const GlossarioIATermosProfissoes2026 = lazy(() => import("./pages/posts/GlossarioIATermosProfissoes2026"));
 
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      refetchOnWindowFocus: false,
    },
  },
});
 
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[40vh]">
    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);
 
const App = () => (
  <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <CookieConsent />
          <PWAUpdatePrompt />
          <CommentSyncToast />
          <Layout>
            <Suspense fallback={<PageLoader />}>
              <OfflineGuard />
          <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/otaku" element={<OtakuPage />} />
                <Route path="/ia" element={<IAPage />} />
                <Route path="/financas" element={<InvestimentosPage />} />
                <Route path="/arquivo" element={<ArchivePage />} />
                <Route path="/tag/:slug" element={<TagPage />} />
                <Route path="/cotacoes" element={<CotacoesPage />} />
                <Route path="/historico-cotacoes" element={<HistoricoCotacoesPage />} />
                <Route path="/entrar" element={<AuthPage />} />
                <Route path="/auth/google" element={<GoogleAuthCallback />} />
                <Route path="/perfil/:id" element={<PublicProfilePage />} />
                <Route path="/redefinir-senha" element={<ResetPasswordPage />} />
                <Route path="/geek" element={<GeekPage />} />
                {/* Portals */}
                <Route path="/geek/avatar" element={<AvatarPortal />} />
                <Route path="/otaku/tensura" element={<TensuraPortal />} />
                <Route path="/otaku/overlord" element={<OverlordPortal />} />
                <Route path="/geek/assassins-creed" element={<AssassinsCreedPortal />} />
                <Route path="/geek/crimson-desert" element={<CrimsonDesertPortal />} />
                <Route path="/geek/star-wars" element={<StarWarsPortal />} />
                <Route path="/geek/bannerlord" element={<BannerlordPortal />} />
                <Route path="/post/bannerlord-guia-completo-2026" element={<BannerlordGuiaCompleto />} />
                <Route path="/post/bannerlord-culturas-reinos-calradia-2026" element={<BannerlordCulturasReinos />} />
                <Route path="/post/bannerlord-arvores-tropas-completo-2026" element={<BannerlordArvoresTropas />} />
                <Route path="/post/bannerlord-melhores-tropas-tier-list-2026" element={<BannerlordMelhoresTropas />} />
                <Route path="/post/bannerlord-territorios-faccoes-calradia-2026" element={<BannerlordTerritoriosFaccoes />} />
                <Route path="/post/bannerlord-war-sails-expansao-2026" element={<BannerlordWarSailsExpansao />} />
                <Route path="/post/bannerlord-mods-essenciais-2026" element={<BannerlordModsEssenciais />} />
                <Route path="/geek/gta-vi" element={<Suspense fallback={<PageLoader />}><GtaViPortal /></Suspense>} />
                <Route path="/post/gta-vi-pre-venda-edicoes-2026" element={<Suspense fallback={<PageLoader />}><GtaViPreVendaEdicoes2026 /></Suspense>} />
                <Route path="/post/gta-vi-precos-brasil-dolar-real-2026" element={<Suspense fallback={<PageLoader />}><GtaViPrecosBrasilDolar2026 /></Suspense>} />
                <Route path="/post/gta-vi-plataformas-requisitos-2026" element={<Suspense fallback={<PageLoader />}><GtaViPlataformasRequisitos2026 /></Suspense>} />
                <Route path="/post/gta-vi-mecanicas-gameplay-2026" element={<Suspense fallback={<PageLoader />}><GtaViMecanicasGameplay2026 /></Suspense>} />
                <Route path="/post/gta-vi-trailers-marketing-2026" element={<Suspense fallback={<PageLoader />}><GtaViTrailersMarketing2026 /></Suspense>} />
                <Route path="/post/gta-vi-mapa-leonida-vice-city-2026" element={<Suspense fallback={<PageLoader />}><GtaViMapaLeonida2026 /></Suspense>} />
                <Route path="/post/crimson-desert-guia-completo" element={<CrimsonDesertGuiaCompleto />} />
                <Route path="/post/crimson-desert-personagens-kliff-damiane-oongka" element={<CrimsonDesertPersonagens />} />
                <Route path="/post/crimson-desert-patches-atualizacoes-2026" element={<CrimsonDesertPatches />} />
                <Route path="/post/crimson-desert-vendas-review-completo-2026" element={<CrimsonDesertVendasReview />} />
                <Route path="/post/crimson-desert-combate-blackspace-engine" element={<CrimsonDesertCombate />} />
                <Route path="/post/crimson-desert-review-2026" element={<CrimsonDesertReview />} />
                <Route path="/post/crimson-desert-builds-guia-2026" element={<CrimsonDesertBuilds />} />
                <Route path="/post/crimson-desert-mapa-regioes-pywel" element={<CrimsonDesertMapa />} />
                <Route path="/post/crimson-desert-bosses-guia-chefes" element={<CrimsonDesertBosses />} />
                <Route path="/post/crimson-desert-guia-iniciantes-dicas" element={<CrimsonDesertIniciantes />} />
                <Route path="/post/crimson-desert-melhores-equipamentos-inicio" element={<CrimsonDesertEquipamentos />} />
                <Route path="/post/tensura-guia-completo-temporadas-filmes" element={<TensuraGuiaCompleto />} />
                <Route path="/post/tensura-personagens-rimuru-demon-lords" element={<TensuraPersonagens />} />
                <Route path="/post/overlord-guia-completo-temporadas-ainz" element={<OverlordGuiaCompleto />} />
                <Route path="/post/overlord-ainz-guardians-personagens" element={<OverlordPersonagens />} />
                {/* Post Routes */}
                <Route path="/post/diferenca-mangas-manhuas-manhwas" element={<DiferencaMangasManhuas />} />
                <Route path="/post/como-diferenciar-manhuas-manhwas" element={<DiferenciarManhuasManhwas />} />
                <Route path="/post/10-melhores-manhwas-sistema-2026" element={<MelhoresManhwasSistema />} />
                <Route path="/post/ia-transformando-dublagem-animes" element={<IATransformandoDublagem />} />
                <Route path="/post/ia-remasterizacao-jogos-classicos" element={<IARemasterizacaoJogos />} />
                <Route path="/post/investir-em-tecnologia-2026" element={<InvestirEmTecnologia2026 />} />
                <Route path="/post/tesouro-direto-2026-guia-completo" element={<TesouroDireto2026 />} />
                <Route path="/post/renda-passiva-2026-formas-comprovadas" element={<RendaPassiva2026 />} />
                <Route path="/post/carteira-investimentos-iniciantes-2026" element={<CarteiraIniciantes2026 />} />
                <Route path="/post/bitcoin-criptomoedas-2026-investir" element={<BitcoinCripto2026 />} />
                <Route path="/post/irpf-2026-guia-declarar-pagar-menos" element={<IRPF2026 />} />
                <Route path="/post/ia-mercado-financeiro-2026-investimentos" element={<IAMercadoFinanceiro2026 />} />
                <Route path="/post/educacao-financeira-metodo-3-baldes" element={<EducacaoFinanceira3Baldes />} />
                <Route path="/post/fiis-2026-melhores-fundos-imobiliarios" element={<FIIs2026 />} />
                <Route path="/post/sair-das-dividas-2026-plano-acao" element={<SairDasDividas2026 />} />
                <Route path="/post/planejamento-financeiro-2026-metas" element={<PlanejamentoFinanceiro2026 />} />
                <Route path="/post/calculadoras-financeiras-ativos" element={<CalculadorasFinanceiras />} />
                <Route path="/post/vikings-legado-ragnar-lothbrok" element={<VikingsLegadoRagnar />} />
                <Route path="/post/hell-let-loose-simulador-guerra" element={<HellLetLooseSimulador />} />
                <Route path="/post/avatar-2009-filme-revolucionou-tecnologia" element={<Avatar2009Tecnologia />} />
                <Route path="/post/avatar-caminho-da-agua-fisica-fluidos" element={<AvatarCaminhoDaAgua />} />
                <Route path="/post/avatar-3-fogo-cinzas-lado-sombrio-pandora" element={<Avatar3FogoECinzas />} />
                <Route path="/post/avatar-frontiers-pandora-ubisoft-review" element={<AvatarFrontiersOfPandora />} />
                {/* Assassin's Creed */}
                <Route path="/post/ac-valhalla-jornada-epica-eivor" element={<ACValhalla />} />
                <Route path="/post/ac-shadows-japao-feudal" element={<ACShadows />} />
                <Route path="/post/ac-odyssey-odisseia-grecia" element={<ACOdyssey />} />
                <Route path="/post/ac-black-flag-melhor-jogo-piratas" element={<ACBlackFlag />} />
                <Route path="/post/ac-origins-renascimento-franquia-egito" element={<ACOrigins />} />
                <Route path="/post/ac-mirage-retorno-raizes-bagda" element={<ACMirage />} />
                <Route path="/post/ac-3-remastered-revolucao-americana" element={<AC3Remastered />} />
                <Route path="/post/ac-1-altair-terra-santa-1191" element={<AC1Altair />} />
                <Route path="/post/ac-2-ezio-italia-renascentista" element={<AC2Ezio />} />
                <Route path="/post/ac-brotherhood-ezio-roma-borgia" element={<ACBrotherhood />} />
                <Route path="/post/ac-revelations-ezio-constantinopla" element={<ACRevelations />} />
                <Route path="/post/solo-leveling-guia-completo-temporadas" element={<SoloLeveling />} />
                <Route path="/post/tsukimichi-moonlit-fantasy-guia-completo" element={<Tsukimichi />} />
                <Route path="/post/mugen-gacha-level-9999-traicao-dungeon" element={<MugenGacha />} />
                <Route path="/post/kizoku-tensei-noble-reincarnation-guia" element={<KizokuTensei />} />
                <Route path="/post/hell-mode-gamer-isekai-guia-completo" element={<HellMode />} />
                <Route path="/post/isekai-nonbiri-nouka-farming-life-guia" element={<IsekaiNonbiriNouka />} />
                <Route path="/post/maousama-retry-demon-lord-guia-completo" element={<MaousamaRetry />} />
                <Route path="/post/okiraku-ryoushu-territory-defense-guia" element={<OkirakuRyoushu />} />
                <Route path="/post/ac-syndicate-revolucao-industrial-londres" element={<ACSyndicate />} />
                <Route path="/post/ac-unity-jogo-frente-tempo-paris" element={<ACUnity />} />
                <Route path="/post/ac-rogue-assassino-templario" element={<ACRogue />} />
                <Route path="/post/ranking-melhor-assassins-creed-2026" element={<ACRanking2026 />} />
                <Route path="/post/chatgpt-vs-gemini-vs-claude-2026" element={<ChatGPTvsGeminiClaude2026 />} />
                <Route path="/post/como-usar-ia-ganhar-dinheiro-2026" element={<IAGanharDinheiro2026 />} />
                <Route path="/post/ia-no-trabalho-2026-profissoes" element={<IATrabalho2026 />} />
                <Route path="/post/melhores-apps-ia-produtividade-2026" element={<AppsIAProdutividade2026 />} />
                <Route path="/post/ia-generativa-iniciantes-2026-guia" element={<IAGenerativaIniciantes2026 />} />
                <Route path="/post/deepfakes-ia-2026-como-identificar" element={<DeepfakesIA2026 />} />
                <Route path="/post/ia-educacao-2026-estudar-inteligente" element={<IAEducacao2026 />} />
                <Route path="/post/agentes-ia-2026-como-funcionam" element={<AgentesIA2026 />} />
                <Route path="/post/ia-saude-2026-diagnosticos-futuro" element={<IASaude2026 />} />
                <Route path="/post/regulamentacao-ia-brasil-mundo-2026" element={<RegulamentacaoIA2026 />} />
                {/* New Otaku Posts */}
                <Route path="/post/animes-mais-aguardados-2026" element={<AnimesAguardados2026 />} />
                <Route path="/post/guia-cosplay-2026-iniciantes" element={<GuiaCosplay2026 />} />
                <Route path="/post/manga-vs-anime-adaptacao-2026" element={<MangaVsAnime2026 />} />
                <Route path="/post/cultura-otaku-brasil-2026" element={<CulturaOtakuBrasil2026 />} />
                <Route path="/post/melhores-jogos-anime-2026" element={<JogosAnime2026 />} />
                <Route path="/post/aprender-japones-anime-2026" element={<AprenderJaponesAnime2026 />} />
                <Route path="/post/isekai-2026-genero-domina" element={<Isekai2026 />} />
                <Route path="/post/merchandising-otaku-colecionar-2026" element={<MerchandisingOtaku2026 />} />
                <Route path="/post/melhores-mangas-ler-2026" element={<MelhoresMangas2026 />} />
                <Route path="/post/saude-mental-cultura-otaku-2026" element={<SaudeMentalOtaku2026 />} />
                {/* New IA + Finance Posts */}
                <Route path="/post/ia-criatividade-arte-musica-2026" element={<IACriatividade2026 />} />
                <Route path="/post/ia-privacidade-dados-2026" element={<IAPrivacidadeDados2026 />} />
                <Route path="/post/etfs-2026-guia-completo-investir" element={<ETFs2026 />} />
                <Route path="/post/economia-domestica-2026-cortar-gastos" element={<EconomiaDomestica2026 />} />
                {/* 17 Mar 2026 — 8 new posts */}
                <Route path="/post/cdb-2026-guia-completo" element={<CDB2026Guia />} />
                <Route path="/post/previdencia-privada-pgbl-vgbl-2026" element={<PrevidenciaPrivada2026 />} />
                <Route path="/post/ia-codigo-programadores-2026" element={<IACodigo2026 />} />
                <Route path="/post/modelos-ia-open-source-2026" element={<ModelosIAOpenSource2026 />} />
                <Route path="/post/baldurs-gate-3-review-2026" element={<BaldursGate3Review2026 />} />
                <Route path="/post/dragon-age-veilguard-review-2026" element={<DragonAgeVeilguard2026 />} />
                <Route path="/post/demon-slayer-hashira-guia-2026" element={<DemonSlayerHashira2026 />} />
                <Route path="/post/one-piece-final-saga-2026" element={<OnePieceFinalSaga2026 />} />
                {/* Legal Pages */}
                <Route path="/sobre" element={<AboutPage />} />
                <Route path="/contato" element={<ContactPage />} />
                <Route path="/privacidade" element={<PrivacyPolicyPage />} />
                <Route path="/termos" element={<TermsPage />} />
                <Route path="/politica-conteudo" element={<ContentPolicyPage />} />
                <Route path="/publicidade" element={<AdvertisingPolicyPage />} />
                <Route path="/autor/marcos-amaral" element={<AuthorPage />} />
                <Route path="/instalar" element={<InstallPage />} />
                <Route path="/configuracoes" element={<SettingsPage />} />
                <Route path="/leitura-offline" element={<Suspense fallback={<div />}><OfflineReaderPage /></Suspense>} />
                <Route path="/configuracoes/offline" element={<OfflineSettingsPage />} />
                <Route path="/painel-social" element={<SocialPanelPage />} />
                {/* 22 Mar 2026 — Finanças */}
                <Route path="/post/selic-comeca-cair-2026" element={<SelicComecaCair2026 />} />
                <Route path="/post/bitcoin-2026-vale-comprar" element={<Bitcoin2026ValeComprar />} />
                <Route path="/post/ia-para-financas-pessoais-2026" element={<IAFinancasPessoais2026 />} />
                <Route path="/post/fiis-2026-ainda-vale-investir" element={<FIIs2026AindaVale />} />
                {/* 27 Mar 2026 — Finanças */}
                <Route path="/post/poupanca-vs-cdb-tesouro-2026" element={<PoupancaVsCDBTesouro2026 />} />
                <Route path="/post/reserva-emergencia-2026-como-montar" element={<ReservaEmergencia2026 />} />
                {/* 28 Mar 2026 — IA */}
                <Route path="/post/ia-ciberseguranca-2026" element={<IACiberseguranca2026 />} />
                <Route path="/post/prompt-engineering-guia-2026" element={<PromptEngineering2026 />} />
                {/* 03 Abr 2026 */}
                <Route path="/post/gemini-2-5-pro-vs-gpt-4o-2026" element={<Gemini25ProVsGPT4o />} />
                <Route path="/post/ia-brasil-adocao-2026" element={<IABrasilAdocao2026 />} />
                <Route path="/post/inflacao-proteger-investimentos-2026" element={<InflacaoProtegerInvestimentos2026 />} />
                <Route path="/post/fiis-defensivos-abril-2026" element={<FIIsDefensivosAbril2026 />} />
                {/* 04 Abr 2026 — Geek + Otaku */}
                <Route path="/post/lancamentos-games-abril-2026" element={<LancamentosGamesAbril2026 />} />
                <Route path="/post/lego-batman-legacy-2026" element={<AbsoluteBatmanGame2026 />} />
                <Route path="/post/rezero-temporada-4-guia-2026" element={<ReZeroTemporada4 />} />
                <Route path="/post/temporada-animes-abril-2026" element={<TemporadaAnimesAbril2026 />} />
                {/* 09 Abr 2026 — Finanças */}
                <Route path="/post/guerra-ira-petroleo-petrobras-2026" element={<Suspense fallback={<div />}><GuerraIraPetrobras2026 /></Suspense>} />
                {/* 11 Abr 2026 */}
                <Route path="/post/claude-opus-vs-sonnet-2026" element={<ClaudeOpusVsSonnet2026 />} />
                <Route path="/post/negocio-online-ia-2026" element={<NegocioOnlineIA2026 />} />
                <Route path="/post/etfs-b3-guia-completo-2026" element={<ETFsB3Guia2026 />} />
                <Route path="/post/cortar-gastos-2026" element={<CortarGastos2026 />} />
                <Route path="/post/nintendo-switch-2-guia-2026" element={<NintendoSwitch2Guia2026 />} />
                <Route path="/post/gta-vi-guia-completo-2026" element={<GTAVI2026 />} />
                <Route path="/post/jujutsu-kaisen-guia-completo-2026" element={<JujutsuKaisenGuia2026 />} />
                 {/* ── 13 Abr 2026 ── */}
                <Route path="/post/agentes-ia-autonomos-2026" element={<Suspense fallback={<div />}><AgentesIAAutonomos2026 /></Suspense>} />
                <Route path="/post/ia-mercado-trabalho-brasil-2026" element={<Suspense fallback={<div />}><IATrabalho2026Impacto /></Suspense>} />
                <Route path="/post/ibovespa-recorde-selic-caindo-2026" element={<Suspense fallback={<div />}><IbovespaRecordeSelic2026 /></Suspense>} />
                <Route path="/post/tesouro-prefixado-vs-ipca-2026" element={<Suspense fallback={<div />}><TesouroPrefixadoVsIPCA2026 /></Suspense>} />
                <Route path="/post/nova-tabela-ir-2026-isencao-5-mil" element={<Suspense fallback={<div />}><NovaTabelaIR2026 /></Suspense>} />
                <Route path="/post/boletim-focus-julho-2026-selic-ipca" element={<Suspense fallback={<div />}><BoletimFocusJulho2026 /></Suspense>} />
                <Route path="/post/elon-musk-primeiro-trilionario-ipo-spacex" element={<Suspense fallback={<div />}><ElonMuskTrilionario2026 /></Suspense>} />
                <Route path="/post/recuperacao-judicial-empresas-2026-como-afeta-clientes" element={<Suspense fallback={<div />}><RecuperacaoJudicialEmpresas2026 /></Suspense>} />
                <Route path="/post/avanco-robotica-2026-robos-humanoides" element={<Suspense fallback={<div />}><AvancoRobotica2026 /></Suspense>} />
                <Route path="/post/robos-humanoides-china-2026-corrida-robotica" element={<Suspense fallback={<div />}><RobosChina2026 /></Suspense>} />
                <Route path="/post/zoox-carros-sem-motorista-amazon-2026" element={<Suspense fallback={<div />}><ZooxCarrosSemMotoristaAmazon2026 /></Suspense>} />
                <Route path="/post/pony-ai-comboios-caminhoes-autonomos-2026" element={<Suspense fallback={<div />}><PonyAiComboiosCaminhoes2026 /></Suspense>} />
                <Route path="/post/minidramas-ia-redes-sociais-2026" element={<Suspense fallback={<div />}><MinidramasIARedesSociais2026 /></Suspense>} />
                <Route path="/post/discord-brasil-suspensao-lives-2026" element={<Suspense fallback={<div />}><DiscordBrasilSuspensao2026 /></Suspense>} />
                <Route path="/post/gemini-3-7-flash-busca-google-2026" element={<Suspense fallback={<div />}><Gemini37FlashBusca2026 /></Suspense>} />
                <Route path="/post/selic-14-agosto-2026-onde-investir" element={<Suspense fallback={<div />}><Selic14OndeInvestir2026 /></Suspense>} />
                <Route path="/post/gamescom-2026-o-que-esperar" element={<Suspense fallback={<div />}><Gamescom2026OQueEsperar /></Suspense>} />
                <Route path="/post/historia-inteligencia-artificial-principais-modelos" element={<Suspense fallback={<div />}><HistoriaInteligenciaArtificial2026 /></Suspense>} />
                <Route path="/post/glossario-ia-termos-e-profissoes-2026" element={<Suspense fallback={<div />}><GlossarioIATermosProfissoes2026 /></Suspense>} />
                <Route path="/post/animes-outono-2026-estreias" element={<Suspense fallback={<div />}><AnimesOutono2026Estreias /></Suspense>} />
                <Route path="/post/pragmata-capcom-guia-completo-2026" element={<Suspense fallback={<div />}><PragmataCapcom2026 /></Suspense>} />
                <Route path="/post/saros-housemarque-ps5-2026" element={<Suspense fallback={<div />}><SarosPS52026 /></Suspense>} />
                <Route path="/post/one-piece-elbaf-formato-sazonal-2026" element={<Suspense fallback={<div />}><OnePieceElbaf2026 /></Suspense>} />
                <Route path="/post/spring-season-animes-abril-2026" element={<Suspense fallback={<div />}><SpringSeasonAnimes2026 /></Suspense>} />
                 {/* ── 20 Abr 2026 ── */}
                <Route path="/post/mcp-model-context-protocol-2026" element={<Suspense fallback={<div />}><McpProtocol2026 /></Suspense>} />
                <Route path="/post/claude-cowork-saaspocalypse-2026" element={<Suspense fallback={<div />}><ClaudeCoworkSaas2026 /></Suspense>} />
                <Route path="/post/copom-abril-2026-selic-investimentos" element={<Suspense fallback={<div />}><CopomAbril2026 /></Suspense>} />
                <Route path="/post/dolar-queda-2026-investir-exterior" element={<Suspense fallback={<div />}><DolarQueda2026 /></Suspense>} />
                <Route path="/post/diablo-iv-lord-of-hatred-2026" element={<Suspense fallback={<div />}><DiabloLordOfHatred2026 /></Suspense>} />
                <Route path="/post/gta-vi-novembro-2026-vice-city-leonida" element={<Suspense fallback={<div />}><GtaViNovembro2026 /></Suspense>} />
                <Route path="/post/jujutsu-kaisen-temporada-4-culling-game-2026" element={<Suspense fallback={<div />}><JJKTemporada42026 /></Suspense>} />
                <Route path="/post/frieren-temporada-3-confirmada-2026" element={<Suspense fallback={<div />}><FreierenTemporada32026 /></Suspense>} />
                {/* ── Páginas dedicadas das regiões de Pywel ── */}
                <Route path="/regiao/pailune" element={<PailunePage />} />
                <Route path="/regiao/hernand" element={<HernandPage />} />
                <Route path="/regiao/demeniss" element={<DemenissPage />} />
                <Route path="/regiao/delesyia" element={<DelesyiaPage />} />
                <Route path="/regiao/crimson-desert" element={<CrimsonDesertRegionPage />} />
                {/* ── 25 Abr 2026 ── */}
                <Route path="/post/openai-bilhoes-financiamento-record-2026" element={<Suspense fallback={<div />}><OpenAiFinanciamento2026 /></Suspense>} />
                <Route path="/post/gemini-25-pro-vs-claude-ia-2026" element={<Suspense fallback={<div />}><Gemini25ProVsClaude2026 /></Suspense>} />
                <Route path="/post/ouro-maxima-historica-2026-como-investir" element={<Suspense fallback={<div />}><OuroMaximaHistorica2026 /></Suspense>} />
                <Route path="/post/acoes-brasileiras-baratas-valuation-2026" element={<Suspense fallback={<div />}><AcoesBrasileirasBaratas2026 /></Suspense>} />
                <Route path="/post/nintendo-switch-2-guia-completo-2026" element={<Suspense fallback={<div />}><NintendoSwitch2Completo2026 /></Suspense>} />
                <Route path="/post/zelda-ocarina-of-time-remake-switch-2-2026" element={<Suspense fallback={<div />}><ZeldaOcarinaRemake2026 /></Suspense>} />
                <Route path="/post/naruto-especiais-confirmados-2026" element={<Suspense fallback={<div />}><NarutoEspeciais2026 /></Suspense>} />
                <Route path="/post/big-three-naruto-bleach-one-piece-2026" element={<Suspense fallback={<div />}><BigThree2026 /></Suspense>} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                {/* ── 30 Abr 2026 ── */}
                <Route path="/post/anthropic-mythos-modelo-ia-google-investimento-2026" element={<Suspense fallback={<PageLoader />}><AnthropicMythosGoogle2026 /></Suspense>} />
                <Route path="/post/magnificent-seven-resultados-q1-2026-apple-tim-cook" element={<Suspense fallback={<PageLoader />}><MagnificentSevenResultados2026 /></Suspense>} />
                <Route path="/post/super-mario-galaxy-movie-2026-bilheteria" element={<Suspense fallback={<PageLoader />}><SuperMarioGalaxyMovie2026 /></Suspense>} />
                <Route path="/post/dragon-ball-super-beerus-anime-confirmado-2026" element={<Suspense fallback={<PageLoader />}><DragonBallBeerus2026 /></Suspense>} />
                {/* ── 04 Mai 2026 (Finanças G1) ── */}
                <Route path="/post/pnad-desemprego-61-marco-2026" element={<Suspense fallback={<PageLoader />}><PnadDesempregoMarco2026 /></Suspense>} />
                <Route path="/post/copom-selic-1450-corte-abril-2026" element={<Suspense fallback={<PageLoader />}><CopomSelic145Maio2026 /></Suspense>} />
                <Route path="/post/petroleo-brent-125-bloqueio-ormuz-2026" element={<Suspense fallback={<PageLoader />}><PetroleoBrent125Ormuz2026 /></Suspense>} />
                 {/* ── 04 Mai 2026 ── */}
                <Route path="/post/gpt-5-ia-trabalhador-digital-autonomo-2026" element={<Suspense fallback={<div />}><GptTrabalhadorDigital2026 /></Suspense>} />
                <Route path="/post/berkshire-hathaway-greg-abel-2026-sem-buffett" element={<Suspense fallback={<div />}><BerkshireAbelMeeting2026 /></Suspense>} />
                <Route path="/post/elden-ring-nightreign-guia-completo-2026" element={<Suspense fallback={<div />}><EldenRingNightreign2026 /></Suspense>} />
                <Route path="/post/kaiju-no-8-temporada-2-guia-arco-final-2026" element={<Suspense fallback={<div />}><KaijuNo8Temporada22026 /></Suspense>} />
                {/* ── 28 Mai 2026 IA e Otaku ── */}
                <Route path="/post/dola-ai-app-assistente-2026" element={<Suspense fallback={<div />}><DolaAI2026 /></Suspense>} />
                <Route path="/post/seedance-2-0-geracao-video-ia-2026" element={<Suspense fallback={<div />}><Seedance20IA2026 /></Suspense>} />
                <Route path="/post/re-monster-anime-manga-guia-2026" element={<Suspense fallback={<div />}><ReMonster2026 /></Suspense>} />
                <Route path="/post/isekai-mokushiroku-mynoghra-guia-2026" element={<Suspense fallback={<div />}><IsekaiMokushirokuMynoghra2026 /></Suspense>} />
                <Route path="/post/suno-ai-gerador-musica-2026" element={<Suspense fallback={<div />}><SunoAIMusica2026 /></Suspense>} />
                <Route path="/post/lci-lca-2026-guia-completo" element={<Suspense fallback={<div />}><LciLca2026Guia /></Suspense>} />
                <Route path="/post/acoes-dividendos-2026-melhores-pagadoras-b3" element={<Suspense fallback={<div />}><AcoesDividendos2026 /></Suspense>} />
                <Route path="/post/bdr-2026-como-investir-apple-amazon-google-b3" element={<Suspense fallback={<div />}><BDR2026Guia /></Suspense>} />
                <Route path="/post/black-myth-wukong-guia-completo-2024" element={<Suspense fallback={<div />}><BlackMythWukongGuia2024 /></Suspense>} />
                <Route path="/post/kingdom-come-deliverance-2-guia-completo-2025" element={<Suspense fallback={<div />}><KingdomComeDeliverance2Guia2025 /></Suspense>} />
                <Route path="/post/monster-hunter-wilds-guia-completo-2025" element={<Suspense fallback={<div />}><MonsterHunterWildsGuia2025 /></Suspense>} />
                <Route path="/post/astro-bot-guia-goty-2024" element={<Suspense fallback={<div />}><AstroBotGuiaGoty2024 /></Suspense>} />
                <Route path="/post/indiana-jones-great-circle-guia-completo-2024" element={<Suspense fallback={<div />}><IndianaJonesGreatCircleGuia2024 /></Suspense>} />
                <Route path="/post/ghost-of-tsushima-guia-completo" element={<Suspense fallback={<div />}><GhostOfTsushimaGuia /></Suspense>} />
                <Route path="/post/debentures-cri-cra-2026-guia-completo" element={<Suspense fallback={<div />}><DebenturesCriCra2026 /></Suspense>} />
                <Route path="/post/como-declarar-fiis-imposto-de-renda-2026" element={<Suspense fallback={<div />}><DeclararFiiIR2026 /></Suspense>} />
                <Route path="/post/fundos-multimercado-2026-valem-a-pena" element={<Suspense fallback={<div />}><FundosMultimercado2026 /></Suspense>} />
                <Route path="/post/anime-verao-2026-guia-temporada" element={<Suspense fallback={<div />}><AnimeVerao2026 /></Suspense>} />
                <Route path="/post/anime-verao-2026-dias-semana" element={<Suspense fallback={<div />}><AnimeVerao2026DiasSemana /></Suspense>} />
                <Route path="/post/ghost-of-yotei-guia-completo" element={<Suspense fallback={<div />}><GhostOfYoteiGuia /></Suspense>} />
                <Route path="/post/helldivers-2-guia-completo-2024" element={<Suspense fallback={<div />}><Helldivers2Guia2024 /></Suspense>} />
                <Route path="/post/hell-let-loose-vietnam-mapas-contexto-historico" element={<Suspense fallback={<div />}><HellLetLooseVietnamMapas2026 /></Suspense>} />
                <Route path="/post/hell-let-loose-vietnam-armas-classes-gameplay" element={<Suspense fallback={<div />}><HellLetLooseVietnamArmas2026 /></Suspense>} />
                <Route path="/post/como-criar-agentes-ia-guia-completo-2026" element={<Suspense fallback={<div />}><CriarAgentesIaGuia2026 /></Suspense>} />
                <Route path="/post/ia-brasil-politicas-empresas-2026" element={<Suspense fallback={<div />}><IABrasilPoliticasEmpresas2026 /></Suspense>} />
                <Route path="/post/ia-filmes-series-producoes-reais-2026" element={<Suspense fallback={<div />}><IAFilmesSeries2026 /></Suspense>} />
                <Route path="/post/ia-jogos-industria-games-2026" element={<Suspense fallback={<div />}><IAJogosIndustria2026 /></Suspense>} />
                <Route path="/post/i-am-the-fated-villain-gu-changge-guia-2026" element={<Suspense fallback={<div />}><IAmTheFatedVillainGuia2026 /></Suspense>} />
                <Route path="/post/starting-from-today-city-lord-liu-feng-guia-2026" element={<Suspense fallback={<div />}><CityLordLiuFengGuia2026 /></Suspense>} />
                <Route path="/post/i-will-fall-with-the-emperor-larcy-guia-2026" element={<Suspense fallback={<div />}><FallWithEmperorLarcyGuia2026 /></Suspense>} />
                <Route path="/post/cotacoes-criptomoedas-como-funcionam-historia-2026" element={<Suspense fallback={<div />}><CotacoesCriptoHistoria2026 /></Suspense>} />
                <Route path="/post/melhores-ias-criar-imagens-videos-2026" element={<Suspense fallback={<div />}><MelhoresIAsImagensVideos2026 /></Suspense>} />
                <Route path="/post/n8n-guia-atendente-whatsapp-agencia-viagens-2026" element={<Suspense fallback={<div />}><N8nWhatsAppAgenciaViagens2026 /></Suspense>} />
                <Route path="/post/investimentos-exterior-imposto-renda-2026" element={<Suspense fallback={<div />}><InvestimentosExteriorIR2026 /></Suspense>} />
                <Route path="/post/the-greatest-estate-developer-o-melhor-engenheiro-do-mundo-guia-2026" element={<Suspense fallback={<div />}><TheGreatestEstateDeveloperGuia2026 /></Suspense>} />
                <Route path="/post/manor-lords-guia-completo-2026" element={<Suspense fallback={<div />}><ManorLordsGuia2026 /></Suspense>} />
                <Route path="/post/minha-proxima-vida-como-vila-hamefura-guia-2026" element={<Suspense fallback={<div />}><MinhaProximaVidaComoVila2026 /></Suspense>} />
                <Route path="/post/tensei-shitara-ken-deshita-reincarnated-as-a-sword-guia-2026" element={<Suspense fallback={<div />}><TenseiShitaraKenDeshita2026 /></Suspense>} />
                <Route path="/post/influencia-financeira-china-brasil-portos-energia-ferrovias-2026" element={<Suspense fallback={<div />}><InfluenciaChinaBrasil2026 /></Suspense>} />
                <Route path="/post/star-wars-a-guerra-dos-clones-guia-completo-temporadas-planetas-2026" element={<Suspense fallback={<div />}><StarWarsGuerraDosClonesGuia2026 /></Suspense>} />
                <Route path="/post/por-voce-pursuit-of-jade-netflix-elenco-dublagem-2026" element={<Suspense fallback={<div />}><PorVocePursuitOfJadeGuia2026 /></Suspense>} />
                <Route path="/post/a-noiva-da-presilha-dourada-netflix-elenco-dublagem-2026" element={<Suspense fallback={<div />}><ANoivaDaPresilhaDouradaGuia2026 /></Suspense>} />
                <Route path="/post/todo-mundo-odeia-o-chris-guia-temporadas-onde-assistir-2026" element={<Suspense fallback={<div />}><TodoMundoOdeiaOChrisGuia2026 /></Suspense>} />
                <Route path="/post/the-last-kingdom-guia-temporadas-filme-historia-real-2026" element={<Suspense fallback={<div />}><TheLastKingdomGuia2026 /></Suspense>} />
                <Route path="/post/peaky-blinders-guia-temporadas-filme-historia-real-2026" element={<Suspense fallback={<div />}><PeakyBlindersGuia2026 /></Suspense>} />
                <Route path="/post/release-that-witch-manhua-anime-guia-2026" element={<Suspense fallback={<div />}><ReleaseThatWitch2026 /></Suspense>} />
                <Route path="/post/how-not-to-summon-a-demon-lord-isekai-maou-guia-2026" element={<Suspense fallback={<div />}><HowNotToSummonDemonLord2026 /></Suspense>} />
                <Route path="/post/plataformas-varias-ias-assinatura-unica-precos-cotas-2026" element={<Suspense fallback={<div />}><PlataformasVariasIAs2026 /></Suspense>} />
                <Route path="/post/nano-banana-google-guia-completo-2026" element={<Suspense fallback={<div />}><NanoBananaGuia2026 /></Suspense>} />
                <Route path="/post/ia-fora-de-controle-casos-reais-2026" element={<Suspense fallback={<div />}><IAForaDeControleCasosReais2026 /></Suspense>} />
                <Route path="/post/drex-tokenizacao-ativos-brasil-2026" element={<Suspense fallback={<div />}><DrexTokenizacao2026 /></Suspense>} />
                <Route path="/post/carros-combustao-queda-precos-eletricos-chineses-2026" element={<Suspense fallback={<div />}><CarrosCombustaoEletricosChineses2026 /></Suspense>} />
                <Route path="/post/star-wars-outlaws-guia-precos-edicoes-requisitos-2026" element={<Suspense fallback={<div />}><StarWarsOutlawsGuia2026 /></Suspense>} />
                <Route path="/post/financiar-imovel-ou-alugar-e-investir-2026" element={<Suspense fallback={<div />}><FinanciarOuAlugar2026 /></Suspense>} />
                <Route path="/post/solo-leveling-anime-guia-personagens-temporadas-2026" element={<Suspense fallback={<div />}><SoloLevelingAnimeGuia2026 /></Suspense>} />
                <Route path="/post/tensei-kizoku-kantei-skill-guia-2026" element={<Suspense fallback={<div />}><TenseiKizokuKanteiSkill2026 /></Suspense>} />
                <Route path="/post/mandate-order-guia-completo-2026" element={<Suspense fallback={<div />}><MandateOrderGuia2026 /></Suspense>} />
                <Route path="/post/medieval-dynasty-guia-completo-2026" element={<Suspense fallback={<div />}><MedievalDynastyGuia2026 /></Suspense>} />
                <Route path="/post/ubtech-uworld-u1-robo-companhia-preco-2026" element={<UbtechU1RoboCompanhia2026 />} />

                {/* ── 22 Jul 2026 — Invest Lote 4 ── */}
                <Route path="/post/acoes-crescimento-vs-dividendos-2026" element={<Suspense fallback={<div />}><AcoesCrescimentoVsDividendos2026 /></Suspense>} />
                <Route path="/post/cambio-dolar-protecao-carteira-2026" element={<Suspense fallback={<div />}><CambioDolarProtecao2026 /></Suspense>} />
                <Route path="/post/como-escolher-previdencia-privada-2026" element={<Suspense fallback={<div />}><ComoEscolherPrevidencia2026 /></Suspense>} />
                <Route path="/post/consorcio-como-investimento-2026" element={<Suspense fallback={<div />}><ConsorcioInvestimento2026 /></Suspense>} />
                {/* ── 23 Jul 2026 — Geek Games Retro Guides ── */}
                <Route path="/post/silent-hill-2-remake-guia-completo-2024" element={<Suspense fallback={<div />}><SilentHill2RemakeGuia2024 /></Suspense>} />
                <Route path="/post/metaphor-refantazio-guia-completo-2024" element={<Suspense fallback={<div />}><MetaphorReFantazioGuia2024 /></Suspense>} />

                {/* ── 24 Jul 2026 — Geek Games ── */}
                <Route path="/post/final-fantasy-vii-rebirth-guia-completo-2024" element={<Suspense fallback={<div />}><FinalFantasyVIIRebirthGuia2024 /></Suspense>} />
                <Route path="/post/dragons-dogma-2-guia-completo-2024" element={<Suspense fallback={<div />}><DragonsDogma2Guia2024 /></Suspense>} />
                <Route path="/post/balatro-guia-completo-2024" element={<Suspense fallback={<div />}><BalatroGuia2024 /></Suspense>} />

                {/* ── 24 Jul 2026 — IA ── */}
                <Route path="/post/vibe-coding-2026-criar-apps-sem-programar" element={<Suspense fallback={<div />}><VibeCoding2026 /></Suspense>} />
                <Route path="/post/perplexity-ai-2026-buscador-ia-guia" element={<Suspense fallback={<div />}><PerplexityAI2026 /></Suspense>} />
                <Route path="/post/grok-3-xai-modelo-elon-musk-2026" element={<Suspense fallback={<div />}><Grok3XAI2026 /></Suspense>} />
                <Route path="/post/mushoku-tensei-3-temporada-2026" element={<Suspense fallback={<div />}><MushokuTenseiT32026 /></Suspense>} />
                <Route path="/post/bleach-tybw-parte-4-the-calamity-2026" element={<Suspense fallback={<div />}><BleachTYBWParte4 /></Suspense>} />
                <Route path="/post/youjo-senki-temporada-2-2026" element={<Suspense fallback={<div />}><YoujoSenkiT22026 /></Suspense>} />




                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </Layout>
        </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
  </QueryClientProvider>
);
 
export default App;
