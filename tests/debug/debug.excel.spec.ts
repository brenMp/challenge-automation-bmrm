import { test, expect } from '../../src/fixtures/test';
import { readPokemonData } from '../../src/data/pokemonData';

test.describe('Debug: Excel Reading', () => {
  test('should read and log first row from Excel file', async ({}) => {
    // secretHash fixture ensures sha256 is logged before test
    console.log('[debug] Reading Excel file...');

    const pokemonData = readPokemonData();

    expect(pokemonData.length).toBeGreaterThan(0);

    const firstRow = pokemonData[0];
    console.log('[debug] First row parsed:', JSON.stringify(firstRow, null, 2));
    console.log(`[debug] Total rows: ${pokemonData.length}`);

    // Basic validation
    expect(firstRow).toHaveProperty('id');
    expect(firstRow).toHaveProperty('name');
    expect(typeof firstRow.id).toBe('number');
    expect(typeof firstRow.name).toBe('string');
    expect(firstRow.name.length).toBeGreaterThan(0);

    // Log end timestamp
    console.log(`[test-end] ${new Date().toISOString()}`);
  });
});
