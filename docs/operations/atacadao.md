# Atacadao

## Get Categories

The Atacadao (atacadao.com.br, the Brazilian cash-and-carry wholesale chain of Grupo Carrefour Brasil), Brazil only, Portuguese text, prices in BRL department tree: count, node_count and categories (category_id, name, path, URL, children); use path or category_id in Get Category Products. Captured 2026-11-27: 20 departments and 644 nodes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Category Products

One Atacadao (atacadao.com.br, the Brazilian cash-and-carry wholesale chain of Grupo Carrefour Brasil), Brazil only, Portuguese text, prices in BRL category listing by path or category ID, at one store, sorted and filtered like Search Products. Prices are the online prices of the store chosen in Store ID; without one, the site's default store (atacadaobr60, Vila Maria, Sao Paulo). Returns category, category_id, URL and store_id, priced_store_id, page, page_size, total (the store's matching items), total_pages, has_more, count, sort, filters_applied, items (position, SKU for Get Product, product_id, name, brand, URL, image, measurement_unit, unit_multiplier, units_per_box (the case size), reference_code, price (the unit price for 1 unit), price_tiers (every quantity tier the store gives: min_quantity and unit_price), bulk_unit_price, online_exclusive_price, priced_store_id, categories, collections) and notes. Items the chosen store does not sell are left out. There is no was-price: the quantity tiers are the deal. An unknown category ID is a charged not-found; an unknown path is an empty answer. Captured 2026-11-27: mercearia/graos at atacadaobr340 held 76 items. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Facets

The filter values of Atacadao (atacadao.com.br, the Brazilian cash-and-carry wholesale chain of Grupo Carrefour Brasil), Brazil only, Portuguese text, prices in BRL for a query and / or category, brand or collection at one store: total and facets (key, label, param naming the option each one goes back into, values with label, count and selected, or min / max) with the store's own counts. Captured 2026-11-27: arroz at atacadaobr340 gave 52 items and 5 facets. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Flyers

The current flyers (folhetos) of one Atacadao store: store_number, store_id, name, slug, URL, count and flyers (flyer_id, name, valid_from, valid_to, pdf_url (the flyer document, PDF, as the store page links it), thumbnail_url, priority). The flyer is returned as a link and is not opened. An unknown store is a charged not-found. Captured 2026-11-27: store 340 listed 6 Black Friday flyers. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Product

One Atacadao (atacadao.com.br, the Brazilian cash-and-carry wholesale chain of Grupo Carrefour Brasil), Brazil only, Portuguese text, prices in BRL product by SKU, EAN, product ID, slug or link, priced at one store: SKU, product_id, name, complement_name, brand, EAN (EAN-13), reference_code, URL, images, categories, measurement_unit, unit_multiplier, units_per_box, specifications, available_at_store, price, price_tiers, bulk_unit_price, online_exclusive_price, priced_store_id and collections. Prices are the online prices of the store chosen in Store ID; without one, the site's default store (atacadaobr60, Vila Maria, Sao Paulo). No marketing description, stock units, reviews or price history. An unknown product is a charged not-found; a product the store does not sell comes back with available_at_store false and no price. Captured 2026-11-27: the Arroz Branco Namorado Tipo 1 5kg at atacadaobr340 was 21.89 BRL for 1 unit and 21.39 BRL each from 6. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Search Suggestions

The Atacadao (atacadao.com.br, the Brazilian cash-and-carry wholesale chain of Grupo Carrefour Brasil), Brazil only, Portuguese text, prices in BRL search box for the start of a search: suggestions (term, count, attributes) and top_searches (term, count); without Query, the top searches alone. Captured 2026-11-27: arroz gave 5 completions next to 10 top searches. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Store

One Atacadao store in full: store_number, store_id, sells_online, name, slug, URL, format, address, phone, latitude, longitude, hours, holiday_hours, online_services, flyer_count, services (bakery, butcher, cafe, fuel station ...), recycling_points, payment_methods, credit_cards, meal_vouchers and flyers. An unknown store is a charged not-found. Captured 2026-11-27: store 340, Tatuape 24hrs in Sao Paulo, with 8 services and 6 flyers. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Stores

The Atacadao store directory for a Brazilian state and, optionally, a city: total, page, page_size, total_pages, has_more, count and stores (store_number, store_id for Store ID (null when the store does not sell online), sells_online, name, slug, URL, format, address, phone, latitude, longitude, hours, holiday_hours, online_services, flyer_count). A city with no store is a charged not-found that lists the state's cities. Captured 2026-11-27: Sao Paulo city listed 21 stores. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Stores Near

The Atacadao pickup stores near a Brazilian CEP (postal code) or a point, nearest first: total, count and stores (store_id, store_number, pickup_point_id, name, distance_km, address, latitude, longitude, hours); for a CEP also serving_stores (the stores the site offers for that CEP). Captured 2026-11-27: CEP 01310-100 listed 33 pickup stores, the nearest 4.9 km away. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Search Products

Atacadao (atacadao.com.br, the Brazilian cash-and-carry wholesale chain of Grupo Carrefour Brasil), Brazil only, Portuguese text, prices in BRL keyword search at one store, sorted by the site's 8 sorts and filtered by category (1 to 3 levels), brand, price range, collection and any other facet. Prices are the online prices of the store chosen in Store ID; without one, the site's default store (atacadaobr60, Vila Maria, Sao Paulo). Returns query and store_id, priced_store_id, page, page_size, total (the store's matching items), total_pages, has_more, count, sort, filters_applied, items (position, SKU for Get Product, product_id, name, brand, URL, image, measurement_unit, unit_multiplier, units_per_box (the case size), reference_code, price (the unit price for 1 unit), price_tiers (every quantity tier the store gives: min_quantity and unit_price), bulk_unit_price, online_exclusive_price, priced_store_id, categories, collections) and notes. Items the chosen store does not sell are left out. There is no was-price: the quantity tiers are the deal. No results is an empty, charged answer. Captured 2026-11-27: arroz at atacadaobr340 matched 52 items, the first the Arroz Branco Camil Tipo 1 5kg at 20.29 BRL. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).
