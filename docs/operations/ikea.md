# IKEA

## Compare Prices by Country

IKEA prices by country: one article number on 2 to 10 IKEA markets in one call. Returns item_no, count, found_count, markets (country, language, currency, found, name, type_name, design, price, previous_price, price_tag, URL), errors and note. Prices are in each market's own currency, never converted. Some markets (US, Canada, Japan, Australia, South Korea, India, Malaysia, Singapore, Philippines ...) sell the same product under a different article number, so found is false there. A market that fails is listed in errors and not charged. Costs 1 credit per market that answered.

## Find Stores

The market's IKEA stores and pick-up / plan-and-order points: store_id (for Get Store Stock, Get As-Is Offers and the store filter), name, type, address, latitude, longitude, opening hours, restaurant, bistro, cafe, click and collect, Swedish Food Market and Smaland hours, store_url and opening_date; distance_km when sorted by distance. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get As-Is Offers

One IKEA store's As-is offers (ex-display, returned and second-hand items at reduced prices): per product title, description, article_numbers, currency, original_price, min_price, max_price, image and offers (offer_id, price, condition, in_box, reason_discount); plus total and total_pages. A store of another market is a charged not-found. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Categories

The market's IKEA category tree (about 1,500 categories): ID (for Get Category Products), name, URL and children. Data comes in the market's language and prices in its own currency (never converted); every answer echoes country, language and currency. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Category Products

One IKEA category's products by category ID or URL, with the search sorts and filters. Returns category (ID, name, URL, parents) and total, page, page_size, total_pages, count, sort, applied_filters, facets and items with item_no, name, type_name, design, measure_text, URL, image, price, previous_price, discount_percent, price_tag (family_price, new_lower_price, time_restricted_offer (a limited-time reduced price), lower_price_in_store, new_product, discontinued or none), lowest_price, rating, rating_count (per market as shown; many markets share one pool, some show none), badge, colors, variants, last_chance, category_path and availability (with a store ID). Data comes in the market's language and prices in its own currency (never converted); every answer echoes country, language and currency. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Deals

One of the market's IKEA deal lists (new products, IKEA Family price, new lower price, last chance, lowest price, top seller, limited edition ...), with the search sorts and filters. Returns type and total, page, page_size, total_pages, count, sort, applied_filters, facets and items with item_no, name, type_name, design, measure_text, URL, image, price, previous_price, discount_percent, price_tag (family_price, new_lower_price, time_restricted_offer (a limited-time reduced price), lower_price_in_store, new_product, discontinued or none), lowest_price, rating, rating_count (per market as shown; many markets share one pool, some show none), badge, colors, variants, last_chance, category_path and availability (with a store ID). Data comes in the market's language and prices in its own currency (never converted); every answer echoes country, language and currency. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Items

Up to 100 IKEA article numbers on one market in one call, each with the search item fields (item_no, name, type_name, design, measure_text, URL, image, price, previous_price, discount_percent, price_tag (family_price, new_lower_price, time_restricted_offer (a limited-time reduced price), lower_price_in_store, new_product, discontinued or none), lowest_price, rating, rating_count (per market as shown; many markets share one pool, some show none), badge, colors, variants, last_chance, category_path and availability (with a store ID)); numbers the market does not sell are listed in not_found. Data comes in the market's language and prices in its own currency (never converted); every answer echoes country, language and currency. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Product

One IKEA product by article number or product URL: name, type_name, description, price, previous_price, family_price, currency, images, rating, rating_count, measurements, materials, care, packaging (packages, dimensions, weight), assembly_pdfs, manuals, designer, variants, secondary_ratings, the 3 newest reviews and detail_level. Franchise markets (Puerto Rico, Dominican Republic, the Spanish islands, Iceland) return basic detail. Can take up to about 100 seconds. Data comes in the market's language and prices in its own currency (never converted); every answer echoes country, language and currency. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Reviews

An IKEA product's rating, rating_count, secondary_ratings and the 20 most recent reviews the product page shows (title, text, rating, date, author, country), plus highlighted reviews. No paging, sort or star filter. Ratings are per market as shown: many markets share one pool (KALLAX: 8,241 in Germany, Spain, Sweden), others have their own (France 2,760, Italy 1,887), and some show none (Estonia, Latvia, Lithuania, Israel, Iceland). Can take up to about 100 seconds. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Search Suggestions

What the IKEA search box suggests for a partial query: suggestions with text, type (completion, category, product, planner, content), label, URL, category_id and item_no when given. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Store Stock

Stock at one IKEA store for up to 100 article numbers: per item store_availability (status in_stock_high, in_stock_low or out_of_stock, and the site's text) and home_delivery (with a postal code). A level, not a quantity: IKEA does not publish unit counts. Numbers the market does not sell are listed in not_found; an unknown store ID is a charged not-found. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Search Products

Search IKEA products by keyword on any of 55 markets. Returns query, did_you_mean, related_searches, content and total, page, page_size, total_pages, count, sort, applied_filters, facets and items with item_no, name, type_name, design, measure_text, URL, image, price, previous_price, discount_percent, price_tag (family_price, new_lower_price, time_restricted_offer (a limited-time reduced price), lower_price_in_store, new_product, discontinued or none), lowest_price, rating, rating_count (per market as shown; many markets share one pool, some show none), badge, colors, variants, last_chance, category_path and availability (with a store ID). Puerto Rico, Dominican Republic and the Spanish islands take keyword and page only and return the first 40 results; Iceland takes keyword and page. Data comes in the market's language and prices in its own currency (never converted); every answer echoes country, language and currency. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.
