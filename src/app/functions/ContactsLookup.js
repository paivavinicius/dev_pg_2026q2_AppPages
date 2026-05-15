/**
 * Contacts lookup serverless function.
 *
 * Returns a list of CRM contacts with the fields the Trainer Guide
 * page needs (name, email, lead status). Runs server-side because
 * `hubspot.fetch` from the page can't authenticate against HubSpot's
 * own REST APIs — only serverless functions get the auto-injected
 * `PRIVATE_APP_ACCESS_TOKEN` secret.
 *
 * Invoked from `../pages/TrainerGuidePage.tsx` via:
 *   hubspot.serverless('dev_playground_2026_app_contacts_lookup');
 */
exports.main = async () => {
  const token = process.env.PRIVATE_APP_ACCESS_TOKEN;
  if (!token) {
    throw new Error(
      'PRIVATE_APP_ACCESS_TOKEN is not available. Make sure the app is installed in this account.',
    );
  }

  // Use the search endpoint so we can filter to only the synthetic
  // contacts the seed script tags with `demo_contact = true`.
  const url = 'https://api.hubapi.com/crm/v3/objects/contacts/search';

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      limit: 100,
      properties: [
        'firstname',
        'lastname',
        'email',
        'hs_lead_status',
        'jobtitle',
      ],
      filterGroups: [
        {
          filters: [
            {
              propertyName: 'demo_contact',
              operator: 'EQ',
              value: 'true',
            },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(
      `HubSpot CRM API ${res.status}: ${body.slice(0, 300)}`,
    );
  }

  const data = await res.json();

  return {
    contacts: data.results.map((row) => ({
      id: row.id,
      firstName: row.properties.firstname || '',
      lastName: row.properties.lastname || '',
      email: row.properties.email || '',
      leadStatus: row.properties.hs_lead_status || null,
      jobTitle: row.properties.jobtitle || null,
    })),
  };
};
