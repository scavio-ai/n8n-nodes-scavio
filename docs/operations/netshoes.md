# Netshoes

## Get Daily Deal

The Netshoes (netshoes.com.br, Brazil's sporting-goods store, part of Magalu), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in daily offer (Barato do Dia): title, starts_at, ends_at (Brasilia time), count and items (position, product_id, name, URL, image, available, seller_ids). The answer carries no prices: send a product_id to Get Product. Captured 2026-11-27: 10 products. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get List Products

A Netshoes (netshoes.com.br, Brazil's sporting-goods store, part of Magalu), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in list page by slug or /lst/ link (tenis-black-friday, the Black Friday sneakers, is the default), sorted and filtered like Search Products. 45 per page, pages 1 to 250, in the site's 7 sorts, filtered by Brand, Gender, Size, Seller, a BRL price range and any facet in Filters (JSON). Returns page, page_size, total (the site caps it at 10000: total_capped), total_pages, has_more, count, title, items (product_id as the colour code for Get Product, product_code, name, brand, department, product_type, URL, image, available, price, list_price, discount_percent, installment_count, rating, review_count, badges, colors, flavors, sizes, other_colors), facets (key, name, values with value, label and count), quick_filters, sort, filters_applied and notes. Also slug and URL. An unknown list is a charged not-found. Captured 2026-11-27: tenis-black-friday held 736 products. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Offers

Every seller's offer for one size of Netshoes (netshoes.com.br, Brazil's sporting-goods store, part of Magalu), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in, by size SKU: sku, product_id, product_code, name, size, EAN, color, available, URL, offer_count and offers (seller with ID, name, is_store and international, available, price, pix_price, pix_promotion, list_price, discount_percent, installment, installments, free_shipping). An unknown SKU is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Online Stock

The online stock count for one size of Netshoes (netshoes.com.br, Brazil's sporting-goods store, part of Magalu), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in, by size SKU and, optionally, seller: sku, seller (ID, name, is_store), quantity (as the site gives it; it may be capped) and in_stock. Without Seller ID the size's buy-box seller is used. Not a store count. Captured 2026-11-27: 549 units of an Adidas Racer TR23 size 38 online from Netshoes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Popular Searches

The Netshoes (netshoes.com.br, Brazil's sporting-goods store, part of Magalu), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in popular searches, as the site's search box lists them: count and searches (position, term). Captured 2026-11-27: 4 terms, the first tenis masculino. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Product

One Netshoes (netshoes.com.br, Brazil's sporting-goods store, part of Magalu), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in product by product ID (the colour code), a size SKU or a link: product_code, name, brand, department, product_type, genders, URL, available, listing_type, color, price_min, price_max, sellers, size_count, sizes_available, sizes (sku, size, EAN, available, price, pix_price, list_price, seller, offer_count, every seller's offer, weight_grams, release_date), colors, images, badges, breadcrumbs, specs, NCM, rating, review_count, percent_recommended and question_count. price is the card price; pix_price the Pix price (Pix is Brazil's instant payment) where a Pix promotion applies. No marketing description. An unknown product is a charged not-found. Captured 2026-11-27: an Adidas Racer TR23 men's sneaker at 249.99 BRL (list 499.99) in 8 sizes, rated 4.83 from 780 reviews. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Questions

Shoppers' questions on a Netshoes (netshoes.com.br, Brazil's sporting-goods store, part of Magalu), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in product, by product code (or a colour ID, SKU or link), 10 per page: product_code, page, total_pages, has_more, total_questions, count and questions (question, asked_at, answer, answered_at, answered_by as the seller or the site's AI assistant, answered_by_ai). No asker names or emails. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Reviews

Product reviews of Netshoes (netshoes.com.br, Brazil's sporting-goods store, part of Magalu), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in, by product code (or a colour ID, SKU or link), 13 per page, filtered by stars and photos: product_code, page, total_pages, has_more, total_reviews, total_filtered, count and reviews (review_id, rating, text, date, recommends, photo_count). Reviews are shared by every colour. No reviewer names. Captured 2026-11-27: the Adidas Racer TR23 had 780 reviews. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Seller

A Netshoes (netshoes.com.br, Brazil's sporting-goods store, part of Magalu), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in marketplace seller by seller ID: name, name_slug, official_store, active, member_since, company_name, CNPJ, address (the company's business address as the seller page shows it), products_sold, logo, URL, rating, review_count, reviews_with_comment, percent_recommended, product_quality_stamp, histogram, likert and the newest reviews without reviewer names. Contacts are not returned. An unknown seller is a charged not-found. Captured 2026-11-27: seller 21072 had sold 163603 products, rated 4.53 from 2978 reviews. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Shipping

Delivery options for one size of Netshoes (netshoes.com.br, Brazil's sporting-goods store, part of Magalu), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in, by size SKU and CEP (Brazilian postal code): sku, cep, seller, price, pix_price, count, options (type such as NORMAL or COLLECT_MAGALU pickup, service, seller_id, cost, free, min_days, max_days, min_date, max_date), lowest_cost, fastest and free_shipping_threshold. The price here is the size's buy-box price and can differ by a few reais from the price Get Product shows. Captured 2026-11-27: an Adidas Racer TR23 size 38 shipped free to CEP 01310-100 in 3 days. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Search Products

Netshoes (netshoes.com.br, Brazil's sporting-goods store, part of Magalu), Brazil only, Portuguese text, prices in BRL as shown to a visitor who is not signed in keyword search. 100 per page, pages 1 to 100, in the site's 7 sorts, filtered by Brand, Gender, Size, Seller, a BRL price range and any facet in Filters (JSON). Returns page, page_size, total (the site caps it at 10000: total_capped), total_pages, has_more, count, title, items (product_id as the colour code for Get Product, product_code, name, brand, department, product_type, URL, image, available, price, list_price, discount_percent, installment_count, rating, review_count, badges, colors, flavors, sizes, other_colors), facets (key, name, values with value, label and count), quick_filters, sort, filters_applied and notes. Also query and landing_page (a keyword the site sends to a landing page returns that page's products, and says so). No results is an empty, charged answer. Captured 2026-11-27: tenis corrida filtered to nike matched 214 products, the first at 399.99 BRL (list 799.99). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).
