# Flights and stays

Travellers can search from `/travel-offers` as guests. Flight searches open KAYAK with the origin and destination IATA codes, one-way departure date and adult count. Hotel searches open Booking.com with the landmark and its coordinates, check-in and check-out dates, and one room for the selected adults. The provider displays current options and prices. These links work without server credentials or a site account.

## Optional on-site quotes

Signed-in travellers can also request a Duffel quote when the deployment has the relevant product configured. Flight results show the economy total for all adults and local flight times. Hotel results show a room total for the entire stay, searching within 5 km of the selected landmark. Test-mode results are labeled as samples. The website does not take payments or place orders.

1. Apply [offer_search_usage.sql](../supabase/offer_search_usage.sql) to the deployment's Supabase project. The function uses its existing `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. Set `DUFFEL_ACCESS_TOKEN` in the server environment. Use a Duffel test token for previews and a live token with the appropriate product access for live quotes. Set `DUFFEL_FLIGHTS_ENABLED=false` or `DUFFEL_STAYS_ENABLED=false` for any product the account does not support.
3. Redeploy and sign in. Use `vercel dev` to exercise the API locally. When a quote expires or a provider is unavailable, the public search remains accessible.

The database admits up to five on-site searches per authenticated user and sixty per site per UTC day, shared across both products. A provider failure after quota reservation consumes one search. Public search links use no quota.

## API

`GET /api/travel-offers` reports the configured on-site mode for each product in `onsite.flights` and `onsite.stays`. Each value is `null`, `"test"` or `"live"`. This request does not call the supplier.

`POST /api/travel-offers` accepts the same itinerary fields as the form. An unauthenticated request or an explicit `source: "external"` returns the provider name and a search URL. To request on-site prices, send `source: "duffel"` and a Supabase bearer token. The service checks the product, session and quota before contacting Duffel.

[Flight offer requests](https://duffel.com/docs/api/offer-requests/create-offer-request) · [Stays search](https://duffel.com/docs/api/v2/search) · [Test mode](https://duffel.com/docs/api/overview/test-mode)
