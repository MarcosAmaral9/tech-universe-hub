import { describe, expect, it } from "vitest";
import { formatStarWarsDate, starWarsCatalog } from "@/data/starWarsCatalog";
import { readStarWarsCatalog, starWarsCatalogHtml } from "../../scripts/lib-static-article.mjs";

const officialHosts = new Set([
  "www.starwars.com",
  "www.lucasfilm.com",
  "press.disneyplus.com",
]);

describe("catálogo oficial do portal Star Wars", () => {
  it("mantém os 48 títulos separados por formato e situação", () => {
    expect(starWarsCatalog).toHaveLength(48);
    expect(new Set(starWarsCatalog.map((item) => item.id)).size).toBe(48);
    expect(starWarsCatalog.filter((item) => item.format === "film")).toHaveLength(14);
    expect(starWarsCatalog.filter((item) => item.format === "film" && item.status === "released")).toHaveLength(13);
    expect(starWarsCatalog.filter((item) => item.format === "live-action")).toHaveLength(7);
    expect(starWarsCatalog.filter((item) => item.format === "animation")).toHaveLength(27);
    expect(starWarsCatalog.filter((item) => item.status === "upcoming").map((item) => item.id)).toEqual(["starfighter"]);
  });

  it("exige data e uma fonte oficial HTTPS em cada título", () => {
    for (const item of starWarsCatalog) {
      expect(item.releaseDate, item.id).toMatch(/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/);
      expect(item.statusLabel.trim().length, item.id).toBeGreaterThan(0);
      const source = new URL(item.officialUrl);
      expect(source.protocol, item.id).toBe("https:");
      expect(officialHosts.has(source.hostname), item.id).toBe(true);
    }
  });

  it("não confunde lançamentos de 2026 com o filme futuro de 2027", () => {
    const mandalorian = starWarsCatalog.find((item) => item.id === "mandalorian-and-grogu");
    const maul = starWarsCatalog.find((item) => item.id === "maul-shadow-lord");
    const starfighter = starWarsCatalog.find((item) => item.id === "starfighter");
    expect(mandalorian).toMatchObject({ releaseDate: "2026-05-22", status: "released", duration: "2h12" });
    expect(maul).toMatchObject({ releaseDate: "2026-04-06", status: "released", quantity: "1 temporada lançada · 10 episódios" });
    expect(starfighter).toMatchObject({ releaseDate: "2027-05-28", status: "upcoming", director: "Shawn Levy" });
  });

  it("formata datas completas sem mudar o dia e preserva precisão parcial", () => {
    expect(formatStarWarsDate("1977-05-25")).toBe("25 de maio de 1977");
    expect(formatStarWarsDate("2020-01")).toBe("janeiro de 2020");
    expect(formatStarWarsDate("1985")).toBe("1985");
  });
});

describe("HTML estático do catálogo Star Wars", () => {
  it("publica os mesmos 48 registros, datas e fontes sem executar o React", () => {
    const items = readStarWarsCatalog(process.cwd());
    const html = starWarsCatalogHtml(items);
    expect(items).toHaveLength(48);
    expect(html.match(/<h3>/g)).toHaveLength(48);
    expect(html).toContain("Estreia: 25 de maio de 1977");
    expect(html).toContain("Estreia: 28 de maio de 2027");
    expect(html).toContain("Situação: Estreia futura confirmada");
    expect(html).toContain("janeiro de 2020");
    expect(html).toContain('href="https://www.starwars.com/films/star-wars-starfighter"');
    expect(html).not.toContain("undefined");
    expect(html).not.toContain("NaN");
    expect(html).not.toContain("<script>");
  });
});
