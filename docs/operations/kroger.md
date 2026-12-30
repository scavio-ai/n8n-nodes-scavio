# Kroger

## Find Stores

Kroger, QFC, Fred Meyer, Jay C Food Stores, Smith's, Ralphs or King Soopers stores near a ZIP or a city / address (nearest first), or one store by ID: location_id (the store ID for Get Store Prices, Get Coupons and Get Search Suggestions), banner, type (store or fuel_center), name, store_number, address, coordinates, phone, timezone, hours, open_24_hours, departments, has_pharmacy, has_fuel_center, pickup, delivery and distance_miles. Fuel center locations only, no fuel prices. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit (Smith's and King Soopers: 2).

## Get Category Products

A Kroger, QFC, Fred Meyer, Jay C Food Stores, Smith's, Ralphs or King Soopers category listing by /pl/ URL or taxonomy ID. Returns category (ID, name, URL) and banner, store, total, count and products with UPC, name, brand, URL, image, price, list_price, promo_price with promo_ends_at, price_display, unit_price_display, n-for deals, size, in_stock (null when the store has no stock record), stock_level, SNAP eligibility, dietary info, category and rating (average, count, star distribution; no review text). Only the first page (up to 24 products) is available, with no sort. Prices, promotions, stock and aisle are those of the store returned in store (a store the site chooses, which can change between calls); for one specific store use Get Store Prices with a store ID from Find Stores. Prices are integer cents (price 399 = $3.99). Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit (Smith's and King Soopers: 2).

## Get Coupons

The digital coupons at one Kroger, QFC, Fred Meyer, Jay C Food Stores or Ralphs store (store ID, or the banner's store nearest a ZIP), 24 per page: ID, brand, title, description, details, savings (type, amount in cents, percent), type, min_quantity, categories, tags, valid_for, max_redemptions, starts_at, clip_by, expires_at and image; plus total_at_store, has_more and the categories to filter on. Smith's and King Soopers coupons are not available. Listing only: coupons are not clipped and no account is used. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit.

## Get Product

One Kroger, QFC, Fred Meyer, Jay C Food Stores, Smith's, Ralphs or King Soopers product by URL or UPC: the search fields plus description, nutrition facts, ingredients, allergens, images, country of origin, dimensions, weight, dietary flags, the aisle at the store (store_location) and breadcrumbs. Prices, promotions, stock and aisle are those of the store returned in store (a store the site chooses, which can change between calls); for one specific store use Get Store Prices with a store ID from Find Stores. Prices are integer cents (price 399 = $3.99). Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 2 credits.

## Get Search Suggestions

Kroger, QFC, Fred Meyer, Jay C Food Stores, Smith's, Ralphs or King Soopers search box suggestions for a partial query: suggestions (text, type) and the store they were asked for. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit (Smith's and King Soopers: 4).

## Get Store Prices

Price, promotion, stock and aisle for up to 25 UPCs at one Kroger, QFC, Fred Meyer, Jay C Food Stores, Smith's, Ralphs or King Soopers store you choose (store ID from Find Stores). Per UPC: price, promo_price, promo_ends_at, on_sale, price_display, unit_price_display, in_stock, stock_level, quantity (the site's available estimate, not a shelf count), aisle (description, number, side, bay, shelf), fulfillment and priced_at; unknown UPCs in not_found. Prices are integer cents (price 399 = $3.99). An unknown store ID is a charged not-found. Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 3 credits (Smith's and King Soopers: 4).

## Get Weekly Digital Deals

This week's weekly digital deals of Kroger, QFC, Fred Meyer, Jay C Food Stores, Smith's, Ralphs or King Soopers: deals_week (ID, ends_at) and banner, store, total, count and products with UPC, name, brand, URL, image, price, list_price, promo_price with promo_ends_at, price_display, unit_price_display, n-for deals, size, in_stock (null when the store has no stock record), stock_level, SNAP eligibility, dietary info, category and rating (average, count, star distribution; no review text). Only the first page (up to 24 products) is available, with no sort. Store promotions carry promo_price; digital-coupon deals show the shelf price (the coupon is in Get Coupons, tag Weekly Digital Deals). The printed weekly ad circular is not available. Prices, promotions, stock and aisle are those of the store returned in store (a store the site chooses, which can change between calls); for one specific store use Get Store Prices with a store ID from Find Stores. Prices are integer cents (price 399 = $3.99). Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 1 credit (Smith's and King Soopers: 4).

## Search Products

Search Kroger, QFC, Fred Meyer, Jay C Food Stores, Smith's, Ralphs or King Soopers products by keyword. Returns banner, store, total, count and products with UPC, name, brand, URL, image, price, list_price, promo_price with promo_ends_at, price_display, unit_price_display, n-for deals, size, in_stock (null when the store has no stock record), stock_level, SNAP eligibility, dietary info, category and rating (average, count, star distribution; no review text). Only the first page (up to 24 products) is available, with no sort. Prices, promotions, stock and aisle are those of the store returned in store (a store the site chooses, which can change between calls); for one specific store use Get Store Prices with a store ID from Find Stores. Prices are integer cents (price 399 = $3.99). Failed calls are not charged (they are retried automatically); a not-found is charged. Costs 2 credits.

## Field notes

- **Additional Options > Page**: Only page 1 (up to 24 products) is available; a page above 1 is refused before any charge.
