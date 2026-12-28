# CarMax

## Get Car Value

Recent CarMax instant offers for one model-year (e.g. 2019 Ford F-150), as CarMax shows them: offer_range (CarMax's range across recent offers), headline_range (the range CarMax's page headline states, which can differ), aggregate (low, high, offer_count), recent_offers (mileage, offer, offered_at, trim), trim_ranges, median_offer_history, median_offer_change and other_years. This is what CarMax offered for cars of that model-year, not an appraisal of any one car. Captured 2026-11-26: the 2019 Ford F150 showed 10 recent offers from 11000 to 20000 USD while the page headline stated $16,400-$25,400. An unknown make, model or year is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Listing

One CarMax car in full by stock number or link: status, year, make, model, trim, body, engine, transmission, drivetrain, fuel, MPG, mileage, colours, price, price_reduced, previous_price, price drop date and text (as CarMax words it), badge, history (accident_count, owner_count, prior_uses), CarMax's callouts as given, highlights, warranties, features, specifications, reconditioning, the store, saleable, reserved, sold, save_count and the model review summary. Shipping depends on the buyer's ZIP: use Search Cars with a ZIP. Captured 2026-11-26: a 2026 Ford F150 STX at 44998 USD, lowered from 45998 USD on November 20, 2026. A stock number CarMax does not have (or a sold car) is a charged not-found. No VIN is returned. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Makes

Every make CarMax (carmax.com, the largest US used-car retailer, with 263 stores in 42 states and no-haggle prices) lists, with name and slug (60 makes, captured 2026-11-26). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Models

One make's models on CarMax, with name and slug (the model Search Cars and Get Car Value take). Captured 2026-11-26: Toyota had 46 models. An unknown make is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Photos

Every photo of one CarMax car by stock number or link: type (image or 360-exterior), name, category (Exterior, Interior), shot, thumbnail URL, URL (1600x1200) and a 16x9 URL. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Review Summary

The owner-review summary of one model-year on CarMax: count, average, rounded_average, top_likes, top_dislikes and the star distribution. Captured 2026-11-26: the 2020 Ford F150 had 37 reviews, rounded average 4.5. A model-year with no reviews is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Reviews

Owner reviews of one model-year on CarMax (e.g. 2022 Toyota RAV4), 10 a page, full depth, 5 sorts and an exact star filter: total_reviews, total_pages, average_rating, distribution, top_likes, top_dislikes and reviews (rating, title, recommends, pros and cons with aspect and comment, submitted_at, helpful votes, syndicated, the owner's vehicle year, mileage and time owned). No reviewer name or any reviewer identity is returned. A model-year with no reviews is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Store

One CarMax store by ID: name, URL, address, phone, toll-free phone, coordinates, status, microstore and car-buying-center flags, hours, service hours, holiday hours, is_open_now, alert and fee_disclaimer (CarMax's price and fee terms for that store's state). An unknown ID is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Store Inventory

The cars on one CarMax store's lot, with the same filters, sorts and paging as Search Cars (no keyword, no radius): store_name and cars with stock_number (what Get Listing and Get Photos take), URL, year, make, model, trim, body, price (CarMax's no-haggle price, USD), original_price and price_drop as CarMax gives them, mileage, colours, transmission, drivetrain, engine, horsepower, MPG, features, packages, prior uses, the store (ID, name, city, state), distance_miles from the ZIP, shipping (fee in USD to the ZIP, text, arrival, min and max days), model_rating (owner reviews of that model-year) and badges, plus total as CarMax reports it, has_more, applied (the filters CarMax applied), nearest_store and, with Include Facets, every filter value with its URL segment and count. Total is that store's lot count for the filters. Captured 2026-11-26: Toyota at store 7115, Texas Stadium (Irving), gave 71 cars. No VIN is returned. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Stores

CarMax stores near a US ZIP (nearest first, with distance_miles) or in a state or city: ID (what Get Store and Get Store Inventory take), name, address, phone, coordinates, status, microstore and car-buying-center flags, hours, service hours and holiday hours. Captured 2026-11-26: 75201 gave 5 stores, the nearest Texas Stadium (Irving) at 7 miles. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Suggestions

CarMax's make and model suggestions for the start of a name: name, type (make or model) and slug (the make or model Search Cars takes). Makes and models only, not trims. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Search Cars

Search the used-car inventory of CarMax (carmax.com, the largest US used-car retailer, with 263 stores in 42 states and no-haggle prices) by make and model (F-150 and F150 both work), body type, keyword, facet filters, year, price and mileage ranges and max shipping fee, within a radius of a US ZIP (or nationwide), sorted 8 ways, up to 100 cars a page: cars with stock_number (what Get Listing and Get Photos take), URL, year, make, model, trim, body, price (CarMax's no-haggle price, USD), original_price and price_drop as CarMax gives them, mileage, colours, transmission, drivetrain, engine, horsepower, MPG, features, packages, prior uses, the store (ID, name, city, state), distance_miles from the ZIP, shipping (fee in USD to the ZIP, text, arrival, min and max days), model_rating (owner reviews of that model-year) and badges, plus total as CarMax reports it, has_more, applied (the filters CarMax applied), nearest_store and, with Include Facets, every filter value with its URL segment and count. Captured 2026-11-26: Ford F-150 within 100 miles of 75201 gave 49 cars, among them a 2026 F150 STX at 44998 USD with 1971 miles, shipping fee 49 USD. No VIN is returned. US only, USD. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Field notes

- **Make**: A make by name or slug (Get Makes lists them). An unknown make is a charged not-found.
- **Additional Options > Include Facets**: Whether to also return every filter value with its URL segment and count (makes carry their models) and the year, price and mileage ranges with counts (still 1 credit)
