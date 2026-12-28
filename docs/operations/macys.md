# Macy's

## Find Stores

Macy's stores near a US ZIP code, a point (latitude and longitude) or a city and state, nearest first (up to 15, within 100 miles by default): store_id (what Get Store Availability and Pickup Store ID take), name, address, phone, latitude and longitude, distance in miles, today's and tomorrow's hours, curbside hours and the order cut-off for same-day pickup. Costs 1 credit.

## Get Brand Products

Browse one brand's macys.com page by its page ID or URL (a product's brand_page_id), with the same filters and sorts as Search Products. 60 organic items per page, each with ID, title, brand, URL, image, price (price_max when the item sells at a range), regular and sale price, percent off, price label (Sale, Now, Only...), on-sale flag, sale end date, deal label (Black Friday Deal, Clearance, LAST ACT, Today Only...), promotions, rating, review count, colors and is_sponsored. Also returns total, page, total_pages, the sort applied, the facets (name, label and values with counts; any value works in Other Filters) and applied_filters. Ad-only sponsored tiles are dropped (sponsored_dropped counts them) unless Include Sponsored is on; organic items that also hold a paid slot stay, flagged is_sponsored. Totals can differ between sorts, as on the site. Prices in USD. Also returns the brand's page ID, name and URL. To filter by brand name instead, use Search Products with Brands. Costs 1 credit.

## Get Category Products

Browse one macys.com category by ID or URL, with the same filters and sorts as Search Products. 60 organic items per page, each with ID, title, brand, URL, image, price (price_max when the item sells at a range), regular and sale price, percent off, price label (Sale, Now, Only...), on-sale flag, sale end date, deal label (Black Friday Deal, Clearance, LAST ACT, Today Only...), promotions, rating, review count, colors and is_sponsored. Also returns total, page, total_pages, the sort applied, the facets (name, label and values with counts; any value works in Other Filters) and applied_filters. Ad-only sponsored tiles are dropped (sponsored_dropped counts them) unless Include Sponsored is on; organic items that also hold a paid slot stay, flagged is_sponsored. Totals can differ between sorts, as on the site. Prices in USD. Also returns the category's ID, name and URL. An unknown ID is an error. Costs 1 credit.

## Get Deals

Macy's sale listings: all Sales & Offers (default), Clearance, Today Only, Last Act (final-sale markdowns), Limited-Time Specials or Black Friday Deals, with the same filters and sorts as Search Products. 60 organic items per page, each with ID, title, brand, URL, image, price (price_max when the item sells at a range), regular and sale price, percent off, price label (Sale, Now, Only...), on-sale flag, sale end date, deal label (Black Friday Deal, Clearance, LAST ACT, Today Only...), promotions, rating, review count, colors and is_sponsored. Also returns total, page, total_pages, the sort applied, the facets (name, label and values with counts; any value works in Other Filters) and applied_filters. Ad-only sponsored tiles are dropped (sponsored_dropped counts them) unless Include Sponsored is on; organic items that also hold a paid slot stay, flagged is_sponsored. Totals can differ between sorts, as on the site. Prices in USD. sale_ends carries the end date when Macy's states one. Costs 1 credit.

## Get Product

One macys.com product by ID or URL, or up to 10 by Product IDs in one call: title, brand (with brand_page_id for Get Brand Products), type, description, bullets, category path, price, regular and sale price, percent off, on-sale flag, sale end, promotions, rating, review_count and text_review_count (ratings without text count in review_count only), rating_distribution, recommended count, fit slider, AI review summary, purchased message, question and answer counts, images, colors with their prices, sizes and every variant (UPC, color, size, available, availability message, low-stock flag, ship days). A collection member's ID answers with the collection product (requested_id echoes the ID asked for). In a batch, unknown IDs are listed in not_found and Macy's serves its summary view: no rating histogram, and a collection without its members' variants. An unknown ID is an error. Costs 1 credit.

## Get Reviews

Customer reviews of one macys.com product by ID or URL, newest (default), highest rated, lowest rated or with photos first, up to 100 per page, optionally only one star rating or only reviews mentioning a word: rating, title, text, date, nickname, location as the reviewer gave it, recommended, helpful yes / no votes, incentivized and syndicated flags, badges, fit and other slider ratings, photo URLs and the brand's response. Also total, total_pages and has_more. total counts written reviews only: ratings without text are not returned (Get Product has the full rating histogram). Costs 1 credit.

## Get Search Suggestions

The macys.com search-box autocomplete for a partial query: up to 7 suggested searches. Costs 1 credit.

## Get Store Availability

Can a macys.com product be picked up in store? Near a ZIP code, a point or a city and state: every store with available true / false and available_items_count (how many of the product's items it has). At one store ID: the store's hours, pickup cut-off and pickup options, and for every variant (UPC, color, size) pickup_available and in_store_available. Macy's publishes no unit quantities, so there are no stock counts. An unknown store ID is an error. Costs 1 credit.

## Search Products

Search macys.com (US) by keyword, filtered by brand, color, special offer (clearance, Last Act, Today Only, Black Friday deal...), any price range, a pickup store and any other facet, sorted by featured, price, top rated, best sellers or newest. 60 organic items per page, each with ID, title, brand, URL, image, price (price_max when the item sells at a range), regular and sale price, percent off, price label (Sale, Now, Only...), on-sale flag, sale end date, deal label (Black Friday Deal, Clearance, LAST ACT, Today Only...), promotions, rating, review count, colors and is_sponsored. Also returns total, page, total_pages, the sort applied, the facets (name, label and values with counts; any value works in Other Filters) and applied_filters. Ad-only sponsored tiles are dropped (sponsored_dropped counts them) unless Include Sponsored is on; organic items that also hold a paid slot stay, flagged is_sponsored. Totals can differ between sorts, as on the site. Prices in USD. A keyword the site maps to a category comes back with redirected_to_category (its ID works with Get Category Products). Use a result ID with Get Product, Get Reviews or Get Store Availability. Costs 1 credit.
