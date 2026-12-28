# Saks Fifth Avenue

## Find Stores

Saks Fifth Avenue stores near a US ZIP code or a point (latitude and longitude), within 15 / 30 / 50 / 100 / 300 miles (default 50): store_id, name, address, city, state, ZIP, latitude and longitude, distance in miles (pickup stores), today's opening and closing times, hours as listed, closed flag, and pickup (true for stores that offer in-store pickup; other Saks locations are listed with pickup false). Costs 2 credits.

## Get Brand Products

Browse one designer's Saks page by slug (from Get Designers) or URL, with the same filters and sorts as Search Products. 24 grid positions per page, each item with ID (variant_id too when the tile shows one variant), title, brand, URL, image, price (price_max when the item sells at a range), regular and sale price, percent off, on-sale flag, review count, badge (Best Seller, Exclusive, Runway Look...), is_final_sale and is_clearance (null when the tile leaves them blank; Get Product is authoritative), returnable, limited_inventory, promotions, product_type and colors. Also returns total, page, total_pages, start and next_start (put next_start in Start for the next page: an editorial tile can take a grid position, so a page may carry 22-23 items), the sort applied, the facets (ID, label and values with counts; any value works in Other Filters), price_ranges and applied_filters. Review count only: review text is not available. Prices in USD. Also returns the brand's name, slug and URL. An unknown slug is an error. Costs 2 credits.

## Get Category Products

Browse one Saks category by its /c/ path or URL (women's dresses, men's sweaters, beauty...), with the same filters and sorts as Search Products. 24 grid positions per page, each item with ID (variant_id too when the tile shows one variant), title, brand, URL, image, price (price_max when the item sells at a range), regular and sale price, percent off, on-sale flag, review count, badge (Best Seller, Exclusive, Runway Look...), is_final_sale and is_clearance (null when the tile leaves them blank; Get Product is authoritative), returnable, limited_inventory, promotions, product_type and colors. Also returns total, page, total_pages, start and next_start (put next_start in Start for the next page: an editorial tile can take a grid position, so a page may carry 22-23 items), the sort applied, the facets (ID, label and values with counts; any value works in Other Filters), price_ranges and applied_filters. Review count only: review text is not available. Prices in USD. Also returns the category's name, path, URL and breadcrumbs. An unknown path is an error. Costs 2 credits.

## Get Deals

Saks sale and new-arrival listings: all Sale (default), Women's Clothing Sale, Men's Sale, Women's New Arrivals or Men's New Arrivals, with the same filters and sorts as Search Products. 24 grid positions per page, each item with ID (variant_id too when the tile shows one variant), title, brand, URL, image, price (price_max when the item sells at a range), regular and sale price, percent off, on-sale flag, review count, badge (Best Seller, Exclusive, Runway Look...), is_final_sale and is_clearance (null when the tile leaves them blank; Get Product is authoritative), returnable, limited_inventory, promotions, product_type and colors. Also returns total, page, total_pages, start and next_start (put next_start in Start for the next page: an editorial tile can take a grid position, so a page may carry 22-23 items), the sort applied, the facets (ID, label and values with counts; any value works in Other Filters), price_ranges and applied_filters. Review count only: review text is not available. Prices in USD. Saks has no clearance or final-sale listing (items carry is_clearance / is_final_sale flags). Costs 2 credits.

## Get Designers

The Saks A-Z designer index (about 1,200 designers): name, slug (what Get Brand Products takes), URL and letter, optionally only one letter. Costs 2 credits.

## Get Product

One saksfifthavenue.com product by ID or URL: title, brand, type (master or variant), UPC (for a variant), price, price_max, regular and sale price, percent off, on-sale flag, is_new / is_sale / is_clearance / is_final_sale, badge, returnable, promotions, description, style code, images, colors and sizes (each with availability IN_STOCK / NOT_AVAILABLE, selectable and waitlist), every SKU in variants with its online warehouse unit count, in-stock and available counts, availability (units available to sell, message such as Limited Inventory, in_stock_date), available_in_store, marketplace, drop_ship, preorder, merchandising attributes, the average star rating and review_count. Review text is not available. Add Color and Size (or pass a variant SKU) to resolve one variant. A variant SKU is what Get Store Availability takes. An unknown ID is an error. Costs 2 credits.

## Get Search Suggestions

The saksfifthavenue.com search-box suggestions for a partial query: the result count, matching designers, suggested categories (name, parent, path for Get Category Products), up to 5 featured products (ID, title, brand, URL, image) and popular searches. Costs 2 credits.

## Get Store Availability

Can one Saks variant (SKU) be picked up near a US ZIP code or a point? For each pickup store: the site's availability message (In Stock, Limited Inventory, Not Available), in_stock, limited, units_at_store when the site gives a count (it does for stores that have the item; otherwise null), and the store's address, distance and today's hours. Needs a variant SKU from Get Product (variants[].sku). Costs 2 credits.

## Search Products

Search saksfifthavenue.com (US) by keyword, filtered by designer, color, size (the facet label, e.g. Medium), any price range, on sale, new arrivals and any other facet, sorted by featured, best sellers, newest, price, sale first or designer A-Z. 24 grid positions per page, each item with ID (variant_id too when the tile shows one variant), title, brand, URL, image, price (price_max when the item sells at a range), regular and sale price, percent off, on-sale flag, review count, badge (Best Seller, Exclusive, Runway Look...), is_final_sale and is_clearance (null when the tile leaves them blank; Get Product is authoritative), returnable, limited_inventory, promotions, product_type and colors. Also returns total, page, total_pages, start and next_start (put next_start in Start for the next page: an editorial tile can take a grid position, so a page may carry 22-23 items), the sort applied, the facets (ID, label and values with counts; any value works in Other Filters), price_ranges and applied_filters. Review count only: review text is not available. Prices in USD. A keyword the site sends to a designer or category page is answered from that page, named in redirected_to. Use a result ID with Get Product. Costs 2 credits.
