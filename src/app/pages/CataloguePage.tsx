import {
  AutoGrid,
  Divider,
  Flex,
  Image,
  Text,
  Tile,
} from '@hubspot/ui-extensions';
import {
  PageBreadcrumbs,
  PageTitle,
} from '@hubspot/ui-extensions/pages';
import POKEMON_OPTIONS from './pokemon.json';

const ARTWORK_BASE_URL = 'https://img.pokemondb.net/artwork';
const ENTRY_IMAGE_WIDTH = 96;

type PokemonOption = { label: string; value: string };

export const CataloguePage = () => {
  const pokemon = POKEMON_OPTIONS as PokemonOption[];

  return (
    <>
      <PageBreadcrumbs>
        <PageBreadcrumbs.PageLink to="/">Home</PageBreadcrumbs.PageLink>
        <PageBreadcrumbs.Current>Catalogue</PageBreadcrumbs.Current>
      </PageBreadcrumbs>

      <PageTitle>Pokémon Catalogue</PageTitle>

      <Divider />

      <Text>A full list of available Pokémon.</Text>

      <AutoGrid columnWidth={ENTRY_IMAGE_WIDTH + 24} gap="md" flexible>
        {pokemon.map((entry) => (
          <Flex
            key={entry.value}
            direction="column"
            align="center"
            gap="xs"
          >
            <Tile>
              <Image
                src={`${ARTWORK_BASE_URL}/${entry.value}.jpg`}
                alt={entry.label}
                width={ENTRY_IMAGE_WIDTH}
              />
            </Tile>
            <Text>{entry.label}</Text>
          </Flex>
        ))}
      </AutoGrid>
    </>
  );
};
