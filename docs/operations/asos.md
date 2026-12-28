# ASOS

## Get Brands

The store's A-Z brand list for women or men: brand_id, name, URL and letter. brand_id is the brand's ASOS category ID: pass it to Get Category Products for the brand's products. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Categories

The store's women and men navigation tree in the store's language: each category's name, category_id, URL, path and children. Product and category IDs are the same on every ASOS store; titles come back in the store's language. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Category Products

Every product of one category (a category_id from Get Categories, or a brand_id from Get Brands), paged and sorted through the whole list: category_name and items with product_id, product_type, group_id, title, brand, color, URL, the prices, currency, selling_fast, restocking_soon, is_new, color_product_ids and image, plus total, page, has_more and facets. Prices are numbers in the request's currency, never converted, as ASOS sets them for that country: countries served by the same ASOS store in the same currency share one price list, except Ireland, which has its own euro prices on ASOS's European store (measured 2026-11-16 on all 245 country-currency combinations). Which products are offered still differs by country. price is the lowest size price when ASOS prices sizes differently (variants carry each size's price): price, previous_price, rrp, lowest_price_30d (where ASOS shows it), is_marked_down, is_outlet, discount_percent and discount_basis. No price history: schedule a workflow to track changes. Product and category IDs are the same on every ASOS store; titles come back in the store's language. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Deals

The store's SALE category for women or men: items with product_id, product_type, group_id, title, brand, color, URL, the prices, currency, selling_fast, restocking_soon, is_new, color_product_ids and image, plus total, page, has_more and facets, with previous_price and discount_percent. Prices are numbers in the request's currency, never converted, as ASOS sets them for that country: countries served by the same ASOS store in the same currency share one price list, except Ireland, which has its own euro prices on ASOS's European store (measured 2026-11-16 on all 245 country-currency combinations). Which products are offered still differs by country. price is the lowest size price when ASOS prices sizes differently (variants carry each size's price): price, previous_price, rrp, lowest_price_30d (where ASOS shows it), is_marked_down, is_outlet, discount_percent and discount_basis. No price history: schedule a workflow to track changes. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Markets

Every country ASOS sells in: country, name, store, language, currencies (the first is the default), default_currency, size_schema and served. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get New Arrivals

The store's NEW IN category for women or men: items with product_id, product_type, group_id, title, brand, color, URL, the prices, currency, selling_fast, restocking_soon, is_new, color_product_ids and image, plus total, page, has_more and facets. Sort by Newest for the latest first. Prices are numbers in the request's currency, never converted, as ASOS sets them for that country: countries served by the same ASOS store in the same currency share one price list, except Ireland, which has its own euro prices on ASOS's European store (measured 2026-11-16 on all 245 country-currency combinations). Which products are offered still differs by country. price is the lowest size price when ASOS prices sizes differently (variants carry each size's price): price, previous_price, rrp, lowest_price_30d (where ASOS shows it), is_marked_down, is_outlet, discount_percent and discount_basis. No price history: schedule a workflow to track changes. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Product

One product by product ID, co-ord group ID or link: description, composition, care, size and fit, the prices, every size variant with its price and online stock (in_stock, low_stock), rating with fit and quality, ASOS's AI review summary, other colours and images. Prices are numbers in the request's currency, never converted, as ASOS sets them for that country: countries served by the same ASOS store in the same currency share one price list, except Ireland, which has its own euro prices on ASOS's European store (measured 2026-11-16 on all 245 country-currency combinations). Which products are offered still differs by country. price is the lowest size price when ASOS prices sizes differently (variants carry each size's price): price, previous_price, rrp, lowest_price_30d (where ASOS shows it), is_marked_down, is_outlet, discount_percent and discount_basis. No price history: schedule a workflow to track changes. Product and category IDs are the same on every ASOS store; titles come back in the store's language. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Reviews

Reviews of one product on one store, up to 50 per page: summary (average, count, distribution, recommended, fit and quality), ASOS's labelled AI summary and reviews (rating, title, text, date, fit, quality, verified_purchaser, syndicated, photos). Which reviews come back depends on the store: gb, us, au and ASOS's European and international stores share one English review pool; es, it, nl, se, dk and pl add reviews written in their own language to that pool; fr and de show only reviews written in French or German (each review carries its language; totals differ by store). No reviewer names. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Search Suggestions

Search suggestions for what a shopper has typed, in the store's language: suggestions (text, count). Every country except Poland. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Stock

Price and online stock of up to 100 products in one call: per product the prices, in_stock and variants (variant_id, in_stock, low_stock, price), plus not_found. Variant IDs, not size names: Get Product maps them to sizes. ASOS has no physical stores. Prices are numbers in the request's currency, never converted, as ASOS sets them for that country: countries served by the same ASOS store in the same currency share one price list, except Ireland, which has its own euro prices on ASOS's European store (measured 2026-11-16 on all 245 country-currency combinations). Which products are offered still differs by country. price is the lowest size price when ASOS prices sizes differently (variants carry each size's price): price, previous_price, rrp, lowest_price_30d (where ASOS shows it), is_marked_down, is_outlet, discount_percent and discount_basis. No price history: schedule a workflow to track changes. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Search Products

Search one store by keyword: items with product_id, product_type, group_id, title, brand, color, URL, the prices, currency, selling_fast, restocking_soon, is_new, color_product_ids and image, plus total, page, has_more and facets, max_reachable and price_range; sorted by relevance, newest or price and filtered by gender, brand, colour, size, body-fit range, product type, price and sale. ASOS serves at most 2,088 results per search whatever total says: narrow with filters or use Get Category Products. Prices are numbers in the request's currency, never converted, as ASOS sets them for that country: countries served by the same ASOS store in the same currency share one price list, except Ireland, which has its own euro prices on ASOS's European store (measured 2026-11-16 on all 245 country-currency combinations). Which products are offered still differs by country. price is the lowest size price when ASOS prices sizes differently (variants carry each size's price): price, previous_price, rrp, lowest_price_30d (where ASOS shows it), is_marked_down, is_outlet, discount_percent and discount_basis. No price history: schedule a workflow to track changes. Product and category IDs are the same on every ASOS store; titles come back in the store's language. Failed calls are not charged; a not-found is charged. Costs 1 credit.
