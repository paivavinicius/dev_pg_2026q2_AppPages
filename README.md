# Developer-Playground-2026q2-AppPages

A demo HubSpot private app built on the `2026.03` developer platform. It
showcases app pages with paginated routing, serverless functions calling both
external (PokéAPI) and HubSpot CRM APIs, and a small UI that turns each CRM
contact into a Pokémon "rating."

## What's in here

- An **app pages** extension with five routes: Home, Pokédex, a Pokémon
  detail page, a Catalogue, and a Trainer Guide.
- Three **serverless functions** — two for PokéAPI lookups, one for reading
  CRM contacts.
- A **static-auth private app** scoped for reading and writing contacts.

## Prerequisites

- A HubSpot account in which you can install a private app (a [developer
  test account](https://developers.hubspot.com/docs/getting-started/account-types)
  works).
- **Node.js 22+** — required by platform version `2026.03`.
- **HubSpot CLI `8.4.0`** or newer:
  ```bash
  npm install -g @hubspot/cli
  hs --version
  ```

## Setup: from clone to viewing the homepage in HubSpot

1. **Clone the repo and enter it:**
   ```bash
   git clone https://github.com/hubspotdev/dev_pg_2026q2_AppPages.git
   cd dev_pg_2026q2_AppPages
   ```

2. **Authenticate the CLI against your HubSpot account.**
   Follow the prompt to generate a Personal Access Key and paste it back:
   ```bash
   hs account auth
   hs account info   # OPTIONAL: to check which portal you're pointed at
   ```

3. **Install local dependencies**
   ```bash
   hs project install-deps
   ```

4. **(Optional — only needed for the Trainer Guide page)** 
   Create a custom contact property called `demo_contact` so the page can scope its lookup to demo data:
   - HubSpot → **Settings → Properties → Contacts → Create property**
   - Internal name: `demo_contact`, Field type: **Single checkbox**, label:
     "Demo Contact"
   - A CSV file [sample-contacts.csv](/sample-contacts.csv) is available with demo contacts that you can upload to your test portal using the [HubSpot Import Tool](https://knowledge.hubspot.com/import-and-export/import-records-for-a-single-object)
   - Alternatively tag a handful of contacts with `Demo Contact = Yes`, and make sure they
     have a **Job title** and **Lead status** set so the search function in
     [src/app/pages/TrainerGuidePage.tsx](src/app/pages/TrainerGuidePage.tsx)
     has something to match against.

5. **Upload and deploy the project** to the account you just authed with:

   ```bash

   hs project upload

   ```

   The CLI bundles the project, builds it, and (by default) deploys it.
   On the first upload, the app is also installed in the account.

6. **Open the app in HubSpot.**
  Can be done via the browser or via terminal:

   ```bash

   hs project open  # Opens the project's page in the HubSpot UI.

   ```
   From there click into the app — the **Home** page opens first, with `PageLink` tiles into
   the Pokédex, Catalogue, and Trainer Guide routes.

7. **(Optional) Iterate locally with hot-reload:**
   ```bash
   hs project dev
   ```
   While that's running, UI extensions show a "Developing locally" tag in
   HubSpot, and saving JSX/TSX files re-renders the page immediately. No
   re-upload required for UI changes; you still need `hs project upload`
   after editing a serverless function or any `-hsmeta.json` config file.

## HubSpot project features and where they live

The project follows the standard
[2026.03 directory layout](https://developers.hubspot.com/docs/apps/developer-platform/build-apps/create-an-app):

| Feature                       | What it does                                                                                       | Where it lives                                                                                                                    |
| ----------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Project config**            | Declares the project name, source dir, and platform version.                                       | [`hsproject.json`](hsproject.json)                                                                                                |
| **App component**             | The private app: distribution, auth type, required scopes, and allowed URLs for `hubspot.fetch` and images. | [`src/app/app-hsmeta.json`](src/app/app-hsmeta.json)                                                                              |
| **App pages extension**       | A React multi-page experience inside HubSpot, with a client-side router, breadcrumbs, and `PageLink` in-app navigation. | [`src/app/pages/pages-hsmeta.json`](src/app/pages/pages-hsmeta.json) (config), [`src/app/pages/Pages.tsx`](src/app/pages/Pages.tsx) (router entry) |
| **Page components**           | One file per route, plus a shared `EvolutionChain` component and the static `pokemon.json` list.   | [`src/app/pages/`](src/app/pages/)                                                                                                |
| **Serverless functions**      | Server-side handlers invoked via `hubspot.serverless(uid, …)` from the pages. Each function has a JS entrypoint and a `*-hsmeta.json` config that defines its `uid`. | [`src/app/functions/`](src/app/functions/)                                                                                        |
| **Local proxy (per-dev)**     | Optional `local.json` next to `app-hsmeta.json` that proxies `hubspot.fetch` calls to a localhost backend during `hs project dev`. | Not committed — see [CLAUDE.md](CLAUDE.md#local-proxy-configuration-localjson)                                                    |

### App pages in this repo

All routes are wired in [src/app/pages/Pages.tsx](src/app/pages/Pages.tsx).

| Route               | Component                                                         | What it shows                                                                                                                                  |
| ------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                 | [HomePage](src/app/pages/HomePage.tsx)                            | Welcome page with the current HubSpot user's first name, plus an `AutoGrid` of tile links into each feature.                                   |
| `/pokedex`          | [PokedexPage](src/app/pages/PokedexPage.tsx)                      | Select a Pokémon → the page calls a serverless function that fetches its evolution chain and base stats from PokéAPI.                          |
| `/pokedex/:name`    | [PokemonDetailPage](src/app/pages/PokemonDetailPage.tsx)          | Larger artwork plus a detail table (types, weaknesses, strengths, moves, abilities). Backed by a separate serverless function.                 |
| `/catalogue`        | [CataloguePage](src/app/pages/CataloguePage.tsx)                  | Grid view of every Pokémon in [`pokemon.json`](src/app/pages/pokemon.json).                                                                    |
| `/trainer-guide`    | [TrainerGuidePage](src/app/pages/TrainerGuidePage.tsx)            | CRM contact lookup. The page calls a serverless function that returns demo contacts; the selected contact's `hs_lead_status` and `jobtitle` are each mapped to a Pokémon rating. |
| `/docs`             | [DocsPage](src/app/pages/DocsPage.tsx)                            | Placeholder documentation page.                                                                                                                |

### Serverless functions in this repo

Each function pairs a JS entrypoint with an `*-hsmeta.json` config that
defines the unique `uid` callers reference via `hubspot.serverless(uid)`.

| Function                                                                 | `uid`                                              | Purpose                                                                                                          |
| ------------------------------------------------------------------------ | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [PokemonFamilyLookup.js](src/app/functions/PokemonFamilyLookup.js)       | `pokemon_family_lookup`                            | Fetches a Pokémon's evolution chain and basic stats from PokéAPI. Called by `PokedexPage`.                       |
| [PokemonDetail.js](src/app/functions/PokemonDetail.js)                   | `pokemon_detail`                                   | Fetches a Pokémon's full profile (types, weaknesses, moves) from PokéAPI. Called by `PokemonDetailPage`.         |
| [ContactsLookup.js](src/app/functions/ContactsLookup.js)                 | `contacts_lookup`                                  | Reads CRM contacts marked `demo_contact = true` via the HubSpot CRM v3 API, using the auto-injected `PRIVATE_APP_ACCESS_TOKEN` secret. Called by `TrainerGuidePage`. |

`hubspot.fetch` from a page is for calling *your* backends (HubSpot signs
the request but does **not** attach a HubSpot auth token). Calls into
HubSpot's own CRM API therefore happen inside serverless functions, where
the app's installed access token is available as `process.env.PRIVATE_APP_ACCESS_TOKEN`.

## Useful commands

| Command                | What it does                                                              |
| ---------------------- | ------------------------------------------------------------------------- |
| `hs project upload`    | Bundle, build, and deploy the project to the connected portal.            |
| `hs project deploy`    | Promote a previously uploaded build.                                      |
| `hs project dev`       | Local dev server with hot-reload for UI extensions.                       |
| `hs project list-builds` | List recent builds for the project.                                     |
| `hs project logs`      | Stream logs for the deployed serverless functions.                        |
| `hs project open`      | Open the project's page in the HubSpot UI in your default browser.        |
| `hs account use`       | Switch which portal subsequent `hs project …` commands target.            |

## Troubleshooting

- **Trainer Guide says "Could not load contacts — HTTP 401":** the app isn't
  installed in the portal `hs` is pointed at, or scopes were updated since
  the last install. Re-run `hs project upload` and reinstall / re-authorize
  the app in HubSpot.
- **Dropdown is empty:** create the `demo_contact` property (see step 4)
  and tag some contacts with it. The lookup uses
  `POST /crm/v3/objects/contacts/search` with `demo_contact = "true"`.
- **Stuck on "Developing locally" tag in HubSpot:** that's expected while
  `hs project dev` is running. Stop the dev server to return to the deployed
  build.
