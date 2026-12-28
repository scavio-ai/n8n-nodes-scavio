# Tractor Supply

## Find Stores

The Tractor Supply (tractorsupply.com, the US rural lifestyle retailer) stores nearest a US ZIP code, in Tractor Supply's order: store_id, name, address, phone, coordinates, distance_miles, zone (the store's price zone), hours, services (propane, trailer rental, PetVet, pet wash, ...), store_pickup and dated store events. A ZIP with no store is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Brand Products

One brand's products on Tractor Supply (tractorsupply.com, the US rural lifestyle retailer), priced for one store, optionally matching keywords, sorted, filtered and paged: items with item_number (for Get Product, Get Store Prices, Get Store Stock, Get Fulfillment and Get Promotions), part_number, name, brand, URL, image, price, price_min, price_max, was_price, on_sale, clearance, discount_percent, unit_price, badge, rating, review_count, availability, pickup and delivery flags, plus priced_for, total, page, page_size, total_pages, breadcrumbs and facets (each value carries the filter Filters takes). Tractor Supply prices by store, so send a store number or a ZIP (the nearest store Tractor Supply lists for it): priced_for (store_id, zone, city, state) names the store the prices are for. Tractor Supply's terms note that prices may vary in different geographic markets, so the same item can be priced differently at different stores. A brand with no products is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Categories

Tractor Supply (tractorsupply.com, the US rural lifestyle retailer)'s departments, or one department's or category's categories (two levels): tree_id (for Parent ID), name, URL (for Get Category Products) and children. An unknown tree ID is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Category Products

One Tractor Supply (tractorsupply.com, the US rural lifestyle retailer) category's products by link, path, slug or listing ID, priced for one store, sorted, filtered and paged: items with item_number (for Get Product, Get Store Prices, Get Store Stock, Get Fulfillment and Get Promotions), part_number, name, brand, URL, image, price, price_min, price_max, was_price, on_sale, clearance, discount_percent, unit_price, badge, rating, review_count, availability, pickup and delivery flags, plus priced_for, total, page, page_size, total_pages, breadcrumbs and facets (each value carries the filter Filters takes). Tractor Supply prices by store, so send a store number or a ZIP (the nearest store Tractor Supply lists for it): priced_for (store_id, zone, city, state) names the store the prices are for. Tractor Supply's terms note that prices may vary in different geographic markets, so the same item can be priced differently at different stores. A wrong category is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Deals

Tractor Supply (tractorsupply.com, the US rural lifestyle retailer)'s products on sale or its new arrivals, priced for one store, optionally matching keywords, sorted, filtered and paged: items with item_number (for Get Product, Get Store Prices, Get Store Stock, Get Fulfillment and Get Promotions), part_number, name, brand, URL, image, price, price_min, price_max, was_price, on_sale, clearance, discount_percent, unit_price, badge, rating, review_count, availability, pickup and delivery flags, plus priced_for, total, page, page_size, total_pages, breadcrumbs and facets (each value carries the filter Filters takes). Tractor Supply prices by store, so send a store number or a ZIP (the nearest store Tractor Supply lists for it): priced_for (store_id, zone, city, state) names the store the prices are for. Tractor Supply's terms note that prices may vary in different geographic markets, so the same item can be priced differently at different stores. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Fulfillment

How one Tractor Supply (tractorsupply.com, the US rural lifestyle retailer) item can reach a ZIP from one store, as Tractor Supply gives it: pickup (units at the store, status, in transit) and delivery options (standard delivery, same day delivery, ship to store) with delivery_date and the order cut-off. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Product

One Tractor Supply (tractorsupply.com, the US rural lifestyle retailer) product or size in full by item number or link, priced for one store. Tractor Supply prices by store, so send a store number or a ZIP (the nearest store Tractor Supply lists for it): priced_for (store_id, zone, city, state) names the store the prices are for. Tractor Supply's terms note that prices may vary in different geographic markets, so the same item can be priced differently at different stores. Returns priced_for, price, price_max, was_price, pickup_price, price_type, discount_percent, mapp (the manufacturer's minimum advertised price where Tractor Supply flags it; reported as given; flagged items can still show different prices at different stores), UPC, description, specifications, variants, breadcrumbs, fulfilment, promotions, rating and review_count (no review text). An unknown item is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (2 on the first call for a store not yet looked up).

## Get Promotions

The promotions Tractor Supply (tractorsupply.com, the US rural lifestyle retailer) lists for one item, with their dates: name, description, type, kind (product or shipping), site_wide, starts and ends (empty: open-ended). Ended promotions are left out. An unknown item is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Store

One Tractor Supply (tractorsupply.com, the US rural lifestyle retailer) store by store number: name, address, phone, coordinates, zone (the store's price zone), store_pickup, hours, services and dated store events. An unknown store number is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Store Prices

One Tractor Supply (tractorsupply.com, the US rural lifestyle retailer) item's price at up to 25 stores, or at the stores nearest a ZIP, as Tractor Supply shows it for each store: per store store_id, city, state, zone, price, was_price, pickup_price, price_type, on_sale, discount_percent and mapp, plus price_range (min, max). An unknown item is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit per 5 lookups (each store's price, a store's details when not yet known, the item): 25 new stores cost 11.

## Get Store Stock

Units on hand as Tractor Supply (tractorsupply.com, the US rural lifestyle retailer) reports them, for one item at up to 25 stores or at the stores nearest a ZIP: per store units, status, in_stock and in-transit units with the pickup date Tractor Supply gives, plus in_stock_count, total_units and in_transit_units. Stock is as Tractor Supply reports it, not a promise. An unknown item is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Search Products

Search Tractor Supply (tractorsupply.com, the US rural lifestyle retailer) by keywords, an item number or a UPC, priced for one store, sorted, filtered (brand, on sale, new, pickup, rating, any facet) and paged (24-200 a page): items with item_number (for Get Product, Get Store Prices, Get Store Stock, Get Fulfillment and Get Promotions), part_number, name, brand, URL, image, price, price_min, price_max, was_price, on_sale, clearance, discount_percent, unit_price, badge, rating, review_count, availability, pickup and delivery flags, plus priced_for, total, page, page_size, total_pages, breadcrumbs and facets (each value carries the filter Filters takes). redirected_to names the category Tractor Supply sent the search to. Tractor Supply prices by store, so send a store number or a ZIP (the nearest store Tractor Supply lists for it): priced_for (store_id, zone, city, state) names the store the prices are for. Tractor Supply's terms note that prices may vary in different geographic markets, so the same item can be priced differently at different stores. Not available: review text, search suggestions, the weekly ad, a clearance list, price history, Neighbor's Club member prices, checkout. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).
