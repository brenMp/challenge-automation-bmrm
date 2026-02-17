import { Page, Download, expect } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

const WIKIPEDIA_BASE_URL = "https://en.wikipedia.org/wiki";
const IMAGES_DIR_NAME = "images";

export class WikipediaPokemonPage {
  constructor(private readonly page: Page) {}

  async gotoPokemon(name: string): Promise<void> {
    const trimmedName = name.trim();
    if (!trimmedName) throw new Error("Pokemon name must not be empty.");

    const encodedName = encodeURIComponent(trimmedName);
    await this.page.goto(`${WIKIPEDIA_BASE_URL}/${encodedName}`, {
      waitUntil: "domcontentloaded",
    });

    await this.page.waitForSelector("#content", { timeout: 15_000 });
  }

  async getTitle(): Promise<string> {
    return (await this.page.title()).trim();
  }

  async getDrawingAuthor(): Promise<string> {
    const captionLocator = this.page
      .locator(".infobox .infobox-caption, .infobox .thumbcaption")
      .first();

    if (await captionLocator.count()) {
      const captionText = (await captionLocator.innerText()).trim();
      if (captionText) return captionText;
    }

    const creditLocator = this.page.locator("text=/Illustration by/i").first();
    if (await creditLocator.count())
      return (await creditLocator.innerText()).trim();

    return "Drawing author not explicitly specified on page.";
  }

  private async openFilePageFromInfoboxImage(): Promise<void> {
    await this.page.waitForSelector("table.infobox", { timeout: 15_000 });

    const thumbnailLink = this.page
      .locator(
        "table.infobox .infobox-image a.image, table.infobox a.image, a.mw-file-description",
      )
      .first();

    if (!(await thumbnailLink.count())) {
      throw new Error(
        "Could not find Pokémon thumbnail image in Wikipedia infobox.",
      );
    }

    await thumbnailLink.click();

    const isFilePage = async () =>
      (await this.page.url()).includes("/wiki/File:");
    if (await isFilePage()) return;

    const mediaViewer = this.page.locator(".mw-mmv-wrapper, .mw-mmv-main");
    if (await mediaViewer.count()) {
      const moreDetails = this.page
        .locator('a:has-text("More details")')
        .first();
      await expect(moreDetails).toBeVisible({ timeout: 15_000 });

      await Promise.all([
        this.page.waitForNavigation({ waitUntil: "domcontentloaded" }),
        moreDetails.click(),
      ]);

      if (await isFilePage()) return;
    }

    const href = await thumbnailLink.getAttribute("href");
    if (href) {
      await this.page.goto(`https://en.wikipedia.org${href}`, {
        waitUntil: "domcontentloaded",
      });
      if (await isFilePage()) return;
    }

    throw new Error(
      "Could not reach Wikipedia File page after clicking the infobox image.",
    );
  }

  private ensureImagesDir(): string {
    const imagesDir = path.join(process.cwd(), IMAGES_DIR_NAME);
    if (!fs.existsSync(imagesDir)) fs.mkdirSync(imagesDir, { recursive: true });
    return imagesDir;
  }

  private getFileNameFromUrl(url: string): string {
    try {
      const u = new URL(url);
      const base = path.basename(u.pathname);
      return base || `pokemon_image_${Date.now()}`;
    } catch {
      return `pokemon_image_${Date.now()}`;
    }
  }

  async downloadPokemonImage(): Promise<string> {
    await this.openFilePageFromInfoboxImage();

    // Esperar imagen principal del file page (selector estable en Wikipedia)
    const image = this.page.locator("#file img").first();
    await image.waitFor({ state: "visible", timeout: 15_000 });

    const src = await image.getAttribute("src");
    if (!src) {
      throw new Error("Image src attribute not found on Wikipedia file page.");
    }

    const absoluteUrl = new URL(src, this.page.url()).toString();

    const imagesDir = this.ensureImagesDir();
    const fileName = this.getFileNameFromUrl(absoluteUrl);
    const targetPath = path.join(imagesDir, fileName);

    // Descargar usando request (no navegación directa)
    const resp = await this.page.request.get(absoluteUrl);
    if (!resp.ok()) {
      throw new Error(
        `Failed to download image via request. Status: ${resp.status()} URL: ${absoluteUrl}`,
      );
    }

    const buffer = await resp.body();
    fs.writeFileSync(targetPath, buffer);

    return targetPath;
  }
}
