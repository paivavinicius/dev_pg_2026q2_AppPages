import {
  AutoGrid,
  Divider,
  Flex,
  Text,
  useExtensionContext,
  Image,
  Illustration,
  Tile,
  Box,
  Heading,
  Spacer,
  Icon,
} from '@hubspot/ui-extensions';
import {
  PageBreadcrumbs,
  PageLink,
  PageTitle,
} from '@hubspot/ui-extensions/pages';
import ashKetchum from './Images/Ash-ketchum.png';
import pokedex from './Images/pokedex.png';
import pokemon_reading from './Images/pokemon-reading.png';
import pokemon_catalogue from './Images/pokemon-catalogue.png';
import pokemon_trainer from './Images/pokemon-trainer.png';

export const HomePage = () => {
  const { user } = useExtensionContext<'pages'>();

  return (
    <>
      <PageBreadcrumbs>
        <PageBreadcrumbs.Current>Home</PageBreadcrumbs.Current>
      </PageBreadcrumbs>

      <PageTitle>{`Welcome Trainer ${user.firstName}`}</PageTitle>

      <Divider />

      <Text>
        This is a demo HubSpot app showcasing app pages, in-app
        navigation, and serverless functions. Use the links below to
        explore.
      </Text>
      <Flex direction="column" gap="sm" justify="center" align="center"> 
          <Tile>
            <Image
              src={ashKetchum}
              alt="Ash Ketchum"
              width={300}
              height={600}
            />
          </Tile>
        <Flex direction="row" gap="md" align="stretch" justify="center">
          <Box alignSelf='center'>
            <PageLink to="/pokedex">            
              <Heading>Access The Pokédex</Heading>
            </PageLink>

            <Spacer />
            
            <Tile compact={true}>
              <PageLink to="/pokedex">            
                  <Image
                    src={pokedex}
                    alt="Pokédex"
                    width={250}
                    height={200}
                  />
              </PageLink>
            </Tile>
          </Box>

          <Box alignSelf={"center"}>
            <PageLink to="/trainer-guide">
              <Heading>Trainer Guide</Heading>
            </PageLink>

            <Spacer />

            <Tile compact={true}>
              <PageLink to="/trainer-guide">
                <Image
                    src={pokemon_trainer}
                    alt="Pokemon Trainer Guide"
                    width={250}
                    height={200}
                  />
              </PageLink>
            </Tile>
          </Box>

          <Box alignSelf={"center"}>
            <PageLink to="/catalogue">
              <Heading>Pokemon List</Heading>
            </PageLink>

            <Spacer />

            <Tile compact={true}>
              <PageLink to="/catalogue">
                <Image
                    src={pokemon_catalogue}
                    alt="Pokemon Catalogue"
                    width={250}
                    height={200}
                  />
              </PageLink>
            </Tile>
          </Box>

          <Box alignSelf={"center"}>
            <PageLink to="/docs">
              <Heading>App Documentation</Heading>
            </PageLink>

            <Spacer />

            <Tile compact={true}>
              <PageLink to="/docs">
                <Image
                    src={pokemon_reading}
                    alt="Pokemon Reading"
                    width={250}
                    height={200}
                  />
              </PageLink>
            </Tile>
          </Box>
        </Flex>
      </Flex>
    </>
  );
};
