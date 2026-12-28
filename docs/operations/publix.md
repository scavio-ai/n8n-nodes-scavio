# Publix

## Find Stores

Publix stores near a ZIP, in a city (with state), or one store by number: store_id (for every other operation), name, short_name, type, address, phone, hours for the next 7 days, time_zone, departments, services, pharmacy (phone, hours), liquor_store, latitude, longitude, distance_miles, weekly_ad_break_day (the day the store's weekly ad starts), opening_date, closing_date and image. Publix operates in FL, GA, AL, SC, NC, TN, VA and KY. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Categories

The Publix category tree: departments with their categories and sub-categories, each with ID (for Get Category Products), name, URL, parent_id, level and children; plus count. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Category Products

One Publix category's products at one store, by category URL or ID, with the search sorts and filters. Returns category (ID, name, path), store and total, page, page_size (48), total_pages, count, sort, applied_filters, facets and items with item_code, base_product_id, title, brand, size, description, image, URL, category_path, aisle, on_sale, price, price_unit, bundle, starting_price, regular_price, price_text, regular_price_text, promo (type single, bogo or multi; message, conditions, savings, valid_from, valid_through), has_coupon and is_order_ahead. Aisles, promotions and prices are those of the store you pick (returned in store); they differ by store. Publix shows prices online only for items on sale and for order-ahead (deli and bakery) items, so price is a number only when the site shows one and null otherwise; it is never estimated (no regular shelf prices). price_text is the price as shown, bundle {quantity, price} for multi-buys (2 for $5.00), starting_price for "Starts at" items, regular_price the crossed-out price. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Coupons

The store's Publix digital coupons (about 100-130): ID, title, description, brand, savings_text, value, min_quantity, limit_per_transaction, categories, valid_from, valid_to, terms and image; plus store and count. Listing only: coupons are never clipped and no account is used. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Extra Savings

The store's Publix Extra Savings (temporary price reductions): ID, base_product_id, title, size, brand, categories, savings_text, savings, additional_savings, final_price (as the site lists it), min_quantity, image and URL; plus store, count and period (start_date, end_date). Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Order Ahead Menu

The store's Publix deli and bakery order-ahead menu with this store's prices: Pub Subs or the whole catalog of subs, platters, cakes, wings and meals (60 per page). Each item: item_code, base_product_id, title, brand, size, description, image, URL, category_path, aisle, on_sale, price, price_unit, bundle, starting_price, regular_price, price_text, regular_price_text, promo (type single, bogo or multi; message, conditions, savings, valid_from, valid_through), has_coupon and is_order_ahead, short_description, lead_time, serves, calories and pay_online. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Product

One Publix product by item code at one store: the product card (item_code, base_product_id, title, brand, size, description, image, URL, category_path, aisle, on_sale, price, price_unit, bundle, starting_price, regular_price, price_text, regular_price_text, promo (type single, bogo or multi; message, conditions, savings, valid_from, valid_through), has_coupon and is_order_ahead) and its nutrition facts (every nutrient with amount, unit and percent daily value; null when Publix has none). Publix does not publish ingredients, allergens, UPC or reviews online. Aisles, promotions and prices are those of the store you pick (returned in store); they differ by store. Publix shows prices online only for items on sale and for order-ahead (deli and bakery) items, so price is a number only when the site shows one and null otherwise; it is never estimated (no regular shelf prices). price_text is the price as shown, bundle {quantity, price} for multi-buys (2 for $5.00), starting_price for "Starts at" items, regular_price the crossed-out price. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Search Suggestions

The suggestions the Publix search box shows for a partial query: up to 10 popular searches and, with a store ID, up to 4 products (item_code, title, description, image, URL). Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Weekly Ad

The store's current Publix weekly ad (English), about 700 items: BOGO deals (about 230 a week), sale prices, multi-buys and percent-off deals, with ad (start_date, end_date), departments and items with savings_text, deal_type (bogo, b2g1, multi, price, percent_off or other), price (only for a plain price), price_unit, bundle, save_up_to, department, promotion, valid_from and valid_to. Ads run Thursday to Wednesday in Florida and Wednesday to Tuesday in Georgia and North Carolina. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Search Products

Search Publix products at one store by keyword. Returns query, corrected_query, store and total, page, page_size (48), total_pages, count, sort, applied_filters, facets and items with item_code, base_product_id, title, brand, size, description, image, URL, category_path, aisle, on_sale, price, price_unit, bundle, starting_price, regular_price, price_text, regular_price_text, promo (type single, bogo or multi; message, conditions, savings, valid_from, valid_through), has_coupon and is_order_ahead. Keywords the site sends to an order-ahead page set redirected_to. Aisles, promotions and prices are those of the store you pick (returned in store); they differ by store. Publix shows prices online only for items on sale and for order-ahead (deli and bakery) items, so price is a number only when the site shows one and null otherwise; it is never estimated (no regular shelf prices). price_text is the price as shown, bundle {quantity, price} for multi-buys (2 for $5.00), starting_price for "Starts at" items, regular_price the crossed-out price. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Search Savings

Find a keyword across the store's Publix weekly ad, Extra Savings and digital coupons in one call: query, store, count and items, each with saving_type (weekly_ad, extra_savings or coupon) and that feed's fields. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.
