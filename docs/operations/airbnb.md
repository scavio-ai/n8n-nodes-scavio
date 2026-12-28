# Airbnb

## Get Listing

Get one Airbnb listing in full: description, property and room type, capacity and room counts, the complete grouped amenity list including the ones the place does NOT have, host profile and stats, house rules with parsed check-in and check-out times, cancellation policy, sleeping arrangements, photo tour, every image, and the RATING BREAKDOWN of six category ratings, the five-bucket star distribution and the synthesised review tags. There is NO NIGHTLY PRICE on this endpoint under any parameters, with or without dates: prices are search-only. Costs 1 credit.

## Get Reviews

Get Airbnb review BODIES with per-review rating, date, and reviewer name, photo and location, paged with Offset and Reviews Per Page. The response count is the total review count for the listing and returned is how many this page holds. The rating breakdown and review tags are NOT here, they live on Get Listing. Costs 1 credit.

## Search Stays

Search Airbnb stays: stay-total and per-night price with the full discount ledger, rating and review count, bedrooms, beds and baths, coordinates, badges and images, 18 listings per page. This is the ONLY endpoint that carries prices. With no dates Airbnb prices a window 30 days out for 5 nights and A/B tests both the window and the price, so the response flags dates_are_defaulted and repeat calls can disagree. Costs 1 credit.
