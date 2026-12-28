# Argos

## Get Categories

Argos's department tree (14 departments) with groups and links, each with a category_id for Get Category Products. Failed calls are not charged; a not-found is charged. Costs 2 credits.

## Get Category Products

One category's products by category ID, 24 per page: items with product_id, URL, name, brand, price, was_price, save, offer_text, clearance, badges, rating, review_count, seller, deliverable, reservable, free_delivery, delivery_cost and image, plus total, total_capped (Argos stops counting at 10,000: true means 10,000 or more), total_pages, has_more, count, tu_clothing_excluded (Tu Clothing items Argos lists but sells on its own site: left out) and facets (the filter inputs the list offers). Filters and sorts as in Search Products. Prices are numbers in GBP as Argos shows them: price, was_price (the site's was price), save (computed by Scavio as was_price - price), offer_text (the site's own words, e.g. Half Price) and badges as given (e.g. Black_Friday, price_guarantee). seller is argos or trusted_seller (Argos's marketplace). No price history: schedule a workflow to track changes. Failed calls are not charged; a not-found is charged. Costs 2 credits.

## Get Deals

Argos deal collections: Black Friday, Clearance and Special Offers as full lists (24 per page, with filters and sorts), or Top 100, Argos's own Top 100 deals list (2 pages of 60, page only): items with product_id, URL, name, brand, price, was_price, save, offer_text, clearance, badges, rating, review_count, seller, deliverable, reservable, free_delivery, delivery_cost and image. Prices are numbers in GBP as Argos shows them: price, was_price (the site's was price), save (computed by Scavio as was_price - price), offer_text (the site's own words, e.g. Half Price) and badges as given (e.g. Black_Friday, price_guarantee). seller is argos or trusted_seller (Argos's marketplace). No price history: schedule a workflow to track changes. Failed calls are not charged; a not-found is charged. Costs 2 credits.

## Get Product

One product by ID or link: template (argos or trusted_seller), EAN, price, was_price, save, offer_text, badges with start and end dates (one entry per badge code), rating (null without reviews), features, variants, special offers, Nectar points, care plans, payment options, bundles, breadcrumb, rating distribution, question and answer counts and the first 10 reviews. Trusted Seller items carry the fields their page shows (seller_name is null: the page names no seller; delivery_price and free_delivery are null, and free_delivery and delivery_cost are null in lists: the seller sets delivery). A withdrawn or unknown product is a charged 404; a Tu Clothing ID is a 400. Prices are numbers in GBP as Argos shows them: price, was_price (the site's was price), save (computed by Scavio as was_price - price), offer_text (the site's own words, e.g. Half Price) and badges as given (e.g. Black_Friday, price_guarantee). seller is argos or trusted_seller (Argos's marketplace). No price history: schedule a workflow to track changes. Failed calls are not charged; a not-found is charged. Costs 2 credits.

## Get Questions

One product's customer questions with their answers (text, source: staff, brand or customer, best_answer, helpful counts), up to 50 per page. No asker or answerer names. Failed calls are not charged; a not-found is charged. Costs 2 credits.

## Get Reviews

One product's reviews, up to 100 per page with every review reachable, five sorts and a star filter: total, summary (Argos's own AI-generated summary of the reviews, labelled as such), stats and reviews (rating, title, text, submitted_at, recommended, helpful counts, syndicated and syndication_source, argos_colleague, photos, brand_response presence and date). No reviewer names, locations, ages or genders. Failed calls are not charged; a not-found is charged. Costs 2 credits.

## Get Search Suggestions

Argos's search suggestions for a partial query, each with Argos's popularity weight, in Argos's order (not sorted by weight). Failed calls are not charged; a not-found is charged. Costs 2 credits.

## Get Store Stock

Whether 1 to 10 Argos products can be collected at the Argos stores near a UK postcode (nearest first, up to 10 within 50 miles) and delivered to a postcode. Each store has a state per product: collect_now, collect_today, collect_tomorrow, collect_later, out_of_stock or not_available, with available_from and the site's message; delivery is same_day (Fast Track), next_day, later (Argos's "Delivery within N days", with days = N), out_of_stock or not_available; quote delivery from state and message (available_from is the date Argos returns, as given). Store types: argos_store (a standalone Argos store), inside_sainsburys (an Argos counter inside a Sainsbury's store), collection_point (a collect-only point, no shop). A postcode that does not exist gets no answer from Argos: an unbilled 502 after about 50 seconds. Availability states, not unit counts (Argos shows none). Trusted Seller items are never stocked in stores (400). Failed calls are not charged; a not-found is charged. Costs 2 credits.

## Get Stores

Argos stores near a UK postcode (nearest first, up to 10 within 50 miles; type argos_store, inside_sainsburys (an Argos counter inside a Sainsbury's store) or collection_point (collect-only, no shop), distance, address, phone (+44...), hours), or one store by its reference (stores[].store) with opening hours, special hours and services. No stock: use Get Store Stock. Failed calls are not charged; a not-found is charged. Costs 2 credits.

## Search Products

Search Argos for prices, was prices, offers and badges, 24 per page up to page 200: items with product_id, URL, name, brand, price, was_price, save, offer_text, clearance, badges, rating, review_count, seller, deliverable, reservable, free_delivery, delivery_cost and image, plus total, total_capped (Argos stops counting at 10,000: true means 10,000 or more), total_pages, has_more, count, tu_clothing_excluded (Tu Clothing items Argos lists but sells on its own site: left out) and facets (the filter inputs the list offers). Not available: unit counts, price history, a brand directory (brand is a filter), Argos Ireland, card or checkout prices, Argos Pay terms. Prices are numbers in GBP as Argos shows them: price, was_price (the site's was price), save (computed by Scavio as was_price - price), offer_text (the site's own words, e.g. Half Price) and badges as given (e.g. Black_Friday, price_guarantee). seller is argos or trusted_seller (Argos's marketplace). No price history: schedule a workflow to track changes. Failed calls are not charged; a not-found is charged. Costs 2 credits.
