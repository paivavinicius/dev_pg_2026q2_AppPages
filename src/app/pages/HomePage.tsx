import {
  Divider,
  Flex,
  Text,
  useExtensionContext,
} from '@hubspot/ui-extensions';
import {
  PageBreadcrumbs,
  PageLink,
  PageTitle,
} from '@hubspot/ui-extensions/pages';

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

      <Flex direction="column" gap="sm">
        <PageLink to="/pokedex">Pokédex</PageLink>
        <PageLink to="/docs">Documentation</PageLink>
      </Flex>
    </>
  );
};
