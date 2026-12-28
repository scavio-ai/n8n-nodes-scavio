# Nordstrom

## Find Stores

Find Nordstrom stores (full-line stores and Nordstrom Local) near a US ZIP code or latitude/longitude within up to 100 miles, nearest first, or look stores up by store number. Each store has store number, name, type (full_line or local), address, phone, weekly hours, holiday hours when posted, open and close times for the next 8 days, time zone, distance in miles, coordinates, whether it offers buy-online pickup and curbside pickup, its amenities and its store page URL. A ZIP with no store in range returns an empty list. Costs 5 credits.

## Get Availability

Online and store-pickup availability for every size and color of one nordstrom.com (US) product, by URL or style ID, optionally one SKU. Each SKU has SKU ID, size, color, UPC, in stock, whether it ships and the quantity available to ship, the quantity available for pickup, and the stores where it can be picked up (store number, name, address, phone). Quantities are chain-wide: per store Nordstrom only says whether pickup is available, not how many. Costs 10 credits (the product page plus the store lookup).

## Get Brand Products

List a brand's products on nordstrom.com (US) from its brand page, 24 per page, sorted by relevance, rating, price, newest or percent off. Returns the brand's name, path, URL, breadcrumbs and sub-pages (Women, Men, Kids...). Each product has the same fields as a search result: style ID, URL, name, brand, image, current price and price range in dollars, original price range, percent off and on-sale flag, rating, review count, badges, a low-inventory flag, marketplace seller and every color. Also returns the total result count, page count, and the filter sidebar: each filter group with its options and product counts (groups with more than 100 options, such as Brand, list the 100 with the most products and give the full option_count). An unknown brand is an error. Costs 5 credits.

## Get Category Products

Browse a nordstrom.com (US) category page, 24 products per page, sorted by relevance, rating, price, newest or percent off. Works on any /browse category, including sale (sale/women), new arrivals (/browse/new) and top-level departments (/browse/women). Returns the category's name, page title, path, URL, breadcrumbs and subcategories (name and path, for drilling down). Each product has the same fields as a search result: style ID, URL, name, brand, image, current price and price range in dollars, original price range, percent off and on-sale flag, rating, review count, badges, a low-inventory flag, marketplace seller and every color. Also returns the total result count, page count, and the filter sidebar: each filter group with its options and product counts (groups with more than 100 options, such as Brand, list the 100 with the most products and give the full option_count). An unknown category is an error. Costs 5 credits.

## Get Product

One nordstrom.com (US) product by URL or style ID: name, brand, description, feature bullets, fit notes, final-sale flag, current, original and clearance price ranges, percent off, rating, review count, the star histogram, the size-fit distribution (too small to too big), the AI review summary when the site shows one, the most mentioned praised and criticized features with a quote each, breadcrumbs and images. Every color lists its images and every size as a SKU with SKU ID, size, size type, UPC, price, original price, percent off, price type (regular, clearance, promotion), in stock and the quantity available to ship. In stock means the SKU can be shipped or picked up in a store, so a SKU held only in a store reads in stock with quantity 0 (Get Availability lists its pickup stores). Includes the reviews shown on the product page (up to about 13), with the total review count; Get Reviews returns the full review history. Costs 5 credits.

## Get Reviews

Customer reviews of one nordstrom.com (US) product by URL or style ID, up to 200 per call (default 60), sorted most helpful (default), most recent, highest rated or lowest rated, optionally filtered to star ratings, verified purchases, reviews with photos, or a text search. Returns the product's review summary (average rating, total reviews, star histogram, size rating 1 runs small to 5 runs big, width rating where the site has one, the most mentioned praised and criticized features with a quote each, and the count of rating-only reviews), the AI review summary when the site shows one, the number of reviews matching the filters (total_results), returned and has_more. Each review has ID, title, text, star rating, size rating, author, date, helpful votes, verified-purchase flag, reviewer badges, size and color purchased, the reviewer's height, weight, body type and usual sizes when given, and photos. Rating-only reviews are included with title and text null. Takes 20-60s, up to about 100s at 200 reviews. Costs 10 credits.

## Get Search Suggestions

The search-box autocomplete of nordstrom.com: the queries Nordstrom suggests for a partial search term, most likely first. Useful for keyword research and for building queries for Search Products. Costs 5 credits.

## Search Products

Search nordstrom.com (US) products, 24 per page, sorted by relevance, rating, price, newest or percent off. Each result has style ID, URL, name, brand, image, current price and price range in dollars, original price range, percent off and on-sale flag, rating, review count, badges such as new or new_markdown, a low-inventory flag, whether it is sold by a marketplace seller (and the seller's name), and every color with its color family and image. Also returns the total result count and page count. Use a result's URL or style ID with Get Product. Costs 5 credits.
