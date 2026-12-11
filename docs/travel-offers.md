# Flights and stays

The home page links to `/travel-offers`. Signed-in travellers can search one-way economy flights by IATA code and hotels within 5 km of a landmark in the destination catalogue. Results show the provider’s total for all adults or the entire room stay, the currency, the time of the search and any offer expiry. The site has no order or payment endpoint.

## Enable the search

1. Apply [offer_search_usage.sql](../supabase/offer_search_usage.sql) to the Supabase project configured for this deployment. The authenticated RPC reserves an allowance before the server contacts the provider.
2. Set `DUFFEL_ACCESS_TOKEN` in the Vercel function environment. Use a Duffel test token for previews. Live offers require a live token and access to the relevant Duffel products. Keep the token server-side. The function also reads the site's existing `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Redeploy the functions and sign in. Test-token searches are labelled as sample prices and availability. Run locally with `vercel dev` for the API route.

Each search uses one provider request. The database admits up to five searches per authenticated user and sixty per site per UTC day, across all function instances and both search types. Provider failures after admission consume a search. Missing configuration or a failed quota check stops the request before it reaches Duffel. There is no provider access token or service-role key in the client.

[Flight offer requests](https://duffel.com/docs/api/offer-requests/create-offer-request) · [Stays search](https://duffel.com/docs/api/v2/search) · [Test mode](https://duffel.com/docs/api/overview/test-mode)
