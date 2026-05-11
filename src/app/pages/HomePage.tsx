import { useState } from 'react';
import {
  Box,
  Button,
  Divider,
  Flex,
  Select,
  Text,
  hubspot,
  Image,
} from '@hubspot/ui-extensions';
import {
  PageBreadcrumbs,
  PageLink,
  PageTitle,
} from '@hubspot/ui-extensions/pages';
import POKEMON_OPTIONS from './pokemon.json';  // Added Pokemon options for the dropdown select.
import { EvolutionChain, type PokemonStats } from './EvolutionChain.tsx';

// `uid` of the serverless function defined in
// `../functions/private-function-hsmeta.json`.
const FUNCTION_UID = 'dev_playground_2026_app_function';

// Type for response returned by the serverless function.
type PokemonResult = {
  stages: string[];
  stats: PokemonStats;
};

export const HomePage = () => {
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<PokemonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch the stats for the given Pokémon using hubspot.serverless.
  const loadPokemon = async (name: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = (await hubspot.serverless(FUNCTION_UID, {
        parameters: { name },
      })) as PokemonResult;
      setResult(data);
    } catch {
      setError('Could not load Pokémon. Please try again.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  // The dropdown can jump to an unrelated chain, so clear the
  // previous result; the user clicks "Look up" to load the new one.
  const handleSelectionChange = (value: string) => {
    setSelected(value);
    setResult(null);
    setError(null);
  };

  // Selecting a stage from the chain (image click or arrow button)
  // stays within the same family — refetch stats for the new stage
  // immediately, without forcing a "Look up" click.
  const handleStageSelect = (name: string) => {
    setSelected(name);
    loadPokemon(name);
  };

  return (
    <>
      {/* PageBreadcrumbs marks this page's place in the app's navigation. */}
      <PageBreadcrumbs>
        <PageBreadcrumbs.Current>Home</PageBreadcrumbs.Current>
      </PageBreadcrumbs>

      {/* PageTitle renders the main heading for an app page. */}
      <Flex direction="row" gap="sm">
        
        <Image
          src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Pok%C3%A9_Ball_icon.svg/1280px-Pok%C3%A9_Ball_icon.svg.png"
          alt="Poké Ball"
          width={48}
          height={48}
        />
        
        <PageTitle>Pokédex</PageTitle>
        
      </Flex>

      <Divider />

      <Text>
        Pick a Pokémon to look up. A serverless function fetches its
        evolution chain from the PokéAPI and returns the stages along
        with the selected Pokémon's stats.
      </Text>

      <Text>
        See the <PageLink to="/docs">Documentation</PageLink> page for
        an example of in-app navigation.
      </Text>

      <Flex direction="column" gap="md">
        <Select
          label="Pokémon"
          name="pokemon"
          placeholder="Choose a Pokémon"
          options={POKEMON_OPTIONS}
          value={selected ?? undefined}
          onChange={(value) => handleSelectionChange(value as string)}
        />
        <Box alignSelf="start">
          <Button
            onClick={() => {
              if (selected) loadPokemon(selected);
            }}
            disabled={!selected || loading}
          >
            {loading ? 'Loading…' : 'Look up'}
          </Button>
        </Box>
      </Flex>

      <Divider />

      {error && <Text>{error}</Text>}

      {result && selected && (
        <EvolutionChain
          stages={result.stages}
          selected={selected}
          stats={result.stats}
          onSelect={handleStageSelect}
        />
      )}
    </>
  );
};
