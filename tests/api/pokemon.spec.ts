import { test, expect } from '../../src/fixtures/test';
import { readPokemonData } from '../../src/data/pokemonData';
import type { APIRequestContext } from '@playwright/test';

const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2/pokemon';
const MAX_RESPONSE_TIME_MS = 10_000;

interface PokemonResponse {
  id: number;
  name: string;
  abilities: Array<{
    ability: { name: string; url: string };
    is_hidden: boolean;
    slot: number;
  }>;
}

async function testPokemonEndpoint(
  request: APIRequestContext,
  identifier: number | string,
  expectedId: number,
  expectedName: string,
): Promise<void> {
  const startTime = Date.now();
  const response = await request.get(`${POKEAPI_BASE_URL}/${identifier}`);
  const responseTime = Date.now() - startTime;

  expect(response.ok()).toBeTruthy();
  expect(response.status()).toBe(200);
  expect(responseTime).toBeLessThan(MAX_RESPONSE_TIME_MS);

  const body: PokemonResponse = await response.json();

  expect(body.id).toBe(expectedId);
  expect(body.name.toLowerCase()).toBe(expectedName.toLowerCase());

  expect(Array.isArray(body.abilities)).toBe(true);
  expect(body.abilities.length).toBeGreaterThan(0);

  for (const ability of body.abilities) {
    expect(ability).toHaveProperty('ability');
    expect(ability.ability).toHaveProperty('name');
    expect(typeof ability.ability.name).toBe('string');
  }
}

const pokemonData = readPokemonData();

test.describe('Pokemon API Tests', () => {
  for (const { id, name } of pokemonData) {
    test(`should fetch Pokemon by ID: ${id} (${name})`, async ({ request }) => {
      await testPokemonEndpoint(request, id, id, name);
      console.log(`[test-end] ${new Date().toISOString()}`);
    });

    test(`should fetch Pokemon by name: ${name} (ID: ${id})`, async ({ request }) => {
      await testPokemonEndpoint(request, name, id, name);
      console.log(`[test-end] ${new Date().toISOString()}`);
    });
  }
});
