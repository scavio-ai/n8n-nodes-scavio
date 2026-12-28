# Realtor.com

## Get Agent Profile

One Realtor.com agent's profile with all reviews: bio, phones, website, license number and state, MLS memberships, languages, specializations, served areas, designations, office address, social links, listing and sales stats, and every review with responsiveness, market expertise, negotiation and professionalism sub-ratings and the agent's reply. Costs 1 credit.

## Get Location Suggestions

Location suggestions for a partial name: cities, counties, ZIP codes, neighborhoods, schools and addresses. Each carries a slug_id for Get Market Stats; an address also carries the property_id for Get Property. Costs 1 credit.

## Get Market Stats

Housing market statistics for a city, county or ZIP: median listing, sold and rent price, price per square foot, days on market, lot size, listing and rental counts, year-over-year and month-over-month change, and a breakdown by property type. Some medians are null at some geography levels. Costs 1 credit.

## Get Property

One Realtor.com property by ID or URL: description and detail groups, price history, tax history with assessed and market values, three home value estimates with ranges plus their history and forecast, nearby schools with ratings, flood, wildfire and noise risk, popularity, the listing agent and office, a mortgage estimate and photos. Estimates, schools and risk can be null for land or new construction. Sold prices are null in US sold-price non-disclosure states (Texas, Utah, Wyoming, Alaska, Idaho, Kansas, Louisiana, Mississippi, Montana, New Mexico, North Dakota and parts of Missouri); sold dates still come back. Costs 1 credit.

## Search Agents

Find real estate agents by city, ZIP code or name: rating, review and recommendation counts, active listing count and price range, homes sold in the last year, broker and office, first year in business and services. 20 per page by default, up to 50. Costs 1 credit.

## Search Listings

Search Realtor.com for-sale, pending, for-rent and sold listings by location, radius or agent, filtered by price, beds, baths, square feet, lot size, year built, garage, HOA, property type, listing, sold and price-cut recency, keywords in the listing text, new construction, foreclosure and open houses. Up to 200 listings per call with price, sold price and date, lot size, address with coordinates, MLS ID and listing agent. A search reaches its first 10,000 results; slice big areas by price band, property type or radius to go further. Sold prices are null in US sold-price non-disclosure states (Texas, Utah, Wyoming, Alaska, Idaho, Kansas, Louisiana, Mississippi, Montana, New Mexico, North Dakota and parts of Missouri); sold dates still come back. Costs 1 credit.

## Field notes

- **Property ID**: Numeric property_id from Search Listings, or from an address in Get Location Suggestions. An unknown ID answers 404 and is billed like a normal call.
- **Agent ID**: Numeric agent_id from Search Agents, or agent.agent_id on a Search Listings row. An unknown ID answers 404 and is billed like a normal call.
- **Additional Options > Page Size**: Listings per call, 1-200. Defaults to 50. Every page costs 1 credit.
