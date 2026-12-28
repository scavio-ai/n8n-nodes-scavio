# Instacart

## Compare Prices Across Stores

The same product priced at every store delivering to a ZIP on Instacart (instacart.com, the US and Canada grocery delivery and pickup marketplace), as Instacart shows it for delivery, sorted low to high: stores_checked, count and prices (retailer_slug, retailer_name, price, price_text, was_price, discount_percent, on_sale, no_markups, URL). No unit price or stock (Get Product gives them per store). A product priced nowhere at the ZIP returns an empty list and a note. These are Instacart delivery prices, not shelf prices. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Find Pickup Stores

The pickup locations of one retailer near a ZIP on Instacart (instacart.com, the US and Canada grocery delivery and pickup marketplace), nearest first: retailer_location_id, name, address, coordinates, distance, phone and hours for the next 7 days (the 5 nearest). A retailer with no pickup near the ZIP returns an empty list and a note. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Categories

The department and aisle tree of one store on Instacart (instacart.com, the US and Canada grocery delivery and pickup marketplace): categories with name, slug (for Get Category Products), type (department or collection) and aisles (name, slug). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Category Products

The products of one department, aisle or collection of a store on Instacart (instacart.com, the US and Canada grocery delivery and pickup marketplace), paged: items with product_id (the same at every store; for Get Product, Compare Prices Across Stores and Get Reviews), name, brand, size, price, price_text, was_price, discount_percent, deal (e.g. Buy 2, get 3 free), unit_price, loyalty_price, in_stock, stock_level, dietary, image and URL, plus priced_for, total, total_pages, has_more and count. A slug the store does not have is a charged not-found. Every price is Instacart's price for that store, ZIP and service type, named in priced_for with the retailer's pricing_label as Instacart shows it. Retailers set their Instacart prices, which can be above their in-store prices, so an Instacart delivery price is not the store's shelf price; Service Type In-Store returns Instacart's in-store prices where it shows them. No price history: schedule a workflow to track changes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Deals

The sale items of one store on Instacart (instacart.com, the US and Canada grocery delivery and pickup marketplace) (its Sales collection: sale prices with the regular price, multi-buy offers such as Buy 2, get 3 free), paged: items with product_id (the same at every store; for Get Product, Compare Prices Across Stores and Get Reviews), name, brand, size, price, price_text, was_price, discount_percent, deal (e.g. Buy 2, get 3 free), unit_price, loyalty_price, in_stock, stock_level, dietary, image and URL, plus priced_for, total, total_pages, has_more and count. Coupons are not included. Every price is Instacart's price for that store, ZIP and service type, named in priced_for with the retailer's pricing_label as Instacart shows it. Retailers set their Instacart prices, which can be above their in-store prices, so an Instacart delivery price is not the store's shelf price; Service Type In-Store returns Instacart's in-store prices where it shows them. No price history: schedule a workflow to track changes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Product

One product at one store on Instacart (instacart.com, the US and Canada grocery delivery and pickup marketplace): priced_for, available_at_store, name, size, brand, description, ingredients, directions, warnings (allergens as given), key_nutrients (as Instacart lists them, not a full nutrition panel), images, item (the store's price block, null when the store shows no price) and rating with its distribution. An ID Instacart does not know is a charged not-found. Every price is Instacart's price for that store, ZIP and service type, named in priced_for with the retailer's pricing_label as Instacart shows it. Retailers set their Instacart prices, which can be above their in-store prices, so an Instacart delivery price is not the store's shelf price; Service Type In-Store returns Instacart's in-store prices where it shows them. No price history: schedule a workflow to track changes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Retailers

Every store on Instacart (instacart.com, the US and Canada grocery delivery and pickup marketplace) serving a ZIP or Canadian postal code: count, no_markups_count and retailers with retailer_id, slug (the Retailer of the other operations), name, retailer_type, delivery_eta and pickup_eta (Instacart's text), no_markups (Instacart's 'No markups' label: in-store prices online), accepts_ebt, delivery_available, pickup_available and URL. Delivery fees and order minimums are not part of the answer. A ZIP with no Instacart service area returns an empty list and a note. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Reviews

Customer reviews of one product on Instacart (instacart.com, the US and Canada grocery delivery and pickup marketplace) (US only), 15 a page: rating summary (page 1) and reviews (rating, title, text, date, source as Instacart names it, incentivized). No reviewer name or identity. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Suggestions

Instacart's search suggestions for a partial query on Instacart (instacart.com, the US and Canada grocery delivery and pickup marketplace), for one store or across every store serving the ZIP: type (search_term, collection or retailer), text, search_term, category and retailer. English only. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Search Across Stores

One query across up to 10 stores delivering to a US ZIP on Instacart (instacart.com, the US and Canada grocery delivery and pickup marketplace) (US only), each store's first matching products priced for delivery: retailers_matched and groups (retailer_slug, retailer_name, no_markups, matches and items with product_id (the same at every store; for Get Product, Compare Prices Across Stores and Get Reviews), name, brand, size, price, price_text, was_price, discount_percent, deal (e.g. Buy 2, get 3 free), unit_price, loyalty_price, in_stock, stock_level, dietary, image and URL). Stores come in Instacart's order. Every price is Instacart's price for that store, ZIP and service type, named in priced_for with the retailer's pricing_label as Instacart shows it. Retailers set their Instacart prices, which can be above their in-store prices, so an Instacart delivery price is not the store's shelf price; Service Type In-Store returns Instacart's in-store prices where it shows them. No price history: schedule a workflow to track changes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 3 credits for up to 5 stores, 4 for 6 to 10.

## Search Products

Search one store on Instacart (instacart.com, the US and Canada grocery delivery and pickup marketplace) at a ZIP, for delivery, pickup or in-store prices; sort by price, filter to sale items or a brand, page through every match: items with product_id (the same at every store; for Get Product, Compare Prices Across Stores and Get Reviews), name, brand, size, price, price_text, was_price, discount_percent, deal (e.g. Buy 2, get 3 free), unit_price, loyalty_price, in_stock, stock_level, dietary, image and URL, plus priced_for, total, total_pages, has_more and count. Also brand_filters (brand_id, name). A retailer that does not serve the ZIP is a charged not-found. Every price is Instacart's price for that store, ZIP and service type, named in priced_for with the retailer's pricing_label as Instacart shows it. Retailers set their Instacart prices, which can be above their in-store prices, so an Instacart delivery price is not the store's shelf price; Service Type In-Store returns Instacart's in-store prices where it shows them. No price history: schedule a workflow to track changes. Not available: delivery and service fees or order minimums as numbers (Instacart shows them at checkout), coupons, Instacart+ member prices, account, order or cart data. Failed calls and refused inputs are not charged; a not-found is charged. Costs 3 credits (2 when the page fits in Instacart's first answer).
