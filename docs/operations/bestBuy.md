# Best Buy

## Find Stores

Best Buy stores near a US ZIP code, nearest first (up to 15): store ID, name, address, city, state, ZIP, phone, open status, store type, distance in miles, and dated opening hours for the next 35 days (holiday hours and closed days included). Use a store ID with Get Availability. Best Buy Canada: near a postal code, a city or latitude and longitude, with distance in km, 7 dated days of hours and services. Costs 1 credit.

## Get Availability

Store pickup availability of one bestbuy.com SKU at up to 8 stores: the stores nearest a ZIP code or the store IDs you pass. Each store has a status: in_stock, limited (with the real quantity when Best Buy shows "only N left"), ship_to_store (not on the shelf; can be shipped there for pickup by the pickup date), out_of_stock, not_available_for_pickup, or unknown (with a reason; never reported as out of stock). Also the pickup date, the minimum hours until pickup, and the nearby store Best Buy suggests when this one cannot fill it. Best Buy does not publish unit counts for well-stocked items, so quantity is null for in_stock. Takes 5-20s. Best Buy Canada: exact units per store for up to 20 SKUs at the stores nearest a postal code or up to 50 store IDs; a store with no stock record comes back unknown, never out of stock; no prices (they are national). Costs 2 credits flat, 1 for Canada.

## Get Category Products

Browse a bestbuy.com (US) category or deals page by category ID or URL, 18 products per page, sorted by best selling, best discount, price, rating or newest, with the same filters as Search Products. Works on catalogue categories (abcat0101001 All Flat-Screen TVs) and merchandised pages such as All Electronics on Sale (pcmcat1674241939957), whose built-in filters are read from the page itself. Each product has SKU, BSIN, name, brand, model number, URL, image, price, regular price, savings in dollars and percent, on-sale flag, deal badge (e.g. Clearance, Holiday Deal), condition (new, refurbished excellent...), rating, review count, seller type (best_buy or marketplace), product type, badges and release date. Also returns the total result count and page count, the applied sort and filters, the category, the filter sidebar (every facet with its values and product counts; category_facet values carry category IDs), the sort options, related searches and any spelling correction. Sponsored tiles are left out unless Include Sponsored is on. An unknown category, or a page without a product grid, is an error. Best Buy Canada: a numeric category ID (e.g. 21344 Televisions) or departments, with the category tree, CAD prices, sale end dates and EHF. Costs 2 credits for an abcat ID and 3 for a pcmcat page, 1 for Canada.

## Get Deal of the Day

Today's Best Buy Deal of the Day and the more-deals row under it, with live prices: SKU, name, URL, image, rating, review count, price, regular price, savings in dollars and percent, on-sale flag and deal badge, plus the countdown end as the page shows it. Up to 15 products. Best Buy Canada has no Deal of the Day: with Country Canada, one deal collection (Black Friday, Top Deals, Clearance, Open Box, Refurbished) as a listing, with the collection's own dates text when its page states them. Costs 3 credits, 1 for Canada.

## Get Prices

Current bestbuy.com prices for up to 15 SKUs in one call: price, regular price, savings in dollars and percent, on-sale flag, deal badge and deal end time per SKU. A SKU Best Buy does not know comes back found: false; all unknown is an error. Best Buy Canada: up to 20 SKUs with CAD price, sale end, EHF by province, rating and review count. Costs 2 credits per call, whatever the number of SKUs, 1 for Canada.

## Get Product

One bestbuy.com (US) product by SKU or URL: name, brand, model, UPC, URL, status, condition, product type, category path, price, regular price, savings, on-sale flag, deal badge, financing offer, every open-box offer by condition (fair, good, excellent) with its price, savings against new and against the regular price, other sellers' and conditions' SKUs of the same product, rating, review count, the AI review summary and what customers love, description, feature list, what's included, the full specification table by group, dimensions, full-size images, manuals and badges. An unknown SKU is an error. Best Buy Canada: UPC, CAD price, sale start and end (UTC), EHF by province, seller, online units, and open-box and refurbished SKUs with their own prices; rating and review count are null for Canada (use Get Reviews). Costs 2 credits, 1 for Canada.

## Get Reviews

Customer reviews of one bestbuy.com (US) product by SKU or URL, 20 per page, sorted most relevant (default), most helpful, newest, oldest, highest or lowest rated, optionally only one star rating. Returns the review summary (average rating, review count, recommended percent, star histogram, the most mentioned pros and cons with mention counts), total_results for the filter, page count and has_more. Each review has ID, title, text, rating, author, date, recommended flag, verified-purchase and incentivized flags, days of ownership, helpful and not-helpful votes, badges, photos, the site it was syndicated from and the brand's response. Best Buy Canada: up to 100 per page, verified-only, with-photos and French-only filters, Best Buy Canada's own AI summary, no reviewer names. Costs 2 credits, 1 for Canada.

## Get Questions

Best Buy Canada only: customer questions about one product, each with its answer count and top answer (text, date, verified purchase, helpful votes), most answered first or newest. Questions syndicated from bestbuy.com are flagged. No asker or answerer names. An unknown SKU is a charged error. Costs 1 credit.

## Get Search Suggestions

The bestbuy.com search-box autocomplete for a partial query (e.g. "ps5 con"): suggested search terms, each with the categories (ID and name) and SKUs Best Buy shows for it, plus any spelling correction. Best Buy Canada: search terms only, each flagged is_brand. Costs 1 credit.

## Search Products

Search bestbuy.com (US), 18 products per page, sorted by best match, best selling, best discount, price, rating or newest, filtered by brand, on sale, clearance, open box or a price range. Each product has SKU, BSIN, name, brand, model number, URL, image, price, regular price, savings in dollars and percent, on-sale flag, deal badge (e.g. Clearance, Holiday Deal), condition (new, refurbished excellent...), rating, review count, seller type (best_buy or marketplace), product type, badges and release date. Also returns the total result count and page count, the applied sort and filters, the category, the filter sidebar (every facet with its values and product counts; category_facet values carry category IDs), the sort options, related searches and any spelling correction. Sponsored tiles are left out unless Include Sponsored is on. Best Buy Canada: CAD prices with sale end dates and EHF, up to 100 per page, the first 2,000 results of a query, marketplace sellers as returned. Use a result SKU with Get Product, Get Reviews, Get Availability or Get Prices. Costs 2 credits, 1 for Canada.

## Field notes

- **Country**: Best Buy (bestbuy.com) or Best Buy Canada (bestbuy.ca, Best Buy's Canadian store: 142 stores across Canada per Best Buy's FY2026 10-K, plus a marketplace of third-party sellers; prices in CAD, 1 credit per call)
