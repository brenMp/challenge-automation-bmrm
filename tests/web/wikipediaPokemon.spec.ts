import { test, expect } from '../../src/fixtures/test';
import { readPokemonData } from '../../src/data/pokemonData';
import { WikipediaPokemonPage } from '../../src/pages/WikipediaPokemonPage';
import * as fs from 'fs';
import * as path from 'path';

const MAX_IMAGE_SIZE_BYTES = 500000;
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.svg']);

function validateImageFile(filePath: string): void {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Downloaded image file does not exist: ${filePath}`);
  }

  const ext = path.extname(filePath).toLowerCase();
  expect(
    ALLOWED_EXTENSIONS.has(ext),
    `Unexpected image extension "${ext}" for file ${filePath}`,
  ).toBe(true);

  const stats = fs.statSync(filePath);
  expect(stats.size).toBeLessThan(MAX_IMAGE_SIZE_BYTES);
}

const pokemonData = readPokemonData();

test.describe.configure({ mode: 'parallel' });

test.describe('Wikipedia Pokemon Page', () => {
  for (const { id, name } of pokemonData) {
    test(`should validate Wikipedia page and image for ${name} (ID: ${id})`, async ({ page }, testInfo) => {
      const wikiPage = new WikipediaPokemonPage(page);

      await wikiPage.gotoPokemon(name);

      const title = await wikiPage.getTitle();
      expect(title.toLowerCase()).toContain(name.toLowerCase());

      const author = await wikiPage.getDrawingAuthor();
      console.log(`[drawing-author] ${name}: ${author}`);

      const imagePath = await wikiPage.downloadPokemonImage();
      validateImageFile(imagePath);

      console.log(`[test-end] ${testInfo.title} @ ${new Date().toISOString()}`);
    });
  }
});
