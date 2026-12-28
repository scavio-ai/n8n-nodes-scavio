# Bath & Body Works

## Get Categories

The Bath & Body Works category tree as the site's navigation menu lists it: country, count, categories (ID, name, path: what Get Category Products takes, empty for a menu group; children). Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Category Products

The products of one category page by path (from Get Categories: /c/..., /g/..., /t/..., including deal pages such as /g/top-offers and /t/black-friday) or its link, with the same sorts and filters as Search Products. Returns total (the site's own count), count (at most 48: the site shows 48 results and has no page 2, so narrow with Sort and the filters), has_more, selected_filters, products (ID (for Get Product; every size is its own ID), name, brand, product_type, form, size, currency, price, list_price, promotional_price (where the site states one), promotions (ID, callout, promotional_price), rating, review_count, badge, fragrance_name, fragrance_family, online_orderable, in_store_pickup, member_exclusive, launch_date, image, url_path and us_product_id (Canada: the matching US product ID)) and facets (filter, label, values with value and count). Also category (ID, name, page_title, description, breadcrumbs). An unknown path is a charged not-found. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Offers

The current offers: the home page's offer cards and the Top Offers tiles. Returns promotions (ID, placement, title, headline, details, urgency, percent_off, price_point, promo_code, promo_code_instructions, validity as given, terms, link_path, published_at) and top_offers (ID, label, offer, applies_to, detail, urgency, link_path). Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Product

One product in full by ID or link: name, brand, product_type, form, size, currency, price, list_price, promotional_price, promotions, rating, review_count, badge, fragrance name, family, classification, description and notes (top, heart, base), description, highlights, ingredients, UPC, member_exclusive, launch_date, collection, online (orderable, purchase_limit, low_stock), in_store_pickup, images, breadcrumbs and us_product_id (Canada). Every size is its own product ID; the site publishes no stock counts. An unknown ID is a charged not-found. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Promotions

The promotions attached to one product with their start and end times (ISO, UTC) and terms as given: product_id, name, currency, price, count, promotions (ID, name, callout, promotional_price, start_date, end_date, terms). Usually 10-40 s. An unknown ID is a charged not-found. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Reviews Summary

One product's rating, review count and up to 4 newest reviews (ID, rating, title, text, date_created, date_published, verified_purchaser). No reviewer name is returned; full review paging is not offered. A product without a review summary answers rating null and no reviews. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Store

One store's public page by store ID: name, address, phone, latitude, longitude, hours by day, services, store_types (BBW, BBWO outlet, WBC White Barn), url_path and nearby_stores (where the page lists them). An unknown store ID is a charged not-found. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Store Availability

Whether one store takes a pickup order for one product: store (name, city, state), name, size, currency, price (national: the same at every store), store_orderable, pickup_purchase_limit (the most the store lets you reserve for pickup, 0-24; a purchase limit, not a count of what the store holds: the site publishes none), online_orderable, online_purchase_limit and low_stock (the site's own flag). Usually 10-40 s. An unknown product or store ID is a charged not-found. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Stores

Every store ID in the market's store directory (about 1,800 US, 114 Canada): count and stores (store_id, url_path). The directory lists store IDs only (Get Store reads a store's address and hours); there is no search by ZIP or city. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Search Products

Keyword search on Bath & Body Works (a product, a fragrance or a collection), sorted by relevance, price, top rated or new arrivals and filtered by fragrance name, fragrance family and product type. Returns total (the site's own count), count (at most 48: the site shows 48 results and has no page 2, so narrow with Sort and the filters), has_more, selected_filters, products (ID (for Get Product; every size is its own ID), name, brand, product_type, form, size, currency, price, list_price, promotional_price (where the site states one), promotions (ID, callout, promotional_price), rating, review_count, badge, fragrance_name, fragrance_family, online_orderable, in_store_pickup, member_exclusive, launch_date, image, url_path and us_product_id (Canada: the matching US product ID)) and facets (filter, label, values with value and count). Also redirect_path (where the site sends a search instead of listing results). A search with no results answers count 0. Failed calls are not charged; a not-found is charged. Costs 1 credit.
