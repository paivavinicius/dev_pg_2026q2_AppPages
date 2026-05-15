import { useEffect, useState } from 'react';
import {
  Divider,
  Flex,
  Image,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
  Tile,
  hubspot,
} from '@hubspot/ui-extensions';
import {
  PageBreadcrumbs,
  PageTitle,
  usePageRoute,
} from '@hubspot/ui-extensions/pages';

// `uid` of the serverless function defined in
// `../functions/pokemon-detail-hsmeta.json`.
const FUNCTION_UID = 'dev_playground_2026_app_pokemon_detail';

const ARTWORK_BASE_URL = 'https://img.pokemondb.net/artwork';
const DETAIL_IMAGE_WIDTH = 450;
const DETAIL_IMAGE_HEIGHT = 400;

type PokemonDetail = {
  name: string;
  types: string[];
  weaknesses: string[];
  strengths: string[];
  height: number;
  weight: number;
  abilities: string[];
  moves: string[];
};

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

const formatList = (items: string[]) =>
  items.length === 0 ? '—' : items.map(capitalize).join(', ');

export const PokemonDetailPage = () => {
  const { params } = usePageRoute();
  const name = params.name;

  const [detail, setDetail] = useState<PokemonDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    hubspot
      .serverless(FUNCTION_UID, { parameters: { name } })
      .then((data) => {
        if (!cancelled) setDetail(data as PokemonDetail);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load details. Please try again.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [name]);

  return (
    <>
      <PageBreadcrumbs>
        <PageBreadcrumbs.PageLink to="/">Home</PageBreadcrumbs.PageLink>
        <PageBreadcrumbs.PageLink to="/pokedex">
          Pokédex
        </PageBreadcrumbs.PageLink>
        <PageBreadcrumbs.Current>{capitalize(name)}</PageBreadcrumbs.Current>
      </PageBreadcrumbs>

      <PageTitle>{capitalize(name)}</PageTitle>

      <Divider />

      {loading && <Text>Loading…</Text>}
      {error && <Text>{error}</Text>}

      {detail && (
        <Flex direction="column" gap="md" align="center">
          <Tile>
            <Image
              src={`${ARTWORK_BASE_URL}/${detail.name}.jpg`}
              alt={detail.name}
              width={DETAIL_IMAGE_WIDTH}
              height={DETAIL_IMAGE_HEIGHT}
            />
          </Tile>
          <Table bordered={true}>
            <TableHead>
              <TableRow>
                <TableHeader>Attribute</TableHeader>
                <TableHeader>Value</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>Type</TableCell>
                <TableCell>{formatList(detail.types)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Weaknesses</TableCell>
                <TableCell>{formatList(detail.weaknesses)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Strengths</TableCell>
                <TableCell>{formatList(detail.strengths)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Height</TableCell>
                {/* PokéAPI returns height in decimetres. */}
                <TableCell>{detail.height / 10} m</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Weight</TableCell>
                {/* PokéAPI returns weight in hectograms. */}
                <TableCell>{detail.weight / 10} kg</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Abilities</TableCell>
                <TableCell>{formatList(detail.abilities)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Moves</TableCell>
                <TableCell>{formatList(detail.moves)}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Flex>
      )}
    </>
  );
};
