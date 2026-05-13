import { hubspot } from '@hubspot/ui-extensions';
import {
  createPageRouter,
  PageHeader,
  PageRoutes,
} from '@hubspot/ui-extensions/pages';
import { HomePage } from './HomePage';
import { PokedexPage } from './PokedexPage';
import { PokemonDetailPage } from './PokemonDetailPage.tsx';
import { CataloguePage } from './CataloguePage.tsx';
import { TrainerGuidePage } from './TrainerGuidePage.tsx';
import { DocsPage } from './DocsPage';

const PageLayout = ({ children }) => {
  return (
    <>
      <PageHeader>
        <PageHeader.PrimaryAction>
          <PageHeader.Link href="https://developers.hubspot.com/docs/apps/developer-platform/add-features/ui-extensions/extension-points/app-pages/overview">
            HubSpot App Docs
          </PageHeader.Link>
        </PageHeader.PrimaryAction>
        <PageHeader.SecondaryActions>
          <PageHeader.Link href="https://developers.hubspot.com/docs/apps/developer-platform/add-features/ui-extensions/ui-components/overview#accordion">
            HubSpot UI Components
          </PageHeader.Link>
          <PageHeader.Link href="https://developers.hubspot.com/docs/apps/developer-platform/add-features/ui-extensions/extension-points/app-pages/overview">
            App Pages Overview
          </PageHeader.Link>
        </PageHeader.SecondaryActions>
      </PageHeader>
      {children}
    </>
  );
};

const PageRouter = createPageRouter(
  <PageRoutes layoutComponent={PageLayout}>
    <PageRoutes.IndexRoute component={HomePage} />
    <PageRoutes.Route path="/pokedex" component={PokedexPage} />
    <PageRoutes.Route path="/pokedex/:name" component={PokemonDetailPage} />
    <PageRoutes.Route path="/catalogue" component={CataloguePage} />
    <PageRoutes.Route path="/trainer-guide" component={TrainerGuidePage} />
    <PageRoutes.Route path="/docs" component={DocsPage} />
  </PageRoutes>,
);

hubspot.extend<'pages'>(() => <PageRouter />);
