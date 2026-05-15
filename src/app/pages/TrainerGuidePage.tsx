import { useEffect, useState } from 'react';
import {
  Divider,
  Flex,
  Heading,
  Image,
  Select,
  Spacer,
  Text,
  Tile,
  hubspot,
} from '@hubspot/ui-extensions';
import {
  PageBreadcrumbs,
  PageTitle,
} from '@hubspot/ui-extensions/pages';

// `uid` of the serverless function defined in
// `../functions/contacts-lookup-hsmeta.json`.
const CONTACTS_FUNCTION_UID = 'dev_playground_2026_app_contacts_lookup';

const ARTWORK_BASE_URL = 'https://img.pokemondb.net/artwork';
const RATING_IMAGE_WIDTH = 280;

type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  leadStatus: string | null;
  jobTitle: string | null;
};

type ContactsResponse = {
  contacts: Contact[];
};

type Rating = {
  // pokemondb.net artwork slug.
  slug: string;
  label: string;
  flavour: string;
};

// Sample mapping of HubSpot's standard `hs_lead_status` values to a
// Pokémon rating. Portals with custom status values fall through to
// `UNKNOWN_RATING`.
const RATING_BY_STATUS: Record<string, Rating> = {
  NEW: {
    slug: 'pichu',
    label: 'Pichu',
    flavour: 'Fresh out of the egg — show them the ropes.',
  },
  OPEN: {
    slug: 'pidgey',
    label: 'Pidgey',
    flavour: 'Common and approachable — easy to engage early.',
  },
  IN_PROGRESS: {
    slug: 'pikachu',
    label: 'Pikachu',
    flavour: 'Active and energised — keep the momentum going.',
  },
  OPEN_DEAL: {
    slug: 'charmeleon',
    label: 'Charmeleon',
    flavour: 'Heating up — close before it cools.',
  },
  CONNECTED: {
    slug: 'charizard',
    label: 'Charizard',
    flavour: 'Fully engaged — a high-value relationship.',
  },
  ATTEMPTED_TO_CONTACT: {
    slug: 'ekans',
    label: 'Ekans',
    flavour: 'Slippery — they keep evading the call.',
  },
  BAD_TIMING: {
    slug: 'snorlax',
    label: 'Snorlax',
    flavour: 'Resting — circle back later.',
  },
  UNQUALIFIED: {
    slug: 'magikarp',
    label: 'Magikarp',
    flavour: 'Weak signal for now — maybe one day they evolve.',
  },
};

const UNKNOWN_RATING: Rating = {
  slug: 'mr-mime',
  label: 'Mr. Mime',
  flavour: 'No lead status set — a mystery trainer.',
};

type TypeRating = {
  type: string;
  pokemonSlug: string;
  pokemonLabel: string;
  flavour: string;
};

// Job-title keyword → Pokémon type rating. First match wins, so the
// ordering encodes priority (more specific roles first).
const JOB_TITLE_RATINGS: Array<{ matcher: RegExp; rating: TypeRating }> = [
  {
    matcher: /\b(engineer|developer|software|devops|sre|architect|programmer)\b/i,
    rating: {
      type: 'Steel',
      pokemonSlug: 'steelix',
      pokemonLabel: 'Steelix',
      flavour: 'Forged in code — sturdy and precise.',
    },
  },
  {
    matcher: /\b(marketing|brand|growth|content|seo)\b/i,
    rating: {
      type: 'Psychic',
      pokemonSlug: 'alakazam',
      pokemonLabel: 'Alakazam',
      flavour: 'Reads the audience — five steps ahead.',
    },
  },
  {
    matcher: /\b(sales|bdr|sdr|account executive|business development)\b/i,
    rating: {
      type: 'Fire',
      pokemonSlug: 'charizard',
      pokemonLabel: 'Charizard',
      flavour: 'Brings the heat — closes deals.',
    },
  },
  {
    matcher: /\b(design|designer|creative|art|ux|ui)\b/i,
    rating: {
      type: 'Fairy',
      pokemonSlug: 'clefable',
      pokemonLabel: 'Clefable',
      flavour: 'A touch of magic in every pixel.',
    },
  },
  {
    matcher: /\b(support|customer success|service)\b/i,
    rating: {
      type: 'Water',
      pokemonSlug: 'squirtle',
      pokemonLabel: 'Squirtle',
      flavour: 'Cool under pressure — keeps customers afloat.',
    },
  },
  {
    matcher: /\b(finance|accountant|controller|cfo)\b/i,
    rating: {
      type: 'Rock',
      pokemonSlug: 'golem',
      pokemonLabel: 'Golem',
      flavour: 'Rock-solid balance sheets.',
    },
  },
  {
    matcher: /\b(hr|people|recruiter|talent)\b/i,
    rating: {
      type: 'Grass',
      pokemonSlug: 'bulbasaur',
      pokemonLabel: 'Bulbasaur',
      flavour: 'Grows the team from the roots.',
    },
  },
  {
    matcher: /\b(ceo|founder|president|owner|cofounder)\b/i,
    rating: {
      type: 'Dragon',
      pokemonSlug: 'dragonite',
      pokemonLabel: 'Dragonite',
      flavour: 'Leads from the front.',
    },
  },
];

