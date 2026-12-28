# Rakuten

## Get Category Stores

One rakuten.com category (US): every store with Cash Back in it, 36 a page, sorted recommended, cash back, A to Z or Z to A. Returns category (ID, name, slug), sort, page, per_page, total, pages, has_more, count and stores (store_id, name, slug, page_path, rate_text, was_text, elevated, reward, was_amount, in_store, image); page 1 adds subcategories and sections (the category page's featured stores, deals, coupons and products). Captured 2026-11-26: Electronics held 258 stores over 8 pages. Rakuten publishes no end dates for cash back rates: poll and store the answers to track rate changes. An unknown category is a charged not-found. Rakuten's shopping-trip links are never returned: page_path is the store's Rakuten page path as a plain identifier. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Deals

Rakuten's event pages on rakuten.com (US): Black Friday, Cyber Monday or the deals and coupons hub, or one store's own Black Friday page. Returns page, store, count and sections (title, kind: stores, coupons or products, total, has_more, count, items): stores with current and was rates, coupons with codes, product deals with sale and was prices and Rakuten's tag as given. Rakuten gives no start or end dates. Captured 2026-11-26: the Black Friday page had 8 sections. Rakuten's shopping-trip links are never returned: page_path is the store's Rakuten page path as a plain identifier. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get In-Store Offers

Rakuten's card-linked in-store cash back offers (US), 21 a page: page, per_page, total, pages, has_more, count and offers (offer_id, store_id, name, slug, page_path, rate_text, amount, type, status, terms as Rakuten writes them, image). The public list only: Scavio never adds an offer to an account. Captured 2026-11-26: 84 offers over 4 pages. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Rates

Current cash back rates for up to 100 stores in one call on Rakuten (rakuten.com, the cashback site, formerly Ebates), US or UK: the cheap batch check for rate changes. Returns requested, count, stores in the order asked (store_id, name, slug, page_path, rate_text, rate_with_type_text, amount, type, up_to, was_text, was_amount, elevated, tiered, in_store, image) and not_found. Captured 2026-11-26: Macy's 12% Cash Back, Kohl's 2% Cash Back. Rakuten publishes no end dates for cash back rates: poll and store the answers to track rate changes. Rakuten's shopping-trip links are never returned: page_path is the store's Rakuten page path as a plain identifier. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Store

One store on Rakuten (rakuten.com, the cashback site, formerly Ebates) by slug, link or ID: rate_text, online rate (rate_text, was_text, amount, type, up_to, tiered), elevated, was_amount, boosted, in_store rate, category_rates, terms (text, exclusions, special terms), in_store_terms, posting_time, free_shipping, about, title, the first coupons and reviews (average, count, rating and text; no reviewer names). Rakuten Canada (English or French) adds special_conditions, days_to_report, total_cash_back_to_date and attributes. Captured 2026-11-26: Macy's on rakuten.com at 12% Cash Back (was 2%); Argos on rakuten.co.uk up to 0.82% Cashback; Best Buy on rakuten.ca in French up to 6% (was 1%). Rakuten publishes no end dates for cash back rates: poll and store the answers to track rate changes. An unknown store is a charged not-found. Rakuten's shopping-trip links are never returned: page_path is the store's Rakuten page path as a plain identifier. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Store Coupons

Every coupon and deal one store has on Rakuten (rakuten.com, the cashback site, formerly Ebates), US or UK, 18 a page: store_id, name, page, per_page, total, pages, has_more, count and coupons (coupon_id, description, code (null on a deal), restriction, tag such as ENDS TODAY, rate_text, was_rate_text, image). Rakuten US and UK give no coupon end dates. Captured 2026-11-26: Macy's had 100 coupons and deals over 6 pages. Rakuten's shopping-trip links are never returned: page_path is the store's Rakuten page path as a plain identifier. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Stores

The store directory of Rakuten (rakuten.com, the cashback site, formerly Ebates) with every store's current cash back rate, in the US, UK or Canada (English or French). US and UK page Rakuten's all-stores list (36 a page; US filters by category); Canada reads its list or one department and filters by flag. Returns sort, category, page, per_page, total, pages, has_more, count, stores (store_id, name, slug, page_path, rate_text, was_text, elevated, reward, was_amount, in_store, image; Canada adds coupons_only and flags), categories (US) or departments and filters (Canada). Captured 2026-11-26: the US list held 3208 stores over 90 pages. Rakuten publishes no end dates for cash back rates: poll and store the answers to track rate changes. Rakuten's shopping-trip links are never returned: page_path is the store's Rakuten page path as a plain identifier. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Suggestions

The rakuten.com search box suggestions (US): stores (total and items with store_id, name, slug, page_path, rate_text, amount, type, up_to, in_store_text, logo) and product terms with their categories. Failed calls and refused inputs are not charged. Costs 1 credit (credits_used says what was charged).

## Search

Search Rakuten (rakuten.com, the cashback site, formerly Ebates) for a store, brand or product. Type All (US, UK): top_store, offers_cash_back (false with no_cash_back_message when Rakuten says the store does not offer Cash Back), store_lists, coupons and products (product_id, item_id, name, store_id, store_name, price, was_price, tag, rate_text, store_count, image). Type Stores: every store matching the query, 12 a page (US pages). Type Coupons: the coupons matching it. Canada: stores, products and coupons. Captured 2026-11-26: nike on rakuten.com gave Nike as the top store and 437925 products. Rakuten's shopping-trip links are never returned: page_path is the store's Rakuten page path as a plain identifier. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).
