# Meijer

## Find Stores

The stores of Meijer (meijer.com, the Midwest grocery and general-merchandise chain: Michigan, Ohio, Indiana, Illinois, Kentucky, Wisconsin; US only, USD) within 50 miles of a US ZIP code (up to 50), in the store finder's order: store_id (for every other operation), name, address, latitude, longitude, time_zone, store_type, format, pickup, delivery and URL. Meijer Express gas stations are not listed. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Categories

The departments and collections of Meijer (meijer.com, the Midwest grocery and general-merchandise chain: Michigan, Ohio, Indiana, Illinois, Kentucky, Wisconsin; US only, USD) as the site navigation lists them, each with name, type (department, collection), path (for Get Category Products, or for Get Deals), group_id, collection_id, parent and URL; or one department's subcategories with item counts. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Category Products

One department of Meijer (meijer.com, the Midwest grocery and general-merchandise chain: Michigan, Ohio, Indiana, Illinois, Kentucky, Wisconsin; US only, USD) by path: the first 52 items priced at the store you pick (total counts them all; narrow with a subcategory path), with group, subcategories, subcategory_links and total, page, max_page, count, has_more, items (meijer_id, upc, ean13, name, URL, image, price, regular_price, clearance_price, pricing_unit, price_per_sold_by_unit, price_text, multi_buy, on_sale, on_clearance, savings_text, stock_status, promotions, mperks, wic_eligible, pickup and delivery flags and sponsored) and facets with counts (brand, price, promotions, ways to save, EBT-SNAP and WIC, fulfillment, sold by). Prices, stock and aisles are those of the store you pick and differ by store (Meijer Whole Milk, Gallon was $2.88 at Franklin IN and $2.99 at Jeffersonville IN on 2026-11-28); store_used names the store the page used. Without a store ID Meijer picks a store by location. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Coupons

The mPerks coupons of one store of Meijer (meijer.com, the Midwest grocery and general-merchandise chain: Michigan, Ohio, Indiana, Illinois, Kentucky, Wisconsin; US only, USD) as the coupons page lists them to a visitor without an account (listed, never clipped): the first 48 with the total and each department's count, or every coupon of the store (slower, up to about 2 minutes). Each coupon: offer_id, title, description, discount, discount_type, minimum_quantity, starts, ends, manufacturer_coupon, departments, terms, new_this_week, expiring_soon. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Deals

One deals collection of Meijer (meijer.com, the Midwest grocery and general-merchandise chain: Michigan, Ohio, Indiana, Illinois, Kentucky, Wisconsin; US only, USD) (default grocery/grocery-sale, the grocery sale; Get Categories lists the collections): the first 52 items priced at the store you pick (total counts them all), with collection_name, departments and total, page, max_page, count, has_more, items (meijer_id, upc, ean13, name, URL, image, price, regular_price, clearance_price, pricing_unit, price_per_sold_by_unit, price_text, multi_buy, on_sale, on_clearance, savings_text, stock_status, promotions, mperks, wic_eligible, pickup and delivery flags and sponsored) and facets with counts (brand, price, promotions, ways to save, EBT-SNAP and WIC, fulfillment, sold by). Meijer has no clearance collection: clearance shows per item as clearance_price. Prices, stock and aisles are those of the store you pick and differ by store (Meijer Whole Milk, Gallon was $2.88 at Franklin IN and $2.99 at Jeffersonville IN on 2026-11-28); store_used names the store the page used. Without a store ID Meijer picks a store by location. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Product

One item of Meijer (meijer.com, the Midwest grocery and general-merchandise chain: Michigan, Ohio, Indiana, Illinois, Kentucky, Wisconsin; US only, USD) by Meijer ID or UPC / EAN, priced at the store you pick: price, regular and clearance price, multi-buy, stock_status, aisle and aisle_locations at that store, promotions, mPerks, SNAP and WIC flags, ingredients, breadcrumbs and variations (each size with its own store price and stock). Nutrition and allergens are not on the page (null). Prices, stock and aisles are those of the store you pick and differ by store (Meijer Whole Milk, Gallon was $2.88 at Franklin IN and $2.99 at Jeffersonville IN on 2026-11-28); store_used names the store the page used. Without a store ID Meijer picks a store by location. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Reviews

The first page of written reviews (8) of one item of Meijer (meijer.com, the Midwest grocery and general-merchandise chain: Michigan, Ohio, Indiana, Illinois, Kentucky, Wisconsin; US only, USD) as its product page shows it, with the rating summary (average, ratings_count, review_count, distribution, recommended), questions and answers counts, and each review's rating, title, text, date, helpful votes, photos and store responses. Reviewer nicknames, locations and IDs are not returned. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Store

One store of Meijer (meijer.com, the Midwest grocery and general-merchandise chain: Michigan, Ohio, Indiana, Illinois, Kentucky, Wisconsin; US only, USD) by store number: name, store_type, address, phone, coordinates, features, the store, pharmacy, delivery, pickup, deli, bakery and gas station hours as the store's page shows them, services and nearby_stores. Store pages show no fuel prices. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Weekly Ad

The current weekly ad of one store of Meijer (meijer.com, the Midwest grocery and general-merchandise chain: Michigan, Ohio, Indiana, Illinois, Kentucky, Wisconsin; US only, USD), as its page shows it: region (the regional edition, e.g. GRR, CIN), ad dates, every ad running (weekly and seasonal) and each page with its blocks (item, label, price_text as written such as 2/$6 or $3.99, multi_buy, has_coupons). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Search Products

Search Meijer (meijer.com, the Midwest grocery and general-merchandise chain: Michigan, Ohio, Indiana, Illinois, Kentucky, Wisconsin; US only, USD) by keywords or a Meijer item ID, priced at the store you pick: query, departments with counts and total, page, max_page, count, has_more, items (meijer_id, upc, ean13, name, URL, image, price, regular_price, clearance_price, pricing_unit, price_per_sold_by_unit, price_text, multi_buy, on_sale, on_clearance, savings_text, stock_status, promotions, mperks, wic_eligible, pickup and delivery flags and sponsored) and facets with counts (brand, price, promotions, ways to save, EBT-SNAP and WIC, fulfillment, sold by). Page 1 lists 52 items, page 2 the next 48 (slower). Prices, stock and aisles are those of the store you pick and differ by store (Meijer Whole Milk, Gallon was $2.88 at Franklin IN and $2.99 at Jeffersonville IN on 2026-11-28); store_used names the store the page used. Without a store ID Meijer picks a store by location. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.
