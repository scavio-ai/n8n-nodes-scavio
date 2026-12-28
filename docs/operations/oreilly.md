# O'Reilly Auto Parts

## Cross-Reference Part Number

O'Reilly Auto Parts (oreillyauto.com, the US auto parts retailer)'s parts that replace another brand's or an OE part number (O'Reilly's own interchange, e.g. FRAM PH3614): part_types, manufacturers, replacing_brands and items with line_code and part_number (for Get Product, Get Compatibility and Get Store Stock), name, brand, URL, image, category, price, regular_price, sale_price, discount_percent, core_charge, warranty, fit_notes for the vehicle, availability per fulfilment option (store pickup with O'Reilly's pickup time, ship to home), deals and attributes (no rating on list items), plus priced_for and total. When several manufacturers use the number and none is sent, it answers the lists with no items: send the manufacturer next. No replacement is an empty list (charged). Every price is O'Reilly's price for the store O'Reilly assigns to the request, named in priced_for (store ID, address, city, state, ZIP). O'Reilly prices differ by store, so two calls can be priced for different stores; there is no store or ZIP input for prices. core_charge is the refundable deposit O'Reilly adds on parts like batteries until the old part is returned (0 when none). No price history: schedule a workflow to track changes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits with part type ID and manufacturer, 4 with one of them or when several manufacturers use the number, 6 with neither when one manufacturer matches.

## Find Stores

O'Reilly Auto Parts (oreillyauto.com, the US auto parts retailer) stores: in the US, the 25 nearest within 50 miles of a ZIP or coordinates with store_id (for Get Store), phone, address, distance, hours with holiday adjustments and services (hydraulic hoses, paint mixing, machine shop); or the store directory by state (cities with store counts) and by state and city (that city's stores with the URL for Get Store), in the US or Mexico (Spanish). An unknown state or city is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 4 credits by ZIP, 2 by coordinates or the directory.

## Get Brand Products

One brand's products on O'Reilly Auto Parts (oreillyauto.com, the US auto parts retailer) by brand link, sorted, filtered and optionally only parts for a vehicle: items with line_code and part_number (for Get Product, Get Compatibility and Get Store Stock), name, brand, URL, image, category, price, regular_price, sale_price, discount_percent, core_charge, warranty, fit_notes for the vehicle, availability per fulfilment option (store pickup with O'Reilly's pickup time, ship to home), deals and attributes (no rating on list items), plus priced_for, vehicle (as O'Reilly applied it), total (as O'Reilly reports it), page, page_size (24), total_pages and facets (each facet param and value is what Filters takes). O'Reilly serves 20 pages of 24. Without a brand: O'Reilly's brand index (brands, top_brands, featured_brands). An unknown brand is a charged not-found. Every price is O'Reilly's price for the store O'Reilly assigns to the request, named in priced_for (store ID, address, city, state, ZIP). O'Reilly prices differ by store, so two calls can be priced for different stores; there is no store or ZIP input for prices. core_charge is the refundable deposit O'Reilly adds on parts like batteries until the old part is returned (0 when none). No price history: schedule a workflow to track changes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits for one brand, 4 for the brand index.

## Get Categories

O'Reilly Auto Parts (oreillyauto.com, the US auto parts retailer)'s category tree (about 34 departments, 1,300 nodes): hash, name, URL (for Get Category Products), requires_vehicle and children, plus featured categories. With a root hash: that branch only. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits.

## Get Category Products

One O'Reilly Auto Parts (oreillyauto.com, the US auto parts retailer) category's products by link or path, sorted, filtered and optionally only parts for a vehicle: items with line_code and part_number (for Get Product, Get Compatibility and Get Store Stock), name, brand, URL, image, category, price, regular_price, sale_price, discount_percent, core_charge, warranty, fit_notes for the vehicle, availability per fulfilment option (store pickup with O'Reilly's pickup time, ship to home), deals and attributes (no rating on list items), plus priced_for, vehicle (as O'Reilly applied it), total (as O'Reilly reports it), page, page_size (24), total_pages and facets (each facet param and value is what Filters takes). O'Reilly serves 20 pages of 24. A wrong category hash is a charged not-found. Every price is O'Reilly's price for the store O'Reilly assigns to the request, named in priced_for (store ID, address, city, state, ZIP). O'Reilly prices differ by store, so two calls can be priced for different stores; there is no store or ZIP input for prices. core_charge is the refundable deposit O'Reilly adds on parts like batteries until the old part is returned (0 when none). No price history: schedule a workflow to track changes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits.

