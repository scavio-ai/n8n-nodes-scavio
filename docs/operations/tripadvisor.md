# Tripadvisor

## Get Location

Get one Tripadvisor location in full: rating, review histogram, per-aspect sub-ratings, city ranking, price band, cuisines, amenities, address, coordinates, contact, photos, and the FIRST PAGE OF REVIEWS. Page one of the reviews already rides along here, so use Get Reviews only to page past it. Costs 2 credits.

## Get Reviews

Get a page of Tripadvisor reviews: rating, trip date and type, reviewer home town and contribution count, and management response. Restaurants page 15 reviews at a time, hotels and attractions 10, and consecutive pages can repeat one review at the boundary, so de-duplicate on review_id when you concatenate. Costs 2 credits.

## Resolve Location IDs

START HERE. Resolve a place or business NAME to the Tripadvisor geo ID and location ID pair every other Tripadvisor operation is keyed by, because those IDs exist only inside Tripadvisor URLs. A geo row answers Geo ID for Search Locations, a business row answers the pair Get Location and Get Reviews take. Costs 2 credits.

## Search Locations

Search a Tripadvisor geo for restaurants, hotels or attractions in Tripadvisor rank order: rating, review count, price band, address, coordinates, phone, hours and Travelers Choice badge, with the location ID and geo ID pair on every row. 30 locations per page, and a page beyond the last is a 404 rather than an empty result. Costs 2 credits.

## Field notes

- **Geo ID**: Geo the location sits in, from the same Resolve Location IDs or Search Locations row. A bare location ID is not resolvable without it, and an unknown pair is answered with a billed city listing that the API restates as a 404.
