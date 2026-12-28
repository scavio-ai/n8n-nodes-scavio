# L.L.Bean

## Get Categories

The department menu of L.L.Bean (llbean.com, the US outdoor apparel and gear retailer), US storefront: category_id, count and categories (category_id, name, slug, URL, children; 11 departments, about 570 nodes), or one department or category with its children when Category ID is set. Captured 2026-11-27: category 474 (Footwear) held 50 nodes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Category Products

One L.L.Bean (llbean.com, the US outdoor apparel and gear retailer) category by ID on the US, Canadian or international storefront, sorted and filtered like Search: category_id, URL, sort, market, country, currency, page, page_size (48), total, total_pages, has_more, count, items (us: position, product_id, name, URL, image, item_id for Get Store Stock and Get Delivery Estimate, price, full_price, sale_price, on_sale, rating, review_count, stock as in_stock or backorder, stock_text, new_arrival, features, colors; ca and intl: position, product_id, name, URL, image, price, price_max, list_price as the was price, currency, price_text, on_sale, promotion as given, rating, review_count, colors), facets (key, label, values with counts; send to Filters), filters_applied and notes. Prices are as L.L.Bean shows them to a visitor who is not signed in; member and card prices (L.L.Bean Rewards, L.L.Bean Mastercard) are never returned. Prices are national: the same in every store and online. An unknown category is a charged not-found. Captured 2026-11-27: category 474 (US Footwear) counted 439 products. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Deals

The Sale category of L.L.Bean (llbean.com, the US outdoor apparel and gear retailer) on the US, Canadian or international storefront, sorted and filtered like Search; on us also by % Off (Min Discount): category_id (32), URL, min_discount, sort, market, country, currency, page, page_size (48), total, total_pages, has_more, count, items (us: position, product_id, name, URL, image, item_id for Get Store Stock and Get Delivery Estimate, price, full_price, sale_price, on_sale, rating, review_count, stock as in_stock or backorder, stock_text, new_arrival, features, colors; ca and intl: position, product_id, name, URL, image, price, price_max, list_price as the was price, currency, price_text, on_sale, promotion as given, rating, review_count, colors), facets (key, label, values with counts; send to Filters), filters_applied and notes. Prices are as L.L.Bean shows them to a visitor who is not signed in; member and card prices (L.L.Bean Rewards, L.L.Bean Mastercard) are never returned. Prices are national: the same in every store and online. The site gives no end dates for sale items. Captured 2026-11-27: Sale at 40% and up on us counted 204 products, the first at 19.99 USD against a full price of 34.95. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Delivery Estimate

The standard delivery date of one L.L.Bean (llbean.com, the US outdoor apparel and gear retailer) item to a US ZIP code, US storefront: item_id, ZIP and standard_delivery_date (as given, no year in the text). An invalid ZIP is an unbilled refusal; an unknown item a charged not-found. Captured 2026-11-27: item 112644 to ZIP 10001 was Sat, November 28. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Product

One L.L.Bean (llbean.com, the US outdoor apparel and gear retailer) product by ID. On us: name, URL, rating, review_count, specs, materials, size_fit, items (item_id, name such as Regular, Tall or a size range, colors with price, full_price, sale_price, percent_saved, sold_out), in_stock_count, backorder_count, out_of_stock_count and skus (SKU, item, color, size, width, stock as in_stock, backorder or out_of_stock, status as given, backorder_date, price, full_price, sale_price, percent_saved). On ca and intl: name, brand, URL, image, currency, price, list_price, price_text, availability, promotions as given, colors, items and attributes for the variant shown; no unit counts, store stock, reviews or delivery dates there. Prices are as L.L.Bean shows them to a visitor who is not signed in; member and card prices (L.L.Bean Rewards, L.L.Bean Mastercard) are never returned. Prices are national: the same in every store and online. An unknown product is a charged not-found. Captured 2026-11-27: the Boat and Tote, Zip-Top was rated 4.8 from 9735 reviews, with 97 SKUs from 34.99 to 69.95 USD. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Review Summary

L.L.Bean's own summary of the reviews of one L.L.Bean (llbean.com, the US outdoor apparel and gear retailer) product, US storefront, as the site gives it: product_id, summary, disclaimer and created_at. A product without one is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Reviews

Written reviews of one L.L.Bean (llbean.com, the US outdoor apparel and gear retailer) product, US storefront, in 4 sorts, up to 100 a page, filtered by stars, reviewer height or weight band, or words: total, total_pages, has_more, count, reviews (review_id, rating, title, text, submitted_at, recommended, verified_purchaser, syndicated, helpful votes, item_id, fit, size_purchased, size_range, height, weight, used_for, brand_responses), stats (average_rating, total_reviews, ratings_only_count, rating_distribution, fit averages, size purchased, height and weight histograms) and upcs per item. No reviewer names, nicknames, locations or IDs. Captured 2026-11-27: the Men's L.L.Bean Sweater Fleece Full-Zip Jacket had 1400 written reviews out of 4402 ratings, average 4.67. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Search Suggestions

The search-box suggestions of L.L.Bean (llbean.com, the US outdoor apparel and gear retailer) for a partial query: count, suggestions, popular_searches, products (product_id, name) and categories (category_id, name, parent). On us: up to 10 keyword suggestions. On ca: the storefront's suggested terms, its popular searches, products and categories. Captured 2026-11-27: fle gave 10 suggestions on us. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Store Stock

Exact store units of one L.L.Bean (llbean.com, the US outdoor apparel and gear retailer) item (one fit or size range of a product), US stores, for up to 20 stores or every store: item_id, product_id, store_ids, sku_count, store_count, stores (store_id, units, skus_in_stock), skus (SKU, status, units, stores with units and status) and unlisted_sku_count. Units is the site's exact available quantity per SKU per store. With Product ID each SKU also carries item, color, size, width and its national price. An unknown item is a charged not-found. Captured 2026-11-27: item 112644 (Boat and Tote Medium) held 506 units at store 0040. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Stores

The L.L.Bean (llbean.com, the US outdoor apparel and gear retailer) stores, US: near a ZIP code, a point or a city and state, by store IDs, or all of them: count and stores (store_id, name, shopping_center, type as Retail or Outlet, address, phone, coordinates, distance_miles, time_zone, opened, open, inventory_online, store_pickup, curbside_pickup, URL, hours for 7 dated days). Ordered by distance when a place is given. Captured 2026-11-27: ZIP 04032 gave 5 stores, the nearest at 0.13 miles. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Search

, keyword search on the US, Canadian or international storefront, sorted, 48 a page, filtered by any facet: query, redirected_to (a keyword the site sends to a category comes back with the category ID and the sort, page and filters applied), , , Captured 2026-11-27: fleece jacket gave 24 results on us and 73 on ca (the first at 159 CAD) and on intl gb (110 GBP). ,.

## Field notes

- **Product ID**: Optional, the item's product ID: labels each SKU with its color, size and price (same 1 credit)
