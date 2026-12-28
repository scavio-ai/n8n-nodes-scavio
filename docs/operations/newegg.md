# Newegg

## Get Categories

The newegg.com menu tree: department and category counts and categories (name, category ID, link, children). The category ID is what Get Category Products takes on the US storefront. Captured 2026-11-26: 17 departments and 1055 categories. US only. Costs 2 credits (credits_used says what was charged). Failed calls and refused inputs are not charged; a not-found is charged.

## Get Category Products

The items of one Newegg category, with keywords, filters and sorts as Search Products: total, items (item number, title, brand, model, URL, list_price, price, instant_rebate, lowest_price_30_days, shipping, promo, badges, rating, review_count, seller (name, url_key, marketplace), shipped_by_newegg, in_stock, open_box, refurbished, sponsored, best_selling_rank, category, image and review_params), facets (the category's spec filters) and breadcrumbs. Category IDs differ per storefront (GPUs: 100007709 on US, 100007708 on Canada): take them from Get Categories (US) or a search answer's categories and breadcrumbs. list_price is the struck-through price, price the price shown after instant_rebate; a promo code's discount is given apart (promo.code_discount) and never taken off price; lowest_price_30_days is Newegg's own figure as given. Captured 2026-11-26: GPUs in stock on newegg.com listed 5016 items. Costs 2 credits (credits_used says what was charged). Failed calls and refused inputs are not charged; a not-found is charged.

## Get Deals

Newegg's deal event stores: Shell Shocker (daily deals) or the Black Friday store, optionally one category: total, ends_at (the Shell Shocker countdown end; one for the whole event), items and categories. A single deal's end shows on Get Product. list_price is the struck-through price, price the price shown after instant_rebate; a promo code's discount is given apart (promo.code_discount) and never taken off price; lowest_price_30_days is Newegg's own figure as given. Captured 2026-11-26: Shell Shocker listed 38 deals. US and Canada. Costs 2 credits (credits_used says what was charged). Failed calls and refused inputs are not charged; a not-found is charged.

## Get Offers

Every seller's offer on one Newegg item (Newegg's own included), by condition: total, pages, tabs (each condition's offer count and lowest price) and offers (item number, price after its instant rebate, list price, shipping, condition, in stock, seller store name with its ratings and top-rated flag, shipped by Newegg, ship-from country, delivery days). Seller names are marketplace store names. Captured 2026-11-26: item 19-113-877 had 28 offers on newegg.com (26 new from 418.99 USD, 2 used from 449.99). US and Canada. Costs 2 credits (credits_used says what was charged). Failed calls and refused inputs are not charged; a not-found is charged.

## Get Product

One Newegg item by item number: title, brand, model, MPN, UPC, currency, list, original and current price, instant rebate, Newegg's 30-day lowest price, Black Friday save percent, promo and promo code, badges with dates, stock and quantity limit, shipping, seller, rating, review_params (for Get Reviews), breadcrumbs, bullets, specs, warranty, images, variants, review summary, the reviews the page shows (up to 8, no reviewer names) and questions. When Newegg's own unit is unavailable the page serves a marketplace offer instead: buy_box_changed is true, requested_item is the item number asked for and served_item the offer's. Prices are as the page shows them on this request; there is no separate live price check. list_price is the struck-through price, price the price shown after instant_rebate; a promo code's discount is given apart (promo.code_discount) and never taken off price; lowest_price_30_days is Newegg's own figure as given. Captured 2026-11-26: AMD Ryzen 7 9800X3D (19-113-877) at 439.99 USD on newegg.com and 549.99 CAD on newegg.ca. An unknown item number is a charged not-found. Costs 2 credits (credits_used says what was charged). Failed calls and refused inputs are not charged; a not-found is charged.

## Get Reviews

Customer reviews of one Newegg item, 25 per page, with the Group ID and Subcategory ID from Get Product's review_params: total, pages, star counts and reviews (rating, title, text, pros, cons, date, verified owner, helpful and total votes, the variant reviewed, language, manufacturer reply). No reviewer names. One review pool across Newegg's storefronts. Captured 2026-11-26: item 19-113-877 had 316 reviews over 13 pages. Costs 2 credits (credits_used says what was charged). Failed calls and refused inputs are not charged; a not-found is charged.

## Get Search Suggestions

Newegg's search box suggestions for what has been typed, with suggested products (item number, title, URL, promo text, rating, review count, image). US and Canada. Costs 2 credits (credits_used says what was charged). Failed calls and refused inputs are not charged; a not-found is charged.

## Get Seller

A Newegg marketplace seller's public store details: name, seller ID (what Get Seller Products takes), rating, review count, positive percent, about and return policy. Captured 2026-11-26: store TECH-EDGE rated 4.7 from 83 reviews, 93.98% positive. US and Canada. Costs 2 credits (credits_used says what was charged). Failed calls and refused inputs are not charged; a not-found is charged.

## Get Seller Products

The items one Newegg marketplace seller lists (seller ID from Get Seller), with keywords, filters and sorts as Search Products: total, items (item number, title, brand, model, URL, list_price, price, instant_rebate, lowest_price_30_days, shipping, promo, badges, rating, review_count, seller (name, url_key, marketplace), shipped_by_newegg, in_stock, open_box, refurbished, sponsored, best_selling_rank, category, image and review_params) and facets. list_price is the struck-through price, price the price shown after instant_rebate; a promo code's discount is given apart (promo.code_discount) and never taken off price; lowest_price_30_days is Newegg's own figure as given. Captured 2026-11-26: seller 1066805289 listed 2216 items. US and Canada. Costs 2 credits (credits_used says what was charged). Failed calls and refused inputs are not charged; a not-found is charged.

## Search Products

Keyword search on Newegg (newegg.com, the US computer and electronics store), newegg.ca or a Newegg Global storefront (local currency, part of the catalog), with named or facet filters and 6 sorts: total, items (item number, title, brand, model, URL, list_price, price, instant_rebate, lowest_price_30_days, shipping, promo, badges, rating, review_count, seller (name, url_key, marketplace), shipped_by_newegg, in_stock, open_box, refurbished, sponsored, best_selling_rank, category, image and review_params), facets (filters: send an option ID back in Filters), categories (this storefront's category IDs) and breadcrumbs. Marketplace items carry the seller's store name and url_key; sponsored items are flagged. list_price is the struck-through price, price the price shown after instant_rebate; a promo code's discount is given apart (promo.code_discount) and never taken off price; lowest_price_30_days is Newegg's own figure as given. Captured 2026-11-26: "rtx 5070" gave 4556 results on newegg.com, 279 on newegg.ca and 43 on the UK storefront (in GBP). Costs 2 credits (credits_used says what was charged). Failed calls and refused inputs are not charged; a not-found is charged.