## Get Compatibility

The vehicles one O'Reilly Auto Parts (oreillyauto.com, the US auto parts retailer) part fits: without a make, the makes it fits; with a make, models with engine and years as O'Reilly lists them. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits.

## Get Deals

O'Reilly Auto Parts (oreillyauto.com, the US auto parts retailer)'s coupons, offers and promotions page plus its deals menu: offers (section, title, the promo code the offer names, validity text, details, URL), highlights and deals by category. Titles, details and validity are O'Reilly's free text. Failed calls are not charged. Costs 4 credits.

## Get Product

One O'Reilly Auto Parts (oreillyauto.com, the US auto parts retailer) product in full by link or by line code and part number: priced_for, UPC, specifications, description, images, documents, breadcrumbs, price, core_charge, deals, rebates, availability, stock_status, rating (average, count) and the 10 most recent reviews (date, title, text, rating; no paging, no reviewer identity). With a vehicle: vehicle_fit, whose fits is true or null, never false (check fit with a vehicle search, category or Get Compatibility). A product O'Reilly does not list is a charged not-found. Every price is O'Reilly's price for the store O'Reilly assigns to the request, named in priced_for (store ID, address, city, state, ZIP). O'Reilly prices differ by store, so two calls can be priced for different stores; there is no store or ZIP input for prices. core_charge is the refundable deposit O'Reilly adds on parts like batteries until the old part is returned (0 when none). No price history: schedule a workflow to track changes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits by link, 4 by line code and part number.

## Get Rebates

O'Reilly Auto Parts (oreillyauto.com, the US auto parts retailer)'s current rebates: title, details, valid dates, postmark-by date, terms_url, form_url (PDF) and redeem_online_url, as O'Reilly lists them. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits.

## Get Store

One O'Reilly Auto Parts (oreillyauto.com, the US auto parts retailer) store: in the US by store ID (phone, address, coordinates, open_now, hours with holiday adjustments, services); by its directory page link (US or Mexico); or in Mexico by store number, state and city (Spanish). An unknown store is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits.

## Get Store Stock

Which O'Reilly Auto Parts (oreillyauto.com, the US auto parts retailer) stores within 50 miles of a ZIP or coordinates can hand over one part: store_id, address, distance_miles, hours message and availability (store_pickup, in_store_now, pickup_time in O'Reilly's words). O'Reilly shows availability states, not unit counts. Stock is as O'Reilly reports it. Failed calls and refused inputs are not charged; a not-found is charged. Costs 4 credits by ZIP, 2 by coordinates.

## Get Suggestions

O'Reilly Auto Parts (oreillyauto.com, the US auto parts retailer)'s part-type search suggestions for typed text, with the category each opens (for Get Category Products). Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits.

## Get Vehicles

O'Reilly Auto Parts (oreillyauto.com, the US auto parts retailer)'s vehicle selector, one level at a time: types, years, makes, models, submodels and engines (ID and name). Resolve returns the base_vehicle_id that Base Vehicle ID takes in Search Products, Get Category Products, Get Brand Products and Get Product; VIN decodes a 17-character VIN to year, make and model with submodel and engine IDs (an undecodable VIN is a charged not-found). Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits.

## Search Products

Search O'Reilly Auto Parts (oreillyauto.com, the US auto parts retailer) by keywords or an O'Reilly part number, sorted, filtered and optionally only parts for a vehicle: redirected_to, items with line_code and part_number (for Get Product, Get Compatibility and Get Store Stock), name, brand, URL, image, category, price, regular_price, sale_price, discount_percent, core_charge, warranty, fit_notes for the vehicle, availability per fulfilment option (store pickup with O'Reilly's pickup time, ship to home), deals and attributes (no rating on list items), plus priced_for, vehicle (as O'Reilly applied it), total (as O'Reilly reports it), page, page_size (24), total_pages and facets (each facet param and value is what Filters takes). O'Reilly serves 20 pages of 24. For another brand's or an OE part number use Cross-Reference Part Number. Not available: unit counts in store stock, a chosen store for prices, Q&A, Mexico prices, Canada, license-plate lookup, the weekly ad, O'Reilly Pro / First Call Online pricing, checkout. Every price is O'Reilly's price for the store O'Reilly assigns to the request, named in priced_for (store ID, address, city, state, ZIP). O'Reilly prices differ by store, so two calls can be priced for different stores; there is no store or ZIP input for prices. core_charge is the refundable deposit O'Reilly adds on parts like batteries until the old part is returned (0 when none). No price history: schedule a workflow to track changes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits.
