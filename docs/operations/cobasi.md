# Cobasi

## Get Brand Products

The products of one brand at Cobasi (cobasi.com.br, the Brazilian pet store of Grupo Petz Cobasi), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in, by brand slug, sorted by best sellers or price: brand (slug, name, URL). 20 products per page; Cobasi stops paging at page 50 (1,000 products). Returns page, page_size, sort, total, total_pages, has_more, count, items (product_id for Get Product, name, URL, image, brand, price, list_price as the regular price when a lower price applies, discount_percent, available, rating, skus with the sku_id Get Pickup and Delivery takes) and note. An unknown brand is a charged not-found. Captured 2026-11-27: golden had 67 products. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Category Products

One Cobasi (cobasi.com.br, the Brazilian pet store of Grupo Petz Cobasi), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in category by path, sorted by best sellers or price: category, URL, subcategories (category_id, name, path, has_children) and facets with counts. 20 products per page; Cobasi stops paging at page 50 (1,000 products). Returns page, page_size, sort, total, total_pages, has_more, count, items (product_id for Get Product, name, URL, image, brand, price, list_price as the regular price when a lower price applies, discount_percent, available, rating, skus with the sku_id Get Pickup and Delivery takes) and note. total is null when the category page does not count its products. An unknown category is a charged not-found. Captured 2026-11-27: cachorro/racao had 4 subcategories. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Deals

The Cobasi (cobasi.com.br, the Brazilian pet store of Grupo Petz Cobasi), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in deals page (Promocoes): products on promotion with the deal price next to the regular price (list_price) and discount_percent, sorted by relevance, price or discount. 20 products per page; Cobasi stops paging at page 50 (1,000 products). Returns page, page_size, sort, total, total_pages, has_more, count, items (product_id for Get Product, name, URL, image, brand, price, list_price as the regular price when a lower price applies, discount_percent, available, rating, skus with the sku_id Get Pickup and Delivery takes) and note. Cobasi publishes no validity dates for these deals. Captured 2026-11-27: 1293 products on promotion. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Pickup and Delivery

Pickup and delivery for one Cobasi (cobasi.com.br, the Brazilian pet store of Grupo Petz Cobasi), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in SKU at a Brazilian CEP (postal code), for the quantity asked: pickup (available, ready_in, store_count, stores near the CEP that can hand the SKU over, usually in 45 minutes) and delivery options (option_id, name, price in BRL, free, estimate). Flags, not unit counts: Cobasi publishes no per-store stock or per-store prices. Captured 2026-11-27: SKU 934097 at CEP 01310-100 could be picked up at 11 stores or delivered for 7.90 BRL in 2 business days. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Product

One Cobasi (cobasi.com.br, the Brazilian pet store of Grupo Petz Cobasi), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in product by product ID or link: name, URL, brand, brand_id, categories, images, available, sold_by, main_sku_id, skus (sku_id, size name, EAN, available, price, list_price, discount_percent, subscription_price as the Compra Programada price, null unless can_subscribe, installments, price_per_measure such as the price per kg, best_value, is_kit, price_valid_until), subscription frequencies when the product can be bought on subscription, specs, dimensions, rating and 4 recent reviews without reviewer names. available is a flag, not a unit count. Pix prices, per-store prices or units and marketplace sellers are not returned. An unknown product is a charged not-found. Captured 2026-11-27: a Formula Natural Fresh Meat dog food, 1 kg at 59.99 BRL (list 74.99), rated 4.9 from 669 reviews. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Questions

Shopper questions about one Cobasi (cobasi.com.br, the Brazilian pet store of Grupo Petz Cobasi), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in product with Cobasi's answers, 4 per page: total, total_pages, has_more and questions (question_id, question, answer, answered_at). The answer's opening greeting, which names the asker, is removed; no asker names. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Reviews

Customer reviews of one Cobasi (cobasi.com.br, the Brazilian pet store of Grupo Petz Cobasi), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in product, in Cobasi's own recent-review order, 4 per page: total, total_pages, average_rating, stars, recommend_percent and reviews (date, purchase_date, rating, recommends, text). No reviewer names. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Search Suggestions

The Cobasi (cobasi.com.br, the Brazilian pet store of Grupo Petz Cobasi), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in search suggestions for the start of a search: query, misspelled (Cobasi corrected the spelling), count and up to 5 suggestions. Captured 2026-11-27: areia gato gave 5 suggestions. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Store

One Cobasi (cobasi.com.br, the Brazilian pet store of Grupo Petz Cobasi), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in store by slug or link: name, URL, address, latitude, longitude, phone, WhatsApp link, hours per weekday, holiday_hours, grooming_hours and vet_hours where offered, services, pet_services and online_scheduling. An unknown store is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Stores

The Cobasi (cobasi.com.br, the Brazilian pet store of Grupo Petz Cobasi), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in store directory, narrowed by state and city: total, count and stores (store_id, slug for Get Store, name, URL, address, latitude, longitude, services such as pickup in 45 minutes, vet pharmacy or grooming). Captured 2026-11-27: 253 stores, 149 in SP. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Search Products

Cobasi (cobasi.com.br, the Brazilian pet store of Grupo Petz Cobasi), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in keyword search, sorted by relevance, price or discount and narrowed by any facet (brand, department, pet size, age, flavour and more). 20 products per page; Cobasi stops paging at page 50 (1,000 products). Returns page, page_size, sort, total, total_pages, has_more, count, items (product_id for Get Product, name, URL, image, brand, price, list_price as the regular price when a lower price applies, discount_percent, available, rating, skus with the sku_id Get Pickup and Delivery takes) and note. Also query, facets (key, label, values with value, label, count, selected; send values in Filters) and filters_applied. Subscription prices are on Get Product. Captured 2026-11-27: racao golden matched 237 products, the first at 159.99 BRL. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).
