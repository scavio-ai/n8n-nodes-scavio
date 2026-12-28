# Mercari

## Get Brand Listings

Listings of one brand (a brand_id from Get Brands), paged and sorted, optionally within a category or with keywords: brand and items with item_id, title, URL, price, original_price, discount_percent, currency, status (on_sale, trading = sold and in transit, sold), condition, brand, category_id, size, thumbnail, seller_id, free_shipping (US: set only when you filter by Shipping; Japan: null on Mercari Shops rows) and created_at (Japan adds is_shop, shop_id, is_auction), plus total, page, page_size, max_page and has_more. Lists carry no likes and no sold time: Get Item has both. Depth: US 50 per page up to page 20 (later pages can repeat earlier items: dedupe by item_id), Japan 120 per page up to page 91. total stops at 10,000 on US and 15,000 on Japan (that many or more). Prices are numbers: US dollars on us, whole yen on jp; original_price is the seller's earlier price when above price, with discount_percent against it (never set on Japan results). Japan data is in Japanese as sellers wrote it (not translated), and Japan calls are slower (typically 10-20 seconds, up to about a minute). Item, category, brand and seller IDs are per market: an ID from the US is not valid on Japan. US and Japan. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Brands

Mercari's brand list (US about 28,800, Japan about 52,600), filtered by name and paged by 1,000: brand_id and name (Japan adds the katakana reading), total and has_more. Item, category, brand and seller IDs are per market: an ID from the US is not valid on Japan. US and Japan. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Categories

Mercari's category tree: category_id, name, parent_id, level and has_children. US answers one level at a time (the 17 top-level categories, or one parent's children); Japan the whole tree (8,700+ categories, Japanese names) or one parent's children. Item, category, brand and seller IDs are per market: an ID from the US is not valid on Japan. US and Japan. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Category Listings

Listings in one category (a category_id from Get Categories), paged and sorted, optionally with keywords: category and items with item_id, title, URL, price, original_price, discount_percent, currency, status (on_sale, trading = sold and in transit, sold), condition, brand, category_id, size, thumbnail, seller_id, free_shipping (US: set only when you filter by Shipping; Japan: null on Mercari Shops rows) and created_at (Japan adds is_shop, shop_id, is_auction), plus total, page, page_size, max_page and has_more. Lists carry no likes and no sold time: Get Item has both. Depth: US 50 per page up to page 20 (later pages can repeat earlier items: dedupe by item_id), Japan 120 per page up to page 91. total stops at 10,000 on US and 15,000 on Japan (that many or more). Prices are numbers: US dollars on us, whole yen on jp; original_price is the seller's earlier price when above price, with discount_percent against it (never set on Japan results). Japan data is in Japanese as sellers wrote it (not translated), and Japan calls are slower (typically 10-20 seconds, up to about a minute). Item, category, brand and seller IDs are per market: an ID from the US is not valid on Japan. US and Japan. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Deals (US)

Listings on Mercari's deals filter, US only: listings whose price the seller dropped, each with original_price and discount_percent, optionally narrowed by keywords, category, brand and filters, 50 per page up to page 20: items with item_id, title, URL, price, original_price, discount_percent, currency, status (on_sale, trading = sold and in transit, sold), condition, brand, category_id, size, thumbnail, seller_id, free_shipping (US: set only when you filter by Shipping; Japan: null on Mercari Shops rows) and created_at (Japan adds is_shop, shop_id, is_auction), plus total, page, page_size, max_page and has_more. Lists carry no likes and no sold time: Get Item has both. Prices are numbers: US dollars on us, whole yen on jp; original_price is the seller's earlier price when above price, with discount_percent against it (never set on Japan results). Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Item

One listing by item ID or link: description, price, original_price, discount_percent (US also price_with_buyer_fee: price plus buyer fees, plus shipping when the buyer pays it), status, sold_at (when it sold, if Mercari shows it), condition, category path, size, color, shipping (payer, method, fee: the shipping label cost paid by payer, days to ship, ships from), likes, photos and the seller summary (US sold_count, Japan good / normal / bad ratings). A sold listing keeps its full data. Japan adds the full public comment list (text, date, is_seller; no commenter names) and Mercari Shops products. Prices are numbers: US dollars on us, whole yen on jp; original_price is the seller's earlier price when above price, with discount_percent against it (never set on Japan results). Japan data is in Japanese as sellers wrote it (not translated), and Japan calls are slower (typically 10-20 seconds, up to about a minute). Item, category, brand and seller IDs are per market: an ID from the US is not valid on Japan. US and Japan. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Seller (Japan)

A Mercari Japan seller's public profile by seller ID or link: rating, good / normal / bad ratings, review_count, listings_count, followers, badges, joined and bio, plus the first 30 listings. Japan only: US seller profiles and reviews are not available. Japan data is in Japanese as sellers wrote it (not translated), and Japan calls are slower (typically 10-20 seconds, up to about a minute). Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Seller Reviews (Japan)

The most recent 100 reviews of a Mercari Japan user by seller ID or link: summary (rating, good / normal / bad counts, review_count) and reviews (rating, text, date, role seller or buyer). No reviewer names. Japan only. Japan data is in Japanese as sellers wrote it (not translated), and Japan calls are slower (typically 10-20 seconds, up to about a minute). Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Shop (Japan)

A Mercari Shops shop (a business seller on Mercari Japan) by shop ID or link: name, description, rating, review_count, followers, is_open, badges and created_at. No product list: use Search Listings with Mercari Shops Only, or Get Item. Japan only. Japan data is in Japanese as sellers wrote it (not translated), and Japan calls are slower (typically 10-20 seconds, up to about a minute). Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Trending (US)

Mercari's trending keywords (keyword, search_rank, rank_change, search_volume_change_percent, trend) and brands (brand_id, name, demand, demand_change, sold_rate_7d, recent_listings) as Mercari shows them. US only. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Search Listings

Search listings by keyword: items with item_id, title, URL, price, original_price, discount_percent, currency, status (on_sale, trading = sold and in transit, sold), condition, brand, category_id, size, thumbnail, seller_id, free_shipping (US: set only when you filter by Shipping; Japan: null on Mercari Shops rows) and created_at (Japan adds is_shop, shop_id, is_auction), plus total, page, page_size, max_page and has_more. Lists carry no likes and no sold time: Get Item has both. Status Sold returns sold listings (sold and in transit) with their prices, so asking prices and sold prices for the same query come from one operation. On US, Mercari orders sold results most recently sold first whatever Relevance asks (price sorts apply) and matches the keyword more loosely than on-sale results: check titles before comparing prices. Depth: US 50 per page up to page 20 (later pages can repeat earlier items: dedupe by item_id), Japan 120 per page up to page 91. total stops at 10,000 on US and 15,000 on Japan (that many or more). Prices are numbers: US dollars on us, whole yen on jp; original_price is the seller's earlier price when above price, with discount_percent against it (never set on Japan results). Japan data is in Japanese as sellers wrote it (not translated), and Japan calls are slower (typically 10-20 seconds, up to about a minute). Item, category, brand and seller IDs are per market: an ID from the US is not valid on Japan. US and Japan. Failed calls are not charged; a not-found is charged. Costs 1 credit.
