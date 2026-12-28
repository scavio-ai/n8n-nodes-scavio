# H&M

## Find Stores

H&M stores of a country: store_code, name, status, store_class, address, city, postal_code, lat, lng, phone, opening_hours, opening_hour_exceptions and departments; filtered by city, postal code or a radius around a point. Pass a store_code to Search Products as Store. Every country except Macau. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Category Products

One category grid by H&M's category ID (the same IDs in every country, e.g. ladies_dresses, men_jeans): items with article_code, product_code, title, URL, the prices, currency, colors, sizes with online stock, in_stock, new_arrival, category (H&M's category ID) and image, plus count, total, page, total_pages, facets, on_sale_count and price_range. A category returns everything H&M files under that ID, which can be more than the site's curated page. Prices are numbers in the country's currency: price (what a non-member pays now), regular_price, sale_price, member_price (H&M's member price as shown to signed-in members), discount_percent and prior_price (the earlier price H&M shows next to an EU markdown). No price history: schedule a workflow to track changes. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Deals

A department's sale grid (default women): every marked-down item with sale_price, regular_price and discount_percent. Returns items with article_code, product_code, title, URL, the prices, currency, colors, sizes with online stock, in_stock, new_arrival, category (H&M's category ID) and image, plus count, total, page, total_pages, facets, on_sale_count and price_range. H&M runs sales in seasons, so the grid may be empty between sales. Prices are numbers in the country's currency: price (what a non-member pays now), regular_price, sale_price, member_price (H&M's member price as shown to signed-in members), discount_percent and prior_price (the earlier price H&M shows next to an EU markdown). No price history: schedule a workflow to track changes. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get New Arrivals

A department's new-arrivals grid (default women). Returns items with article_code, product_code, title, URL, the prices, currency, colors, sizes with online stock, in_stock, new_arrival, category (H&M's category ID) and image, plus count, total, page, total_pages, facets, on_sale_count and price_range. Prices are numbers in the country's currency: price (what a non-member pays now), regular_price, sale_price, member_price (H&M's member price as shown to signed-in members), discount_percent and prior_price (the earlier price H&M shows next to an EU markdown). No price history: schedule a workflow to track changes. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Product

One article by article code or link: description, composition, materials, care, fit attributes, the prices with price_disclosure, every colourway with its own prices, sizes with online stock and few_left, rating and the latest reviews H&M shows (up to 10, with fit feedback; no full review list). Not served on Macau, Taiwan or the shared EU store. Can take up to about a minute. Prices are numbers in the country's currency: price (what a non-member pays now), regular_price, sale_price, member_price (H&M's member price as shown to signed-in members), discount_percent and prior_price (the earlier price H&M shows next to an EU markdown). No price history: schedule a workflow to track changes. Article codes are global: the same 10-digit code in every country, so one code compares a price across countries with one call per country. Failed calls are not charged; a not-found is charged. Costs 2 credits.

## Get Production Info

Where an article is made, as H&M publishes it: production_countries and countries (suppliers and factories with name, city and workers range; no street addresses). The same in every country. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Search Suggestions

Search suggestions for what a shopper has typed, in the country's language: suggestions (text, type query or content, URL for content pages). Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Stock

Online stock per size for every colour of a product, by article or product code: colors (article_code, name, sizes with in_stock and few_left), sizes_total and sizes_in_stock. Online stock, not store stock (H&M publishes no per-size store stock). Article codes are global: the same 10-digit code in every country, so one code compares a price across countries with one call per country. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Search Products

Search one country's catalog by keyword or article code: items with article_code, product_code, title, URL, the prices, currency, colors, sizes with online stock, in_stock, new_arrival, category (H&M's category ID) and image, plus count, total, page, total_pages, facets, on_sale_count and price_range, plus departments and did_you_mean; sorted and filtered by department, store assortment, colour, size, material, fit, product type and on sale. Prices are numbers in the country's currency: price (what a non-member pays now), regular_price, sale_price, member_price (H&M's member price as shown to signed-in members), discount_percent and prior_price (the earlier price H&M shows next to an EU markdown). No price history: schedule a workflow to track changes. Article codes are global: the same 10-digit code in every country, so one code compares a price across countries with one call per country. Failed calls are not charged; a not-found is charged. Costs 1 credit.
