/**
 * Pokémon family lookup serverless function.
 *
 * Receives a `parameters.name` from the calling UI extension, fetches
 * the Pokémon's evolution chain from the public PokéAPI, and returns
 * the linearized list of evolution stages along with the stats of the
 * selected Pokémon.
 *
 * Invoked from `../pages/HomePage.tsx` via:
 *   hubspot.serverless('dev_playground_2026_app_function', {
 *     parameters: { name: 'charmeleon' },
 *   });
 */
exports.main = async (context) => {
  const { name } = context.parameters || {};

  if (!name) {
    throw new Error('Missing required parameter: name');
  }

  // Fetch the selected Pokémon's stats and species reference.
  const pokemonRes = await fetch(
    `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(name)}`,
  );
  if (!pokemonRes.ok) {
    throw new Error(`Pokémon not found: ${name}`);
  }
  const pokemonData = await pokemonRes.json();

  // Walk to the species, then to the evolution chain.
  const speciesRes = await fetch(pokemonData.species.url);
  const speciesData = await speciesRes.json();
  const chainRes = await fetch(speciesData.evolution_chain.url);
  const chainData = await chainRes.json();

  return {
    stages: linearizeChain(chainData.chain, pokemonData.name),
    stats: {
      height: pokemonData.height,
      weight: pokemonData.weight,
      abilities: pokemonData.abilities.map((entry) => entry.ability.name),
    },
  };
};

// Build a left-to-right list of evolution stage names that passes
// through `targetName`. Walks ancestors first (root -> target), then
// continues down the first `evolves_to` branch from the target. For
// branched chains (e.g. Eevee), this surfaces a single linear path.
const linearizeChain = (root, targetName) => {
  const path = findPath(root, targetName) || [root];
  const target = path[path.length - 1];
  const descendants = takeFirstBranch(target).slice(1);
  return [...path, ...descendants].map((node) => node.species.name);
};

const findPath = (node, targetName) => {
  if (node.species.name === targetName) return [node];
  for (const child of node.evolves_to) {
    const sub = findPath(child, targetName);
    if (sub) return [node, ...sub];
  }
  return null;
};

const takeFirstBranch = (node) => {
  const list = [node];
  let current = node;
  while (current.evolves_to.length > 0) {
    current = current.evolves_to[0];
    list.push(current);
  }
  return list;
};
