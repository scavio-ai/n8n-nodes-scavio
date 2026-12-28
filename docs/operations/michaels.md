# Michaels

## Find Stores

The Michaels (michaels.com, the US and Canada arts and crafts retailer) stores near a US ZIP, a city or a point (United States; for Canada, Get Store Stock lists the stores near a postal code): store_id, name, address, phone, coordinates, distance_miles, hours (the 7 entries Michaels lists for the current week), open_now and services (custom framing, curbside pickup, same-day delivery, ...). Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Get Brand Products

One brand's products on Michaels (michaels.com, the US and Canada arts and crafts retailer) (Michaels's Brand filter), optionally matching keywords or within a category, sorted, filtered and paged: items with sku (for Get Product, Get Store Stock and Get Store Inventory), name, URL, image, price, was_price, price_text, was_price_text, on_sale, discount_percent, unit_price, rating, review_count, seller_type (Michaels, Marketplace or Pro items mixed in the list), pickup and delivery flags, colors and promotions with Michaels's own start and end dates, plus market, total, page, page_size, total_pages and facets (each key and value is what Filters takes). Price and was_price as Michaels shows them (was_price_text keeps its own Reg. label); discount_percent is computed by Scavio from the two. Prices are national per country (USD or CAD): the store does not change them, it matters for stock. A brand with no products is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Get Categories

Michaels (michaels.com, the US and Canada arts and crafts retailer)'s departments, or one category's subcategories (United States): name, path (for Path), URL, code_path (the category input of Search Products, Get Category Products, Get Brand Products and Get Deals), leaf and children. An unknown path is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Get Category Products

One Michaels (michaels.com, the US and Canada arts and crafts retailer) category's products by /shop/ link or path or by code path, optionally matching keywords, sorted, filtered and paged: items with sku (for Get Product, Get Store Stock and Get Store Inventory), name, URL, image, price, was_price, price_text, was_price_text, on_sale, discount_percent, unit_price, rating, review_count, seller_type (Michaels, Marketplace or Pro items mixed in the list), pickup and delivery flags, colors and promotions with Michaels's own start and end dates, plus market, total, page, page_size, total_pages and facets (each key and value is what Filters takes). Price and was_price as Michaels shows them (was_price_text keeps its own Reg. label); discount_percent is computed by Scavio from the two. Prices are national per country (USD or CAD): the store does not change them, it matters for stock. With Country Canada the category is a code path. A wrong category is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits with a category code path, 4 with a /shop/ link or path (credits_used says what was charged).

## Get Deals

Michaels (michaels.com, the US and Canada arts and crafts retailer)'s Sale, New, Clearance or Great Buy (United States) products matching keywords or within a category, sorted, filtered and paged: Michaels's own More Ways to Shop filters. items with sku (for Get Product, Get Store Stock and Get Store Inventory), name, URL, image, price, was_price, price_text, was_price_text, on_sale, discount_percent, unit_price, rating, review_count, seller_type (Michaels, Marketplace or Pro items mixed in the list), pickup and delivery flags, colors and promotions with Michaels's own start and end dates, plus market, total, page, page_size, total_pages and facets (each key and value is what Filters takes). Price and was_price as Michaels shows them (was_price_text keeps its own Reg. label); discount_percent is computed by Scavio from the two. Prices are national per country (USD or CAD): the store does not change them, it matters for stock. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits with a category code path, 4 with a /shop/ link or path (credits_used says what was charged).

## Get Product

One Michaels (michaels.com, the US and Canada arts and crafts retailer) product in full by SKU or link: price, was_price, was_price_text (Michaels's own Reg. label), discount_percent, variants (colours and sizes with price, sale price and UPC), promotions with Michaels's own start and end dates, online_stock (Michaels's online stock, not a store's), pro_pack unit price, specifications, breadcrumbs, seller_id for Marketplace items (no seller name), rating and review_count (no review text). Price and was_price as Michaels shows them (was_price_text keeps its own Reg. label); discount_percent is computed by Scavio from the two. Prices are national per country (USD or CAD): the store does not change them, it matters for stock. An unknown SKU is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Get Search Suggestions

The search suggestions Michaels (michaels.com, the US and Canada arts and crafts retailer) shows as you type (United States): term, categories and brands per suggestion. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Get Store

One Michaels (michaels.com, the US and Canada arts and crafts retailer) store by store number (United States or Canada): name, address, phone, coordinates, time_zone, hours, services, open_date and closing dates. An unknown store number is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Get Store Inventory

Units of up to 30 SKUs at one Michaels (michaels.com, the US and Canada arts and crafts retailer) store, as Michaels reports them: per SKU units, plus in_stock_count, total_units and not_reported (SKUs Michaels gave no units for). Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Get Store Stock

Units of one SKU at the Michaels (michaels.com, the US and Canada arts and crafts retailer) stores near a US ZIP or a Canadian postal code, exactly as Michaels reports them for pickup: per store store_id, name, address, distance_miles, units, in_stock, pickup_text (Michaels's own pickup message), hours and virtual (pop-up stores, shown with 0 units), plus in_stock_count and total_units. Stock is as Michaels reports it, not a promise. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Search Products

Search Michaels (michaels.com, the US and Canada arts and crafts retailer) by keywords, an item number or a UPC (a UPC answers with the product group's lead SKU), sorted, filtered (brand, price, rating, store pickup, same-day, ship to me, sale, new, clearance, great buy, seller, any facet) and paged (up to 100 a page): items with sku (for Get Product, Get Store Stock and Get Store Inventory), name, URL, image, price, was_price, price_text, was_price_text, on_sale, discount_percent, unit_price, rating, review_count, seller_type (Michaels, Marketplace or Pro items mixed in the list), pickup and delivery flags, colors and promotions with Michaels's own start and end dates, plus market, total, page, page_size, total_pages and facets (each key and value is what Filters takes). Price and was_price as Michaels shows them (was_price_text keeps its own Reg. label); discount_percent is computed by Scavio from the two. Prices are national per country (USD or CAD): the store does not change them, it matters for stock. Not available: review text, the weekly ad, coupons, classes and events, aisle locations, Marketplace seller names, price history, checkout. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).
