/**
 * Pokémon detail serverless function.
 *
 * Fetches a single Pokémon's full profile from the PokéAPI: types,
 * abilities, height/weight, a capped list of moves, plus weaknesses
 * and strengths derived from each type's damage relations.
 *
 * Invoked from `../pages/PokemonDetailPage.tsx` via:
 *   hubspot.serverless('dev_playground_2026_app_pokemon_detail', {
 *     parameters: { name: 'charizard' },
 *   });
 */
exports.main = async (context) => {
  const { name } = context.parameters || {};

  if (!name) {
    throw new Error('Missing required parameter: name');
  }

  const pokemonRes = await fetch(
    `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(name)}`,
  );
  if (!pokemonRes.ok) {
    throw new Error(`Pokémon not found: ${name}`);
  }
  const pokemon = await pokemonRes.json();

  const typeNames = pokemon.types.map((entry) => entry.type.name);

  // Fetch each type's damage_relations to derive weaknesses/strengths.
  const typeDetails = await Promise.all(
    typeNames.map((typeName) =>
      fetch(`https://pokeapi.co/api/v2/type/${typeName}`).then((res) =>
        res.json(),
      ),
    ),
  );

  // v1 aggregation: union of `double_damage_from` / `double_damage_to`
  // across the Pokémon's types. Doesn't account for dual-type
  // multipliers (e.g., a 4x or 0x matchup); good enough for a summary.
  const collect = (key) =>
    unique(
      typeDetails.flatMap((details) =>
        details.damage_relations[key].map((entry) => entry.name),
      ),
    );

  return {
    name: pokemon.name,
    types: typeNames,
    weaknesses: collect('double_damage_from'),
    strengths: collect('double_damage_to'),
    height: pokemon.height,
    weight: pokemon.weight,
    abilities: pokemon.abilities.map((entry) => entry.ability.name),
    moves: pokemon.moves.slice(0, 20).map((entry) => entry.move.name),
  };
};

const unique = (values) => [...new Set(values)];
