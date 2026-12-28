# Buscape + Zoom

## Get Categories

The Buscape and Zoom (buscape.com.br and zoom.com.br, Brazil's price comparison sites; one catalog with the same IDs), Portuguese text, prices in BRL category tree: the top-level branches (slug, URL), or with Branch the branch and its categories (ID for Get Category Products, name, slug, type, URL). An unknown branch is a charged not-found. Captured 2026-11-27: the eletrodomesticos branch held 18 categories. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Category Products

One Buscape and Zoom (buscape.com.br and zoom.com.br, Brazil's price comparison sites; one catalog with the same IDs), Portuguese text, prices in BRL category by ID or slug, sorted and filtered like Search: category, breadcrumb and page, page_size, sort, total (capped at 10000: total_capped), total_pages, has_more, count, items (position, type product or offer, product_id for Get Product and Get Offers, offer_id, name, URL, image, category, price as the lowest cash price, installments, store_count, stores, best_offer, price_drop_percent, competitiveness_index, rating, review_count, marketplace, stamps), facets (key, values with counts; send back in Filters), categories, price_range and filters_applied. An unknown category is a charged not-found. Store links are not returned. Captured 2026-11-27: category 8 (Geladeira) held 4053 items. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Deal Landing

One Buscape and Zoom (buscape.com.br and zoom.com.br, Brazil's price comparison sites; one catalog with the same IDs), Portuguese text, prices in BRL campaign landing (black-friday, oferta-do-dia-buscape, black-friday-zoom ...): slug, title, brand, updated_at, URL and sections (kind: featured_offers, search_items or product_highlight, title, subtitle, from, to, items) as the site's editors arrange them. An unknown landing is a charged not-found. Store links are not returned. Captured 2026-11-27: black-friday held 6 sections. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Deals

The Buscape and Zoom (buscape.com.br and zoom.com.br, Brazil's price comparison sites; one catalog with the same IDs), Portuguese text, prices in BRL deals list as the site's Ofertas page builds it (products scoring 0.8 or more on its competitiveness index), by category or keyword, sorted and filtered like Search. Returns page, page_size, sort, total (capped at 10000: total_capped), total_pages, has_more, count, items (position, type product or offer, product_id for Get Product and Get Offers, offer_id, name, URL, image, category, price as the lowest cash price, installments, store_count, stores, best_offer, price_drop_percent, competitiveness_index, rating, review_count, marketplace, stamps), facets (key, values with counts; send back in Filters), categories, price_range and filters_applied. Store links are not returned. Captured 2026-11-27: a deals list held 305 items. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Lowest Price

The lowest current price of one Buscape and Zoom (buscape.com.br and zoom.com.br, Brazil's price comparison sites; one catalog with the same IDs), Portuguese text, prices in BRL product: product_id, offer_id, store_id, price, list_price (as given), price_drop_percent, stock, active and updated_at. An unknown product is a charged not-found. Captured 2026-11-27: product 12755140 at 4537.84 BRL. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Offers

Every store offer for one Buscape and Zoom (buscape.com.br and zoom.com.br, Brazil's price comparison sites; one catalog with the same IDs), Portuguese text, prices in BRL product, sorted by cash price, installment total, discount or cashback price and filtered by variant, up to 50 a page: total, store_count, total_pages, offers (offer_id, SKU ID, name, image, store with ID, name and is_marketplace, price as the cash price, installment_total, installments, price_drop_percent, competitiveness_index, stock, condition, cross_border, variants), best_offer, priciest_offer and variant_filters. A product with no offers (or unknown) is a charged not-found. Store links are not returned. Captured 2026-11-27: product 13994006 had 54 offers from 5 stores, the lowest 2308 BRL. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Price History

The price history of one Buscape and Zoom (buscape.com.br and zoom.com.br, Brazil's price comparison sites; one catalog with the same IDs), Portuguese text, prices in BRL product: the day's lowest price in BRL and its store, for 40 days or 3 to 12 months: period, months, count, lowest, highest, latest and points (date, price, store_id). A product without history (or unknown) is a charged not-found. Captured 2026-11-27: product 12755140 over 40 days ran from 5057.99 down to 4299 BRL. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Product

One Buscape and Zoom (buscape.com.br and zoom.com.br, Brazil's price comparison sites; one catalog with the same IDs), Portuguese text, prices in BRL product by ID or page link: name, URL, status, rating, review_count, category, breadcrumb, category_rank, stamps, images, specs, offer_count, store_count, best_offer, priciest_offer, offers as the page shows them, variant_filters, price_history_40_days, price_tip (the site's own price tip, as given: good_price, regular_price, best_history_price or not_enough_history, with the median price), expert (the site editors' pros and cons, as given) and up to 10 store reviews (no reviewer names). An unknown product is a charged not-found. Store links are not returned. Captured 2026-11-27: the iPhone 16 128GB, rated 4.8 from 6077 reviews, 22 offers from 6 stores. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Shipping Estimate

Freight estimates for one Buscape and Zoom (buscape.com.br and zoom.com.br, Brazil's price comparison sites; one catalog with the same IDs), Portuguese text, prices in BRL product to a Brazilian CEP (postal code), per store offer (up to 50): offers (offer_id, store, price, freight with type, price in BRL, delivery_days and text, and the store's coupon promotions), as the product page shows them. Send the CEP's state and city. Stores that publish no estimate have an empty freight list. A product with no offers (or unknown) is a charged not-found. Captured 2026-11-27: product 13994006 to CEP 01310-100 had estimates for 7 of 10 offers. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Store

One store on Buscape and Zoom (buscape.com.br and zoom.com.br, Brazil's price comparison sites; one catalog with the same IDs), Portuguese text, prices in BRL and its coupons: store (ID, name, store_ids, logo, cashback_percent, URL), coupon_count and coupons (coupon_id, type, discount_type, value, code, description, starts_at, expires_at, status, product_id, category_id, devices, brands) as the store page lists them. The sites publish no store ratings. An unknown store is a charged not-found. Coupon links are not returned. Captured 2026-11-27: store 21 (KaBuM!) listed 100 coupons. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Suggestions

Buscape and Zoom (buscape.com.br and zoom.com.br, Brazil's price comparison sites; one catalog with the same IDs), Portuguese text, prices in BRL search suggestions as its search box shows them: query, count and suggestions (query, position, category). Captured 2026-11-27: geladeira gave 8 suggestions. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Search

Buscape and Zoom (buscape.com.br and zoom.com.br, Brazil's price comparison sites; one catalog with the same IDs), Portuguese text, prices in BRL keyword search, up to 100 a page, sorted by relevance, price, rating or price drop and filtered by any facet, price range, category, marketplace or best-selling store: query, page, page_size, sort, total (capped at 10000: total_capped), total_pages, has_more, count, items (position, type product or offer, product_id for Get Product and Get Offers, offer_id, name, URL, image, category, price as the lowest cash price, installments, store_count, stores, best_offer, price_drop_percent, competitiveness_index, rating, review_count, marketplace, stamps), facets (key, values with counts; send back in Filters), categories, price_range and filters_applied. category_suggestion is the category the site narrows the keyword to. Store links are not returned. Captured 2026-11-27: geladeira gave 4053 results, the first the Geladeira Brastemp BRM46MB from 2308 BRL across 5 stores. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).
