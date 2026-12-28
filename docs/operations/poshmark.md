# Poshmark

## Get Brand Listings

One brand's listings in a market, optionally in one department and category: brand, brand_slug and items with listing_id, URL, title, price (amount, currency), original_price (the original price the seller entered), first_price (the price it was first listed at; it can be below price when the seller raised it), price_drop_percent, size, brand, condition, department, category, colors, status, sold_at, like, comment and share counts, seller_username, created_at, updated_at and market, plus total, has_more and facets. Available, sold or all. An unknown brand is a charged 404. 48 listings per page; total is Poshmark's approximate count; about 5,000 listings are reachable per query (page up to 105). Sold listings stop at 10 pages = 480 per query and filter combination (Poshmark's own limit): narrow with filters or split by price range to reach more. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Categories

Poshmark's category tree (the same on the US and Canada): 6 departments with their categories and subcategories (ID, name, slug). Slugs feed Search Listings, Get Sold Listings, Get Category Listings and Get Brand Listings. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Category Listings

One category's listings in a market (department required; category and subcategory from Get Categories): items with listing_id, URL, title, price (amount, currency), original_price (the original price the seller entered), first_price (the price it was first listed at; it can be below price when the seller raised it), price_drop_percent, size, brand, condition, department, category, colors, status, sold_at, like, comment and share counts, seller_username, created_at, updated_at and market, plus total, has_more and facets. Available, sold or all. A category Poshmark does not know is a charged 404. 48 listings per page; total is Poshmark's approximate count; about 5,000 listings are reachable per query (page up to 105). Sold listings stop at 10 pages = 480 per query and filter combination (Poshmark's own limit): narrow with filters or split by price range to reach more. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Closet

A closet (seller) by username: home_market, posh_ambassador, super_seller, followers, following, listings, shares, items_sold (Poshmark's rounded figure, e.g. 700+), orders_shipped, love_notes, on_vacation, last_active_at, joined_at and description. Global. No real names, avatars or cities. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Closet Listings

A closet's available or sold listings, 48 per page, read in the seller's home market (market, currency): items with listing_id, URL, title, price (amount, currency), original_price (the original price the seller entered), first_price (the price it was first listed at; it can be below price when the seller raised it), price_drop_percent, size, brand, condition, department, category, colors, status, sold_at, like, comment and share counts, seller_username, created_at, updated_at and market, plus on_vacation, total and has_more. On a sold listing, price is the price shown on the sold listing (Poshmark says a sold listing reflects the final order price; offers are private and not returned) and sold_at is the date Poshmark marked it sold. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Listing

One listing in full by listing ID or link: description, status, sold_at, price, original_price (seller-entered), first_price, price drop, shipping, bundle_discount, promotions, sizes with quantities, colors, pictures, comments (no authors), dates and the seller (username, home_market, posh_ambassador, super_seller, followers, listings, items_sold, orders_shipped, love_notes, last_active_at, joined_at). Listing IDs and closets are global: they open from either market, in the listing's own currency (no conversion). Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Love Notes

The latest Love Notes a closet received (at most 100: Poshmark shows only the latest 100, no paging): count, total (all received), complete and notes (comment, created_at, listing_id, picture_url). No author is returned. Global. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Parties

Posh Parties of one market, upcoming and recent (20): party_id, URL, name, type, status, start_time, end_time, listing_count, theme brands, departments and categories, and hosts (usernames). Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Party Listings

Listings shared to one Posh Party, 20 per page by cursor: items with listing_id, URL, title, price (amount, currency), original_price (the original price the seller entered), first_price (the price it was first listed at; it can be below price when the seller raised it), price_drop_percent, size, brand, condition, department, category, colors, status, sold_at, like, comment and share counts, seller_username, created_at, updated_at and market, plus has_more and next_cursor. Party IDs are per market: ask with the party's own market. An unknown party ID answers 0 items. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Search Suggestions

Brand and brand + category suggestions for a partial query in a market: type, text, brand, brand_id and category. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Similar Listings

16 listings Poshmark shows as similar to one listing, from the market asked (ask with the listing's own market): items with listing_id, URL, title, price (amount, currency), original_price (the original price the seller entered), first_price (the price it was first listed at; it can be below price when the seller raised it), price_drop_percent, size, brand, condition, department, category, colors, status, sold_at, like, comment and share counts, seller_username, created_at, updated_at and market. An unknown listing is a charged 404. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Sold Listings

Sold listings by keyword in one market, with sold prices and sold dates: items with listing_id, URL, title, price (amount, currency), original_price (the original price the seller entered), first_price (the price it was first listed at; it can be below price when the seller raised it), price_drop_percent, size, brand, condition, department, category, colors, status, sold_at, like, comment and share counts, seller_username, created_at, updated_at and market, plus total (approximate) and facets. On a sold listing, price is the price shown on the sold listing (Poshmark says a sold listing reflects the final order price; offers are private and not returned) and sold_at is the date Poshmark marked it sold. Sold listings stop at 10 pages = 480 per query and filter combination (Poshmark's own limit): narrow with filters or split by price range to reach more. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Top Brands

Poshmark's top 50 brands in a market (ID, name). The full brand directory is not available; brand inputs take any brand name. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Search Closets

Closets whose username matches a query, 24 per page: username, URL, home_market and joined_at. Use Get Closet for a closet's stats. Global. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Search Listings

Search listings in one market: items with listing_id, URL, title, price (amount, currency), original_price (the original price the seller entered), first_price (the price it was first listed at; it can be below price when the seller raised it), price_drop_percent, size, brand, condition, department, category, colors, status, sold_at, like, comment and share counts, seller_username, created_at, updated_at and market, plus total, has_more and facets. Available (default), sold or all. 48 listings per page; total is Poshmark's approximate count; about 5,000 listings are reachable per query (page up to 105). Sold listings stop at 10 pages = 480 per query and filter combination (Poshmark's own limit): narrow with filters or split by price range to reach more. Not available: Posh Shows, trending searches, offers, bundles, price history. Failed calls are not charged; a not-found is charged. Costs 1 credit.
