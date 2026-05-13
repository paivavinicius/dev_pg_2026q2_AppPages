import {
  Flex,
  Heading,
  Image,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
  Tile,
} from '@hubspot/ui-extensions';
import { PageLink } from '@hubspot/ui-extensions/pages';

// Artwork host. Image URLs must also be allowlisted in
// `permittedUrls.img` of `../app-hsmeta.json`.
const ARTWORK_BASE_URL = 'https://img.pokemondb.net/artwork';

const SELECTED_IMAGE_WIDTH = 280;
const STAGE_IMAGE_WIDTH = 130;

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

export type PokemonStats = {
  height: number;
  weight: number;
  abilities: string[];
};

type EvolutionChainProps = {
  stages: string[];
  selected: string;
  stats: PokemonStats;
  onSelect: (name: string) => void;
};

// Renders a row of evolution stages with the selected stage shown
// larger. Click any non-selected stage image to change the selection;
// the stats table is rendered under the currently selected stage.
export const EvolutionChain = ({
  stages,
  selected,
  stats,
  onSelect,
}: EvolutionChainProps) => (
  <Flex direction="row" align="start" gap="md">
    {stages.map((stageName) => (
      <EvolutionStage
        key={stageName}
        name={stageName}
        isSelected={stageName === selected}
        stats={stageName === selected ? stats : undefined}
        onSelect={onSelect}
      />
    ))}
  </Flex>
);

type EvolutionStageProps = {
  name: string;
  isSelected: boolean;
  stats?: PokemonStats;
  onSelect: (name: string) => void;
};

const EvolutionStage = ({
  name,
  isSelected,
  stats,
  onSelect,
}: EvolutionStageProps) => (
  <Flex direction="column" align="center" gap="sm">
    <Tile>
      <Image
        src={`${ARTWORK_BASE_URL}/${name}.jpg`}
        alt={name}
        width={isSelected ? SELECTED_IMAGE_WIDTH : STAGE_IMAGE_WIDTH}
        onClick={isSelected ? undefined : () => onSelect(name)}
      />
    </Tile>
    {isSelected ? (
      <Heading>{capitalize(name)}</Heading>
    ) : (
      <Text>{capitalize(name)}</Text>
    )}
    {stats && <StatsTable stats={stats} />}
    {isSelected && (
      <PageLink to={`/pokedex/${name}`}>View details</PageLink>
    )}
  </Flex>
);

const StatsTable = ({ stats }: { stats: PokemonStats }) => (
  <Table bordered={true}>
    <TableHead>
      <TableRow>
        <TableHeader>Stat</TableHeader>
        <TableHeader>Value</TableHeader>
      </TableRow>
    </TableHead>
    <TableBody>
      <TableRow>
        <TableCell>Height</TableCell>
        {/* PokéAPI returns height in decimetres. */}
        <TableCell>{stats.height / 10} m</TableCell>
      </TableRow>
      <TableRow>
        <TableCell>Weight</TableCell>
        {/* PokéAPI returns weight in hectograms. */}
        <TableCell>{stats.weight / 10} kg</TableCell>
      </TableRow>
      <TableRow>
        <TableCell>Abilities</TableCell>
        <TableCell>{stats.abilities.map(capitalize).join(', ')}</TableCell>
      </TableRow>
    </TableBody>
  </Table>
);