const UNKNOWN_TYPE_RATING: TypeRating = {
  type: 'Normal',
  pokemonSlug: 'ditto',
  pokemonLabel: 'Ditto',
  flavour: 'No clear role — adapts to anything.',
};

const typeRatingFor = (jobTitle: string | null): TypeRating => {
  if (!jobTitle) return UNKNOWN_TYPE_RATING;
  for (const { matcher, rating } of JOB_TITLE_RATINGS) {
    if (matcher.test(jobTitle)) return rating;
  }
  return UNKNOWN_TYPE_RATING;
};

const displayName = (contact: Contact) => {
  const fullName = `${contact.firstName} ${contact.lastName}`.trim();
  return fullName || contact.email || `Contact ${contact.id}`;
};

const ratingFor = (status: string | null): Rating =>
  (status && RATING_BY_STATUS[status]) || UNKNOWN_RATING;

export const TrainerGuidePage = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = (await hubspot.serverless(
          CONTACTS_FUNCTION_UID,
        )) as ContactsResponse;
        if (cancelled) return;
        setContacts(data.contacts ?? []);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error('TrainerGuidePage contacts fetch failed', err);
        if (!cancelled) setError(`Could not load contacts — ${message}`);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = contacts.find((c) => c.id === selectedId) ?? null;
  const rating = selected ? ratingFor(selected.leadStatus) : null;
  const jobRating = selected ? typeRatingFor(selected.jobTitle) : null;

  return (
    <>
      <PageBreadcrumbs>
        <PageBreadcrumbs.PageLink to="/">Home</PageBreadcrumbs.PageLink>
        <PageBreadcrumbs.Current>Trainer Guide</PageBreadcrumbs.Current>
      </PageBreadcrumbs>

      <PageTitle>Trainer Guide</PageTitle>

      <Divider />

      <Text>
        Look up a CRM contact and get their Pokémon rating — a sample
        match based on the contact's lead status.
      </Text>

      {loading && <Text>Loading contacts…</Text>}
      {error && <Text>{error}</Text>}

      {!loading && !error && contacts.length === 0 && (
        <Text>No contacts found in this account.</Text>
      )}

      {!loading && !error && contacts.length > 0 && (
        <Select
          label="Contact"
          name="contact"
          placeholder="Choose a contact"
          options={contacts.map((c) => ({
            label: displayName(c),
            value: c.id,
          }))}
          value={selectedId ?? undefined}
          onChange={(value) => setSelectedId(value as string)}
        />
      )}

      <Spacer/>

      {selected && rating && jobRating && (
        <Flex direction="row" gap="lg" justify="center">
          <Flex direction="column" gap="md" align="center">
            <Heading>{rating.label}</Heading>
            <Tile>
              <Image
                src={`${ARTWORK_BASE_URL}/${rating.slug}.jpg`}
                alt={rating.label}
                width={RATING_IMAGE_WIDTH}
              />
            </Tile>
            <Heading>{rating.flavour}</Heading>
            <Text>
              <Text inline format={{ fontWeight: 'bold' }}>
                Lead status:
              </Text>
              {` ${selected.leadStatus ?? 'Not set'}`}
            </Text>
          </Flex>
          <Flex direction="column" gap="md" align="center">
            <Heading>{jobRating.pokemonLabel}</Heading>
            <Tile>
              <Image
                src={`${ARTWORK_BASE_URL}/${jobRating.pokemonSlug}.jpg`}
                alt={jobRating.pokemonLabel}
                width={RATING_IMAGE_WIDTH}
              />
            </Tile>
            <Heading>{jobRating.flavour}</Heading>
            <Text>
              <Text inline format={{ fontWeight: 'bold' }}>
                Job title:
              </Text>
              {` ${selected.jobTitle ?? 'No job title'} · ${jobRating.type} type`}
            </Text>
          </Flex>
        </Flex>
      )}
    </>
  );
};
