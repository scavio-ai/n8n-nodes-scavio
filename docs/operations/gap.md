# Gap Inc.

## Get Categories

One banner's navigation tree as its site menu lists it: division_count, category_count, categories (name, type: division, section or category; cid, style, URL, children). cid and style are what Get Category Products takes. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Category Products

The items of one category by cid (and style) from Get Categories, or a category link, sorted and filtered by facets, with each color's online unit count as given: total_colors, pages, has_more, count, items (style_id, pid (color ID, what Get Product and Get Prices take), name, URL, regular_price, effective_price, price_type, percent_off, rating, review_count, product_type, flags, colors with pid, name, prices, online_units, online_status, backorder_units, badges and image), groups and facets. Page Size counts colors. regular_price is the list price, effective_price the price shown (price_type regular, promotion or markdown; percent_off). A checkout code discount is never applied to a price: it shows as text in flags. An unknown cid is a charged not-found. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Deals

A banner's current promotions as its promo drawer words them (promo_id, text, message, applied e.g. "Applied at checkout", links) and its menu's sale, deal and clearance links (name, path, cid, style, URL: cid and style work in Get Category Products). Scavio never computes a price after a checkout code, and the site gives no end dates. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Prices

Current prices for up to 100 colors in one call, banners may mix: requested, found, items (brand, pid, found, style_id, name, color, category, URL, currency, regular_price, effective_price, max_regular_price, max_effective_price, percent_off, price_types, online_status, rating, review_count, flags, badges, image). For price monitoring, poll and store the answers: there is no price history. regular_price is the list price, effective_price the price shown (price_type regular, promotion or markdown; percent_off). A checkout code discount is never applied to a price: it shows as text in flags. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Product

One product by color ID or product link: style_id, brand, name, URL, currency, category, product_type, rating, review_count, review_summary (the site's own summary of its reviews with likes and dislikes; no review texts or reviewer names), highlights, details, flags, max_order_quantity, fully_out_of_stock, pickup_available and variants (Regular, Tall, Petite: sizes, colors with pid, prices, stock_status and skus: sku_id, size, regular_price, effective_price, price_type, discount_percentage, discount_saving, on_clearance, stock_status (in_stock, low_stock, out_of_stock, on_order), backorder and ship dates, UPC). A sku_id is what Get Store Stock takes. regular_price is the list price, effective_price the price shown (price_type regular, promotion or markdown; percent_off). A checkout code discount is never applied to a price: it shows as text in flags. A dead or other-market ID is a charged not-found. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Search Suggestions

A banner's search box suggestions for what has been typed: suggestions (query, display_query, department filters) and products (pid, name, URL, regular_price, effective_price, price_type, sale_price_range, colors, image). Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Store

One store's public details by store ID: name, status, opened, address, phone, latitude, longitude, time_zone, languages, pickup and services (in_store_pickup, ship_from_store, order_in_store). Hours are on Get Stores. An unknown ID is a charged not-found. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Store Stock

Pickup stock at up to 10 stores for up to 20 SKUs (or every SKU of one style), as the site's buckets: skus (sku_id; pid, variant and status for a style; stores with store_id and status: in_stock, low_stock or out_of_stock). No unit counts and no per-store price exist (an in-store price may differ from the online price). Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Stores

Stores of one banner near a US ZIP / Canadian postal code or a point, nearest first: store_id, name, address, phone, latitude, longitude, distance_mi, time_zone, hours, holiday_hours (dated) and pickup. An invalid ZIP or postal code is refused. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Trending Searches

The trending searches a banner's search box shows, in its order. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Search Products

Keyword search on one banner (Gap, Old Navy, Banana Republic, Athleta, Gap Factory, Banana Republic Factory), filtered by department, sale type, color, price, rating, pickup store and any facet, sorted featured, by price, top rated or best sellers, up to 200 per page: total, pages, has_more, count, items (style_id, pid (color ID, what Get Product and Get Prices take), name, URL, regular_price, effective_price, price_type, percent_off, price ranges, rating, review_count, product_type, free_shipping, color_count, image, badges, flags, colors) and facets. regular_price is the list price, effective_price the price shown (price_type regular, promotion or markdown; percent_off). A checkout code discount is never applied to a price: it shows as text in flags. A query the site cannot match answers its closest products. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Field notes

- **Additional Options > Page**: Page, from 1. A page past the last is a charged not-found.
