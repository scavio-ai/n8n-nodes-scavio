# HotPads

## Get Costs and Fees

The costs and fees the property manager lists for one HotPads listing: move-in total, monthly total, base rent, required and optional move-in and monthly fees with amounts and notes, usage fees (late fees and others charged when they apply), unit count and disclaimer. Captured 2026-11-26: listing alias 24ga0pwypzg8y had a base rent of 2680 to 5160 USD and a monthly total of 2686.25 to 5166.25 USD. An unknown alias is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Listing

One HotPads listing in full by link or ID (a single home, a unit, or a building with its floor plans): alias (what Get Costs and Fees takes), title, property type, address, coordinates, rent range, beds, baths and size ranges, unit counts, price drops, description, lease terms, office hours, special offers, amenities, pet policies with deposits and fees, floor plans with their units, rents and availability dates, total monthly price, history, popularity (views, inquiries, favorites), HotPads' comparison with neighborhood, ZIP, city and county averages, schools, similar listings, photos and price_history (listing_alias and model_id, what Get Price History takes; null when HotPads publishes none). Captured 2026-11-26: Lincoln at Bankside, Bronx, NY, 350 units across 54 floor plans at 2687 to 5667 USD a month. Landlord and agent names, phones and emails are not returned; the company name is given for property-managed listings. A listing HotPads does not have is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Price History

The rent history HotPads publishes for one listing: events with date, type (listed for rent, price changed, listing removed), price, price per square foot, change percent and source. Send the listing alias and model ID from Get Listing price_history. Captured 2026-11-26: listing alias 5759ydyqtn49h had 22 events, the latest a price change on 2026-11-25 to 2450 USD (down 18.3%). A wrong alias or model ID is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Suggestions

HotPads's location suggestions for a text: areas with type (city, neighborhood, borough, county, ZIP, school), label and resource_id (the Area that Search Rentals takes), and listings with their ID (what Get Listing takes). US only. Captured 2026-11-26: brooklyn gave 5 suggestions, the first Brooklyn, New York, NY (brooklyn-new-york-ny). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Search Rentals

Search rentals on HotPads (hotpads.com, Zillow Group's rental search site): apartments, houses, condos, townhomes, rooms, sublets or for-rent-by-owner listings in a US city, neighborhood, borough or ZIP code, filtered by beds, baths, rent, square feet, dogs or cats, in-unit laundry, parking or furnished and keywords, sorted 4 ways, 40 buildings a page. Returns applied filters, total units, total buildings, lowest rent, pages, has_more and buildings with their ID (what Get Listing takes) and listings (alias, URL, title, address, beds, baths and size ranges, rent range, unit counts, price drops, special offer, tags, photos). Rents are USD a month. Captured 2026-11-26: for-rent-by-owner listings in dallas-tx gave 775 units in 600 buildings over 15 pages, from 750 USD a month. Landlord and agent names, phones and emails are not returned; the company name is given for property-managed listings. An area HotPads does not have is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).
