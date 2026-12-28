# AutoZone

## Find Stores

AutoZone (autozone.com, the US auto parts retailer)'s store directory in the United States, Brazil or Mexico, one level at a time: no state = states with store counts; a state = its cities; a state and a city = that city's stores (up to 50) with store_number, slug (for Get Store), address and hours. There is no stores-near-a-ZIP search. An unknown state or city is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Brand Products

One brand's products on AutoZone (autozone.com, the US auto parts retailer) (a brand page, or the brand within one part type; US): items with id (for Get Product and Get Reviews), part_number, name, brand, part_type, URL, image, location, fitment (type and vehicle_fit), oem_part_number, oem_brand, price, was_price, deal_price, discount_percent, core_charge, warranty, clearance and availability per fulfilment option (no rating on list items), plus priced_for, total (as AutoZone reports it), count and facets (each facet key and value is what Filters takes). AutoZone's pages list the first 24 results only: narrow with one filter, a price range or a sort. An unknown brand is a charged not-found. Every price is AutoZone's price for the store AutoZone assigns to the request, named in priced_for (store number, address, city, state, ZIP). AutoZone prices differ by store, core charges too, so two calls can be priced for different stores; there is no store or ZIP input in the US. core_charge is the refundable deposit AutoZone adds on parts like batteries until the old part is returned (0 when none). No price history: schedule a workflow to track changes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Categories

AutoZone (autozone.com, the US auto parts retailer)'s category menu (United States, Brazil, Mexico; about 23 departments): name, path, child_count and children with the part type path for Get Category Products (has_products marks part types with a product list). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Category Products

One AutoZone (autozone.com, the US auto parts retailer) part type's products by path or link, optionally only the parts that fit a vehicle (year, make, model), sorted and filtered (US): list_type, vehicle (as AutoZone applied it), items with id (for Get Product and Get Reviews), part_number, name, brand, part_type, URL, image, location, fitment (type and vehicle_fit), oem_part_number, oem_brand, price, was_price, deal_price, discount_percent, core_charge, warranty, clearance and availability per fulfilment option (no rating on list items), plus priced_for, total (as AutoZone reports it), count and facets (each facet key and value is what Filters takes). AutoZone's pages list the first 24 results only: narrow with one filter, a price range or a sort. Vehicle fit is at year / make / model level: items AutoZone ties to an engine read vehicle_fit NEEDS_BASE_VEHICLE. Every price is AutoZone's price for the store AutoZone assigns to the request, named in priced_for (store number, address, city, state, ZIP). AutoZone prices differ by store, core charges too, so two calls can be priced for different stores; there is no store or ZIP input in the US. core_charge is the refundable deposit AutoZone adds on parts like batteries until the old part is returned (0 when none). No price history: schedule a workflow to track changes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Clearance

AutoZone (autozone.com, the US auto parts retailer)'s clearance list (US): items with id (for Get Product and Get Reviews), part_number, name, brand, part_type, URL, image, location, fitment (type and vehicle_fit), oem_part_number, oem_brand, price, was_price, deal_price, discount_percent, core_charge, warranty, clearance and availability per fulfilment option (no rating on list items), plus priced_for, total (as AutoZone reports it), count and facets (each facet key and value is what Filters takes). AutoZone's pages list the first 24 results only: narrow with one filter, a price range or a sort. Every price is AutoZone's price for the store AutoZone assigns to the request, named in priced_for (store number, address, city, state, ZIP). AutoZone prices differ by store, core charges too, so two calls can be priced for different stores; there is no store or ZIP input in the US. core_charge is the refundable deposit AutoZone adds on parts like batteries until the old part is returned (0 when none). No price history: schedule a workflow to track changes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Product

One AutoZone (autozone.com, the US auto parts retailer) product in full by item ID or link: priced_for, specifications, features, safety data sheets, fitment type, price, was_price, deal_price, deal (label, e.g. Bundle and Save), core_charge, warranty, availability per fulfilment option and rating with its distribution. No per-vehicle fit list: use Get Category Products with a vehicle. An item ID AutoZone does not have is a charged not-found. Every price is AutoZone's price for the store AutoZone assigns to the request, named in priced_for (store number, address, city, state, ZIP). AutoZone prices differ by store, core charges too, so two calls can be priced for different stores; there is no store or ZIP input in the US. core_charge is the refundable deposit AutoZone adds on parts like batteries until the old part is returned (0 when none). No price history: schedule a workflow to track changes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit in the US, 2 in Brazil.

## Get Rebates

AutoZone (autozone.com, the US auto parts retailer)'s current mail-in rebates (US): title, end_date (last purchase day), postmark_date (last day to mail the form) and form_url (the rebate form, PDF), as AutoZone lists them. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Reviews

Customer reviews of one AutoZone (autozone.com, the US auto parts retailer) product (US only), 10 a page, full depth: total_reviews, total_pages, average_rating, rating_distribution, AutoZone's review summary on page 1 (without a star filter) and reviews (rating, title, text, verified_purchase, submitted_at, the reviewer's vehicle as written, images). No reviewer identity. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Store

One AutoZone (autozone.com, the US auto parts retailer) store by slug or link (United States, Brazil, Mexico): store_number, address, phone, coordinates, hours and holiday hours. Take the slug from Find Stores. An unknown store is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Store Stock (Brazil)

Brazil only: one AutoZone Brazil product (autozone.com.br) at a Brazilian store you choose: priced_for (the store asked), price, was_price, deal_price, core_charge, in_store (available, quantity) and availability. BRL, Portuguese text. Stock at a chosen US or Mexican store is not offered. If AutoZone does not apply the store the call fails unbilled. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits.

## Get Vehicles

AutoZone (autozone.com, the US auto parts retailer)'s vehicle selector, one level at a time: years, makes for a year (make_id, name), models for a make (model_id, name), submodels and engines for a model (US; Brazil and Mexico: years, makes, models). Use the make and model names as the vehicle in Get Category Products. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Search Products

Search AutoZone (autozone.com, the US auto parts retailer) by keywords, an AutoZone part number or another brand's part number (cross-reference: an OEM or competitor number such as PH3614 finds the parts AutoZone matches to it): ranking_variant (AutoZone runs ranking tests, so totals and order can differ between identical calls), part_number_search, oem_part_number, oem_brand, redirected_to, items with id (for Get Product and Get Reviews), part_number, name, brand, part_type, URL, image, location, fitment (type and vehicle_fit), oem_part_number, oem_brand, price, was_price, deal_price, discount_percent, core_charge, warranty, clearance and availability per fulfilment option (no rating on list items), plus priced_for, total (as AutoZone reports it), count and facets (each facet key and value is what Filters takes). AutoZone's pages list the first 24 results only: narrow with one filter, a price range or a sort. Not available: results past the first 24, search suggestions, VIN lookup, engine-level fitment, AutoZonePro pricing, Mexico prices, checkout. Every price is AutoZone's price for the store AutoZone assigns to the request, named in priced_for (store number, address, city, state, ZIP). AutoZone prices differ by store, core charges too, so two calls can be priced for different stores; there is no store or ZIP input in the US. core_charge is the refundable deposit AutoZone adds on parts like batteries until the old part is returned (0 when none). No price history: schedule a workflow to track changes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit in the US, 2 in Brazil.

## Field notes

- **Vehicle Model**: The model as Get Vehicles lists it. An unknown make or model for that year is a charged not-found.
