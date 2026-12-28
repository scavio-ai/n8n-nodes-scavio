# REI

## Find Stores

REI stores near a US ZIP code or coordinates, ordered by distance, up to 10 within 100 miles by default (up to 250): store_number, name, type, address, phone, coordinates, distance_miles, URL, open_for_shopping, curbside_pickup, product_count and events (upcoming special hours as given, e.g. Thanksgiving and #OptOutside closures, plus normal hours). A place with no store in range is an empty list. A not-found is charged; failed calls and refused inputs are not. Costs 2 credits (credits_used says what was charged).

## Get Category Products

Browse one REI category by slug or link (tents, mens-rain-jackets, camping-and-hiking...), sorted and filtered like Search Products. 30 or 90 items per page, each with position, product_id (what Get Product and Get Reviews take), name, brand, URL, image, rating, review_count, price and price_max (current), compare_at, regular_price, percent_off, savings_text, price_type (regular, sale or outlet), sale, clearance, outlet, members_only (REI's Just for Members badge), available, online_only, badges, flair (dated promo text as given, e.g. Sale Ends Dec 1), attributes, colors and sizes (with the sku_id Get Store Stock takes). Also returns page, page_size, total, total_pages, has_more, count, sort, title, facets (key, title, values with value, label, count, selected; any of them works in Facets), categories, breadcrumbs, store_filter and notes. Prices in USD as shown to a visitor who is not signed in. Categories holds the child categories with counts. An unknown category is a charged not-found. A not-found is charged; failed calls and refused inputs are not. Costs 2 credits (credits_used says what was charged).

## Get Deals

REI deal listings: Deals (everything on sale or clearance) or REI Outlet, optionally in one category, sorted and filtered like Search Products. 30 or 90 items per page, each with position, product_id (what Get Product and Get Reviews take), name, brand, URL, image, rating, review_count, price and price_max (current), compare_at, regular_price, percent_off, savings_text, price_type (regular, sale or outlet), sale, clearance, outlet, members_only (REI's Just for Members badge), available, online_only, badges, flair (dated promo text as given, e.g. Sale Ends Dec 1), attributes, colors and sizes (with the sku_id Get Store Stock takes). Also returns page, page_size, total, total_pages, has_more, count, sort, title, facets (key, title, values with value, label, count, selected; any of them works in Facets), categories, breadcrumbs, store_filter and notes. Prices in USD as shown to a visitor who is not signed in. Per-item end dates come as flair text as REI gives it; there is no price history (poll and store). A not-found is charged; failed calls and refused inputs are not. Costs 2 credits (credits_used says what was charged).

## Get Product

One REI product by ID or link: name, brand, description, features, specs, breadcrumbs, price range with compare-at, outlet, badges, members_only, member_reward_estimate (REI's estimate of the co-op member reward; not a member price), return_days, colors, sizes, images and every SKU (sku_id, color, size, available, status, price, compare_at, price_type, savings, UPC, new_arrival, store_pickup_only), the review summary (count, average, histogram, recommended percent, fit) and questions with answers (no author names). An unknown product is a charged not-found. A not-found is charged; failed calls and refused inputs are not. Costs 2 credits (credits_used says what was charged).

## Get Reviews

Reviews of one REI product, 10 per page in the site's 5 sorts, optionally filtered by star rating: total (matching reviews), total_reviews, total_pages, has_more and reviews (review_id, rating, title, text, dates, would_recommend, helpful votes, badges, verified_purchaser, incentivized, syndicated_from, fit, reviewer_context bands, purchased_size, photo_count, brand_responses, original_product_name). No reviewer names or locations; staff and reviewer names are taken out of brand responses. A not-found is charged; failed calls and refused inputs are not. Costs 2 credits (credits_used says what was charged).

## Get Search Suggestions

REI search-term suggestions for a partial query (term, top_products_available): terms that start with the query, then terms that contain it. ,.

## Get Store Details

One REI store by store number: name, type, address, phone, coordinates, time zone, URL, opened, open and closure flags, curbside, rentals, bike shop, ski shop, used gear and trade-in flags, services, rentals, departments, hours (normal, curbside and dated special hours as given) and holidays. An unknown store is a charged not-found. A not-found is charged; failed calls and refused inputs are not. Costs 2 credits (credits_used says what was charged).

## Get Store Stock

Store pickup status of one REI SKU at the 4-10 REI stores nearest a US ZIP code, a city and state, or coordinates: count, in_stock_count, ship_to_store_count and stores (status: in_stock = on the shelf for pickup, ship_to_store = free shipping to that store, unavailable; status_text, estimated_arrival and the store). These are REI's pickup flags: REI publishes no unit counts. A location REI cannot place is an uncharged error. A not-found is charged; failed calls and refused inputs are not. Costs 2 credits (credits_used says what was charged).

## Search Products

Search REI (rei.com, US) by keyword in the site's 9 sorts, filtered by any facet (brand, price, rating, deals, features, color, size...) and by one store. 30 or 90 items per page, each with position, product_id (what Get Product and Get Reviews take), name, brand, URL, image, rating, review_count, price and price_max (current), compare_at, regular_price, percent_off, savings_text, price_type (regular, sale or outlet), sale, clearance, outlet, members_only (REI's Just for Members badge), available, online_only, badges, flair (dated promo text as given, e.g. Sale Ends Dec 1), attributes, colors and sizes (with the sku_id Get Store Stock takes). Also returns page, page_size, total, total_pages, has_more, count, sort, title, facets (key, title, values with value, label, count, selected; any of them works in Facets), categories, breadcrumbs, store_filter and notes. Prices in USD as shown to a visitor who is not signed in. Used gear is not listed: REI does not sell it online. A not-found is charged; failed calls and refused inputs are not. Costs 2 credits (credits_used says what was charged).
