import {
  Divider,
  Flex,
  Text,
  useExtensionContext,
  Image,
  Tile,
  Box,
} from '@hubspot/ui-extensions';
import {
  PageBreadcrumbs,
  PageLink,
  PageTitle,
} from '@hubspot/ui-extensions/pages';
import ashKetchum from './Ash-ketchum.png';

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
      <Flex direction="row"gap="sm"> 
        <Box alignSelf="start">  
          <Tile>
            <Image
              src={ashKetchum}
              alt="Pokédex"
              width={300}
              height={500}
            />
          </Tile>
        </Box>
      </Flex>

      <Flex direction="column" gap="sm">
        <PageLink to="/pokedex">Access the Pokédex</PageLink>
        <PageLink to="/docs">App Documentation</PageLink>
      </Flex>
    </>
  );
};
