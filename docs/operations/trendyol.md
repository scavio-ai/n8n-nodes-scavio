# Trendyol

## Get Brand Products

One brand's products by brand ID or link, with the search sorts and filters. Returns brand (ID, name, URL) and 36 items per page (at most 138 pages): count (organic), sponsored_count, total (capped at 100000: total_capped), page, total_pages, sort and items with content_id, listing_id, name, brand, category, URL, images, price, original_price, discount_percent, rrp, plus_price, lowest_price_badge, badges, rating, review_count, favourites and orders (the site's rounded text), seller (ID) and sponsored (flagged, kept, repeating across pages). Prices are in the market's currency. Each international storefront has its own price list, not a currency conversion of the Turkish price; items there are sold by Trendyol itself or by other sellers (see buy_box and other_sellers on Get Product). original_price is the crossed-out price; lowest_price_badge is the site's 'lowest price of the last N days' tag (a day count only). Trendyol publishes no numeric 30-day lowest price and no price history. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Category Products

One category's products by category ID or link (IDs are the same on every market), with the search sorts and filters. Returns category (ID, name, URL) and 36 items per page (at most 138 pages): count (organic), sponsored_count, total (capped at 100000: total_capped), page, total_pages, sort and items with content_id, listing_id, name, brand, category, URL, images, price, original_price, discount_percent, rrp, plus_price, lowest_price_badge, badges, rating, review_count, favourites and orders (the site's rounded text), seller (ID) and sponsored (flagged, kept, repeating across pages). Prices are in the market's currency. Each international storefront has its own price list, not a currency conversion of the Turkish price; items there are sold by Trendyol itself or by other sellers (see buy_box and other_sellers on Get Product). original_price is the crossed-out price; lowest_price_badge is the site's 'lowest price of the last N days' tag (a day count only). Trendyol publishes no numeric 30-day lowest price and no price history. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Coupons

The collectable coupons on one product's listing (the buy box, or another seller's with Seller ID): discount, discount_type, min_basket, max_discount, valid_until (Turkey time), issued_by, seller_id, mega_coupon, plus_members_only, plus product (name, seller, price). Coupons belong to each seller's listing: the buy box often has none while another seller has some. Turkey only. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Deals

Flash deals (slots plus the live or a chosen slot's items) or Super Firsatlar super discounts, with the search sorts and filters. Returns 36 items per page (at most 138 pages): count (organic), sponsored_count, total (capped at 100000: total_capped), page, total_pages, sort and items with content_id, listing_id, name, brand, category, URL, images, price, original_price, discount_percent, rrp, plus_price, lowest_price_badge, badges, rating, review_count, favourites and orders (the site's rounded text), seller (ID) and sponsored (flagged, kept, repeating across pages). Prices are in the market's currency. Each international storefront has its own price list, not a currency conversion of the Turkish price; items there are sold by Trendyol itself or by other sellers (see buy_box and other_sellers on Get Product). original_price is the crossed-out price; lowest_price_badge is the site's 'lowest price of the last N days' tag (a day count only). Trendyol publishes no numeric 30-day lowest price and no price history. Turkey only. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Delivery Estimate

Delivery estimate for one product variant from every seller listing it: time_zone and listings (listing_id, seller, buy_box, delivery start and end, ships_by, ships_in_days, cutoffs, rush_delivery_hours, local_delivery, carriers). In Turkey, City ID and District ID narrow it to an address (Istanbul 133, Sisli 54; there is no city list). No pickup points. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Product

One product by content ID or link, with the buy-box seller and every other seller's offer: prices, lowest_price_badge, stock, variants (with barcode), attributes, images, rating, review_count, favourite_count, category_rankings, buy_box (seller ID, name, score out of 10, badges, city; listing_id, prices, free_shipping, rush_delivery_hours, has_coupon), other_sellers (each seller's price, score, badges, lowest_price_badge, promotions), promotions, returnable, max_installments and vat_percent. Trendyol's developer FAQ says the buy box is chosen by algorithm metrics, not price alone. No seller e-mail, tax number or address. Prices are in the market's currency. Each international storefront has its own price list, not a currency conversion of the Turkish price; items there are sold by Trendyol itself or by other sellers (see buy_box and other_sellers on Get Product). original_price is the crossed-out price; lowest_price_badge is the site's 'lowest price of the last N days' tag (a day count only). Trendyol publishes no numeric 30-day lowest price and no price history. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Questions

A product's answered seller questions: questions (text, date, verified_buyer, answer with text and seller), topics, total, page and total_pages. Askers are not named. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Rankings

A category's top-100 list (best sellers, most favourited, most rated or top viewed), 20 per page: items (rank, content_id, name, brand, prices, lowest_price_badge, rating, review_count, in_stock, seller), total, page and total_pages. Not on the 15 English-language EU storefronts, which have no ranking lists. Prices are in the market's currency. Each international storefront has its own price list, not a currency conversion of the Turkish price; items there are sold by Trendyol itself or by other sellers (see buy_box and other_sellers on Get Product). original_price is the crossed-out price; lowest_price_badge is the site's 'lowest price of the last N days' tag (a day count only). Trendyol publishes no numeric 30-day lowest price and no price history. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Reviews

A product's reviews: rating, rating_count, rating_histogram, topics (with positive / negative counts), sizes, review_summary (Trendyol's own) and reviews (rating, text, date, likes, author as the site shows it, already masked, verified_buyer, seller, size, fit, photos), page and total_pages. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Search Suggestions

Search-box suggestions for a partial query: text, type (keyword, category, brand, store), URL, category_ids, seller_id, brand_id and image. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Seller

A seller's store profile by seller ID or store link: score out of 10, product_count, follower_count, badges, city, on_trendyol_for, average_shipping_time, question_response_time, average ratings, metrics, logo and store_url, plus (with Include Products) the seller's products as a grid. No e-mail, tax number, address or legal name. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Search Products

Search Trendyol by keyword, sorted by recommended, price, newest, best seller, most favourited or most rated and filtered by price, brand, category, seller, rating, free shipping, rush delivery, discount, lowest-price badge, seller type, flash sale, coupon or any facet. Returns 36 items per page (at most 138 pages): count (organic), sponsored_count, total (capped at 100000: total_capped), page, total_pages, sort and items with content_id, listing_id, name, brand, category, URL, images, price, original_price, discount_percent, rrp, plus_price, lowest_price_badge, badges, rating, review_count, favourites and orders (the site's rounded text), seller (ID) and sponsored (flagged, kept, repeating across pages). Prices are in the market's currency. Each international storefront has its own price list, not a currency conversion of the Turkish price; items there are sold by Trendyol itself or by other sellers (see buy_box and other_sellers on Get Product). original_price is the crossed-out price; lowest_price_badge is the site's 'lowest price of the last N days' tag (a day count only). Trendyol publishes no numeric 30-day lowest price and no price history. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Field notes

- **Include Products**: Whether to also return the seller's products as a grid. Still 1 credit.
- **Additional Options > Include Facets**: Whether to also return facets (filter groups with option values and counts). Still 1 credit.
- **Additional Options > Include Description**: Whether to also return the seller's description (text and HTML). Still 1 credit.
