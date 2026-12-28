# Zara

## Find Stores

Zara stores near a point of the country, nearest first: store_id, address_lines, city, postal_code, lat, lng, distance_km, phones, opening_hours (7 dated days), sections, services, pickup and status. Pass store_id values to Get Store Stock. Every country except Angola and Iraq. Failed calls are not charged; a not-found is charged. China costs 1 credit per call. Costs 2 credits.

## Get Categories

The category tree of a country in the request language: each category's ID, name, section, parent_id, level, leaf, redirect_id and key. Category IDs are shared across Zara's northern-hemisphere countries; Australia, South Africa and Brazil run their own. Failed calls are not charged; a not-found is charged. China costs 1 credit per call. Costs 2 credits.

## Get Category Products

Every product of one category (a leaf ID from Get Categories), paged and sorted over the whole list: items with product_id, reference, display_reference, title, URL, seo_slug, section, price, old_price, discount_percent, currency, availability, colors, tags and image, plus total, page and has_more, total_pages and on_sale_count. Prices are numbers in the country's own currency, never converted: price, old_price (set only on a markdown) and discount_percent. No price history: schedule a workflow to track changes. References are global on Zara's international site; a colour's product ID is usually the same across countries but can differ, and China runs its own IDs, so match across countries with the reference. Failed calls are not charged; a not-found is charged. China costs 1 credit per call. Costs 2 credits.

## Get Deals

The country's SPECIAL PRICES category for a section (default woman), found live in its category tree: items with product_id, reference, display_reference, title, URL, seo_slug, section, price, old_price, discount_percent, currency, availability, colors, tags and image, plus total, page and has_more, with old_price and discount_percent. Zara runs seasonal sales and lists special prices between them; where a country has no special-prices category for the section the response has no items and a note, not an error. Prices are numbers in the country's own currency, never converted: price, old_price (set only on a markdown) and discount_percent. No price history: schedule a workflow to track changes. Failed calls are not charged; a not-found is charged. China costs 1 credit per call. Costs 4 credits (2 when the country has no special-prices category).

## Get Materials

Composition, care and origin as the product page states them: composition, sustainable_materials, certifications, care, origin (the country of production as Zara states it) and, in France, traceability steps. Zara names no factories. Failed calls are not charged; a not-found is charged. China costs 1 credit per call. Costs 2 credits.

## Get New Arrivals

The country's NEW ARRIVALS > THE NEW category for a section (default woman): items with product_id, reference, display_reference, title, URL, seo_slug, section, price, old_price, discount_percent, currency, availability, colors, tags and image, plus total, page and has_more. Every country except Algeria. Prices are numbers in the country's own currency, never converted: price, old_price (set only on a markdown) and discount_percent. No price history: schedule a workflow to track changes. Failed calls are not charged; a not-found is charged. China costs 1 credit per call. Costs 4 credits.

## Get Prices by Country

One reference across up to 10 countries in one call: per country the currency, available, title, price, old_price, discount_percent, product_id and URL, plus not_sold (countries that do not sell it). Each price is in that country's own currency, never converted. References are global on Zara's international site; a colour's product ID is usually the same across countries but can differ, and China runs its own IDs, so match across countries with the reference. Costs 2 credits per country that answered (1 for China); failed countries are not charged.

## Get Product

One product by link, product ID + slug, or reference: description, the prices, composition and every colour with its sizes and online availability per size (in_stock, out_of_stock, low_on_stock, coming_soon), promotions and images. No reviews (Zara shows none). Prices are numbers in the country's own currency, never converted: price, old_price (set only on a markdown) and discount_percent. No price history: schedule a workflow to track changes. References are global on Zara's international site; a colour's product ID is usually the same across countries but can differ, and China runs its own IDs, so match across countries with the reference. Failed calls are not charged; a not-found is charged. China costs 1 credit per call. Costs 2 credits; 4 by reference or when the slug is another country's or language's; 6 for both.

## Get Search Suggestions

Search suggestions for what a shopper has typed, in the country's language: suggestions (text) and language_used (English where Zara has no suggestions in the request language). Failed calls are not charged; a not-found is charged. China costs 1 credit per call. Costs 2 credits, 4 when the English fallback is used.

## Get Stock

Online availability per size of one colour: skus (sku, availability), sizes_total and sizes_in_stock. Online stock, not store stock (use Get Store Stock). Failed calls are not charged; a not-found is charged. China costs 1 credit per call. Costs 2 credits.

## Get Store Stock

Units of one colour in physical stores, per size (units, sales floor and stockroom), by up to 8 store IDs or the 8 stores nearest a point. Every country except Angola and Iraq. Failed calls are not charged; a not-found is charged. China costs 1 credit per call. Costs 2 credits by store IDs, 4 by a point.

## Search Products

Search one country's catalogue by keyword, or look up a reference (all its colours): items with product_id, reference, display_reference, title, URL, seo_slug, section, price, old_price, discount_percent, currency, availability, colors, tags and image, plus total, page and has_more, facets and price_range; sorted by relevance or price and filtered by section, colour, size and price. Prices are numbers in the country's own currency, never converted: price, old_price (set only on a markdown) and discount_percent. No price history: schedule a workflow to track changes. References are global on Zara's international site; a colour's product ID is usually the same across countries but can differ, and China runs its own IDs, so match across countries with the reference. Failed calls are not charged; a not-found is charged. China costs 1 credit per call. Costs 2 credits.
