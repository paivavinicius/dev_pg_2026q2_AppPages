# Guia de Masterização — HubSpot App Pages (plataforma 2026.03)

Guia interno para construir **App Pages** em apps HubSpot, destilado deste projeto
de exemplo (fork de [hubspotdev/dev_pg_2026q2_AppPages](https://github.com/hubspotdev/dev_pg_2026q2_AppPages))
e das docs oficiais de [UI Extensions](https://developers.hubspot.com/docs/apps/developer-platform/add-features/ui-extensions/overview)
e [App Pages](https://developers.hubspot.com/docs/apps/developer-platform/add-features/ui-extensions/extension-points/app-pages/overview).

> **Ambiente de deploy dos nossos testes:** o portal de demonstração da letsflow
> (ID anotado em `NOTAS-LOCAIS.md`, fora do versionamento). Atenção: a conta de
> produção da letsflow no CLI é OUTRA conta. Antes de subir, autentique a demo com
> `hs account auth` e confira o portal com `hs account info`.

---

## 1. O que são App Pages

- Extensão de UI que dá ao app **páginas completas dentro do HubSpot** (menu → app),
  com **múltiplas rotas, navegação interna, breadcrumbs e ações de header**.
- Substituem o antigo "app home page". São React + SDK `@hubspot/ui-extensions`,
  rodando em sandbox seguro (sem `window`, sem `window.fetch`, sem CSS/`style` livre).
- Acesso do usuário: dropdown do Marketplace (apps recentes) ou URL direta
  `https://app.hubspot.com/app/{HubID}/{appId}`.
- Outros extension points da mesma família: **app cards** (`crm.record.tab`,
  `crm.record.sidebar`, `crm.preview`, `helpdesk.sidebar`) e **settings pages**.
  O conhecimento deste guia (componentes, fetch, serverless) vale para todos.

## 2. Requisitos

| Item | Versão |
|---|---|
| Node.js | 22+ |
| HubSpot CLI (`@hubspot/cli`) | 8.4.0+ (`npm i -g @hubspot/cli`) |
| Plataforma do projeto | `2026.03` (em `hsproject.json`) |
| Conta | qualquer conta que aceite private app (test account serve) |

## 3. Anatomia de um projeto com App Pages

```
projeto/
├── hsproject.json                  # { name, srcDir: "src", platformVersion: "2026.03" }
└── src/app/
    ├── app-hsmeta.json             # componente "app": auth, scopes, permittedUrls
    ├── pages/                      # extensão de páginas (1 componente "page")
    │   ├── pages-hsmeta.json       # { uid, type: "page", config.entrypoint }
    │   ├── Pages.tsx               # entrypoint: router + layout + hubspot.extend
    │   ├── *.tsx                   # um componente por rota
    │   ├── Images/*.png            # assets locais (importáveis direto no TSX)
    │   └── package.json            # @hubspot/ui-extensions + react 18
    └── functions/                  # serverless functions ("app-function")
        ├── *-hsmeta.json           # { uid, type: "app-function", entrypoint, secretKeys }
        ├── *.js                    # exports.main = async (context) => {...}
        └── package.json            # deps das functions (ex.: @hubspot/api-client)
```

Regras dos `-hsmeta.json` (valem para qualquer componente):
- `uid` **único no projeto** — é ele que o código usa para invocar functions.
- `type` define o componente: `app`, `page`, `app-function`, `card`, `settings`…
- Componentes devem ficar nos diretórios canônicos (`app/pages`, `app/functions`,
  `app/cards`…), **sem subdiretórios aninhados** para o hsmeta.
- Só existe **um** componente `app`, **um** `settings`, **um** `webhooks` por projeto.

### As duas variantes do componente `page`: app pages × app home page

O mesmo `type: "page"` cobre dois extension points diferentes — o campo
`config.location` é o que distingue:

| | **App pages** (novo, use este) | **App home page** (antigo, ainda suportado) |
|---|---|---|
| hsmeta | `{ "uid": "…", "type": "page", "config": { "entrypoint": "/app/pages/Pages.tsx" } }` | igual, mas com `"location": "home"` no `config` |
| Registro | `hubspot.extend<'pages'>` | `hubspot.extend<'home'>(({ context }) => …)` |
| Rotas | múltiplas, com `:params` e navegação interna | página única, sem roteador |
| Header | `PageHeader` de `@hubspot/ui-extensions/pages` | `HeaderActions` + `PrimaryHeaderActionButton` (laranja, só 1) + `SecondaryHeaderActionButton` (dropdown, vários) de `@hubspot/ui-extensions/pages/home` |
| Requisito extra | — | CLI 8.8+ e `@hubspot/ui-extensions` 0.10+ para header actions |

Para apps novos, prefira sempre **app pages** — roteamento e passagem de
parâmetros entre páginas só existem nele.

### app-hsmeta.json (exemplo mínimo deste repo)

```json
{
  "uid": "meu_app",
  "type": "app",
  "config": {
    "name": "Meu App",
    "description": "…",
    "distribution": "private",
    "auth": {
      "type": "static",
      "requiredScopes": ["oauth", "crm.objects.contacts.read", "crm.objects.contacts.write"]
    },
    "permittedUrls": {
      "fetch": ["https://api.hubapi.com"],
      "iframe": [],
      "img": ["https://img.pokemondb.net"]
    }
  }
}
```

- `distribution: "private"` + `auth.type: "static"` → private app com token estático
  auto-injetado nas functions (`PRIVATE_APP_ACCESS_TOKEN`).
- `distribution: "marketplace"` exige `auth.type: "oauth"` e **não permite app-functions**
  (e passa por revisão técnica da HubSpot para as app pages).
- **Toda URL externa** usada em `hubspot.fetch` (fetch) ou `<Image src>` remota (img)
  precisa estar em `permittedUrls`, senão é bloqueada.

## 4. O roteador — coração das App Pages

Entrypoint (`Pages.tsx`) — padrão completo usado neste repo:

```tsx
import { hubspot } from '@hubspot/ui-extensions';
import { createPageRouter, PageHeader, PageRoutes } from '@hubspot/ui-extensions/pages';

const PageLayout = ({ children }) => (
  <>
    <PageHeader>
      <PageHeader.PrimaryAction>
        <PageHeader.Link href="https://…">Ação primária</PageHeader.Link>
      </PageHeader.PrimaryAction>
      <PageHeader.SecondaryActions>
        <PageHeader.Link onClick={() => {}}>Ação secundária</PageHeader.Link>
      </PageHeader.SecondaryActions>
    </PageHeader>
    {children}
  </>
);

const PageRouter = createPageRouter(
  <PageRoutes layoutComponent={PageLayout}>
    <PageRoutes.IndexRoute component={HomePage} />
    <PageRoutes.Route path="/pokedex" component={PokedexPage} />
    <PageRoutes.Route path="/pokedex/:name" component={PokemonDetailPage} />
  </PageRoutes>,
);

hubspot.extend<'pages'>(() => <PageRouter />);
```

Peças (todas de `@hubspot/ui-extensions/pages`):

| API | Uso |
|---|---|
| `createPageRouter(<PageRoutes/>)` | cria o componente-raiz do app |
| `PageRoutes` + `layoutComponent` | envolve TODAS as rotas com UI compartilhada (header, nav) |
| `PageRoutes.IndexRoute` | rota raiz `/` |
| `PageRoutes.Route path="/x"` | rota nomeada; suporta `:param` e wildcard |
| `usePageRoute()` | dentro da página: `const { params } = usePageRoute()` → `params.name` |
| `PageLink to="/x"` | navegação interna (client-side) entre rotas |
| `PageTitle` | título (H1) da página |
| `PageBreadcrumbs` + `.PageLink` / `.Current` | trilha de navegação |
| `PageHeader` + `.PrimaryAction` / `.SecondaryActions` / `.Link` | botões no header do app |
| `hubspot.extend<'pages'>(() => …)` | registra a extensão no ponto `pages` |

Padrão de página típico (todas as páginas deste repo seguem):

```tsx
export const MinhaPage = () => (
  <>
    <PageBreadcrumbs>
      <PageBreadcrumbs.PageLink to="/">Home</PageBreadcrumbs.PageLink>
      <PageBreadcrumbs.Current>Minha Página</PageBreadcrumbs.Current>
    </PageBreadcrumbs>
    <PageTitle>Minha Página</PageTitle>
    <Divider />
    {/* conteúdo */}
  </>
);
```

Rota com parâmetro ([PokemonDetailPage.tsx](src/app/pages/PokemonDetailPage.tsx)):
`path="/pokedex/:name"` → `usePageRoute().params.name`, com `useEffect` refazendo o
fetch quando o param muda (e flag `cancelled` no cleanup para evitar setState órfão).

## 5. Componentes de UI

- Importe **apenas** de `@hubspot/ui-extensions` (e `/pages`, `/crm`). Nada de HTML puro.
- **Não existe prop `style`** — layout se faz com `Flex`, `Box`, `AutoGrid`, `Tile`,
  `Spacer`, `Divider`, e props documentadas (`gap`, `align`, `justify`, `alignSelf`…).
- Usados neste repo: `Flex`, `Box`, `AutoGrid`, `Tile`, `Spacer`, `Divider`, `Heading`,
  `Text` (com `inline` e `format={{ fontWeight: 'bold' }}`), `Image`, `Icon`,
  `Illustration`, `Select`, `Button`, `Table` (+ `TableHead/Body/Row/Header/Cell`).
- Imagens: importe PNG local (`import img from './Images/x.png'`) ou use URL remota
  **liberada em `permittedUrls.img`**.
- Contexto do usuário/portal: `const { user } = useExtensionContext<'pages'>()`
  → `user.firstName` etc. ([HomePage.tsx](src/app/pages/HomePage.tsx)).
- CRM components (`@hubspot/ui-extensions/crm`) existem para cards, mas não em settings.

## 6. O SDK: contexto, actions, hooks e utilitários

Referência: [UI Extensions SDK](https://developers.hubspot.com/docs/apps/developer-platform/add-features/ui-extensions/ui-extensions-sdk/overview).

### Registro e contexto
- `hubspot.extend(({ context, actions }) => <Component />)` — o callback recebe
  `context` (usuário autenticado, conta, localização da extensão) e `actions`.
  Nas App Pages usamos a forma tipada `hubspot.extend<'pages'>`.
- Alternativa via hooks (preferida dentro de sub-componentes):
  `useExtensionContext()`, `useExtensionActions()`, ou `useExtensionApi()` (os dois juntos).

### Actions universais (todos os extension points)

| Action | Faz |
|---|---|
| `addAlert` | exibe banner de alerta para o usuário |
| `reloadPage` | recarrega a página atual |
| `copyTextToClipboard` | copia texto para o clipboard |
| `openIframeModal` | abre um iframe em modal (origem precisa estar em `permittedUrls.iframe`) |
| `closeOverlay` | fecha overlay/modal aberto |

Actions específicas de CRM (só em `crm.record.tab`, `crm.record.sidebar`,
`crm.preview`, `helpdesk.sidebar` — ou seja, **cards**, não app pages):
`fetchCrmObjectProperties`, `refreshObjectProperties`, `onCrmPropertiesUpdate`.

### Hooks

| Hook (de `@hubspot/ui-extensions`) | Uso |
|---|---|
| `useExtensionApi` | contexto + actions num hook só |
| `useExtensionContext` | dados do usuário/conta/local da extensão |
| `useExtensionActions` | as actions acima |
| `useCrmSearch` | busca registros do CRM por query ou filtros estruturados |
| `useDebounce` | debounce de valores que mudam rápido (ex.: campo de busca) |

De `@hubspot/ui-extensions/crm` (contexto de registro — cards): `useCrmProperties`,
`useAssociations`. Não usar em app pages/settings.

Nota: os hooks do SDK já lidam com arrays/objetos inline — não é preciso memoizar
argumentos com `useMemo`.

### Utilitários e DX
- `formatCrmProperties` — aplica a formatação de exibição da HubSpot a valores
  crus de propriedades (vindos de fetch/serverless).
- `logger.info|debug|warn|error('msg')` — logs visíveis no painel do app na HubSpot
  (e no painel local com `hs project dev`).
- Testes: módulo `@hubspot/ui-extensions/testing` (render de componentes, query da
  árvore, mock de contexto/actions).
- Lint: `@hubspot/eslint-config-ui-extensions` pega APIs de browser inválidas.
- TypeScript: no `tsconfig.json` use `"lib": ["ES2020", "WebWorker"]` para excluir
  os tipos do DOM (que não existem no sandbox) — é o que este repo faz.

## 7. Dados: as três vias

### 7.1 `hubspot.serverless(uid, { parameters })` — via preferida
Chama uma app-function do próprio projeto pelo **uid** do hsmeta:

```tsx
const data = await hubspot.serverless('pokemon_family_lookup', {
  parameters: { name: 'charmeleon' },
});
```

### 7.2 `hubspot.fetch(url)` — chamada direta do front
- Só URLs **HTTPS absolutas** presentes em `permittedUrls.fetch` (nunca localhost/relativa).
- Limites: payload 1 MB por direção; timeout 15 s (máx. 120 s); 20 requisições
  concorrentes por app/conta; único header custom permitido é `Authorization`.
- **Não autentica contra APIs da própria HubSpot** — para isso use serverless function.
- Dev local: proxy via `local.json` ao lado do app-hsmeta
  (`{ "proxy": { "https://api.exemplo.com": "http://localhost:8080" } }` — sem paths).

### 7.3 Serverless functions — backend dentro da HubSpot
Formato ([ContactsLookup.js](src/app/functions/ContactsLookup.js)):

```js
exports.main = async (context) => {
  const { name } = context.parameters || {};      // parâmetros vindos da página
  const token = process.env.PRIVATE_APP_ACCESS_TOKEN; // auto-injetado (app static instalado)
  const res = await fetch('https://api.hubapi.com/crm/v3/objects/contacts/search', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ /* … */ }),
  });
  if (!res.ok) throw new Error(`CRM API ${res.status}`); // erro vira reject na página
  return await res.json();                        // retorno vira resolve na página
};
```

- hsmeta: `{ "uid": "contacts_lookup", "type": "app-function", "config": { "entrypoint": "/app/functions/ContactsLookup.js", "secretKeys": [] } }`
  — o `entrypoint` é caminho absoluto a partir de `srcDir`.
- `fetch` global disponível (Node 22); deps extras vão no `package.json` da pasta.
- Segredos: `hs secret add NOME valor` + listar em `secretKeys` → `process.env.NOME`.
- Tipos: **private** (só o app chama) e **endpoint** (URL pública exposta).
- Logs: `hs project logs`.
- O token do app instalado (`PRIVATE_APP_ACCESS_TOKEN`) só existe **na function**,
  nunca no front — é assim que se fala com a API do CRM com os scopes do app.

## 8. Fluxo de trabalho (do zero ao ar)

```bash
# 1. Autenticar no portal alvo (demo letsflow — ID em NOTAS-LOCAIS.md)
hs account auth            # gera/cola Personal Access Key
hs account use             # se já existir no config
hs account info            # SEMPRE conferir o portal antes de subir

# 2. Dependências
hs project install-deps

# 3. Subir (bundle + build + deploy; 1º upload também registra o app)
hs project upload

# 4. Abrir no HubSpot e INSTALAR o app
hs project open            # → app → aba Distribution → "Install Now" → Connect App
#   (sem instalar, PRIVATE_APP_ACCESS_TOKEN não existe e functions de CRM falham)

# 5. Iterar com hot reload (páginas mostram tag "Developing locally")
hs project dev             # edits em .tsx re-renderizam na hora
#   OBS 1: hs project dev NÃO substitui o upload — rode `hs project upload` pra persistir
#   OBS 2: mudanças em *-hsmeta.json ou package.json exigem REINICIAR o dev server
#          (hot reload só cobre os arquivos React)

# 6. Depurar
hs project logs            # logs das serverless functions
hs project list-builds     # builds recentes
```

Para criar um projeto novo do zero: `hs project create` (interativo) e depois
`hs project add` para adicionar features (pages, functions, cards…). Exemplos
oficiais por versão de plataforma: [hubspot-project-components](https://github.com/HubSpot/hubspot-project-components).

## 9. Checklist para um novo app com App Pages

1. `hsproject.json` com `platformVersion: "2026.03"` e `srcDir: "src"`.
2. `src/app/app-hsmeta.json`: nome, `distribution`, scopes mínimos, `permittedUrls`
   (fetch/img/iframe) para TODA origem externa que o app usar.
3. `src/app/pages/pages-hsmeta.json` apontando para o entrypoint TSX.
4. Entrypoint com `createPageRouter` + `PageRoutes` + `layoutComponent` +
   `hubspot.extend<'pages'>`.
5. Uma página por rota; breadcrumbs + `PageTitle` em todas; `PageLink` para navegar.
6. Dados de CRM/API HubSpot → sempre via app-function com `PRIVATE_APP_ACCESS_TOKEN`.
7. APIs externas → `hubspot.serverless` (lógica no back) ou `hubspot.fetch` (direto,
   respeitando limites e permittedUrls).
8. `hs project upload` → instalar app na aba Distribution → testar → `hs project dev`
   para iterar.

## 10. Pegadinhas conhecidas

- **Esquecer de instalar o app** após o primeiro upload → functions sem token.
- **URL fora de `permittedUrls`** → fetch/imagem silenciosamente bloqueados.
- **`style` prop** não existe nos componentes — use props de layout.
- **`window` não existe** no sandbox (nem `window.fetch`, nem DOM APIs).
- `uid` duplicado no projeto → falha de validação (`hs project validate` ajuda).
- Marketplace: exige OAuth, proíbe app-functions e passa por revisão da HubSpot.
- Scopes de dados sensíveis bloqueiam `hubspot.fetch`/serverless em app cards.
- PokéAPI/Trainer Guide deste exemplo: precisa da propriedade custom `demo_contact`
  (checkbox) e contatos marcados — ver [README](README.md) passo 4 e [sample-contacts.csv](sample-contacts.csv).
- Confundir contas do CLI: `letsflow-prod` NÃO é o portal de demonstração — os IDs
  corretos estão em `NOTAS-LOCAIS.md` (não versionado). Sempre `hs account info` antes do upload.
