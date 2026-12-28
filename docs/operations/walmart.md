# Walmart

## Get Buy Box Offer

Get the buy box seller for a product, with price, seller, condition and buy box flag. This returns the winning offer only, never the full offer list. Costs 1 credit.

## Get Categories

List every walmart.com department and the subcategories under it. Departments and browse links carry a category_id for Get Category Products; curated hub pages carry a page_id instead. walmart.com only. Costs 1 credit.

## Get Category Products

List the products inside a Walmart category, in the same shape as search. Costs 1 credit on walmart.com and walmart.ca, 2 on walmart.com.mx.

## Get Product

Get full product detail: price, rating, images, specifications, availability and seller. Costs 1 credit, or 2 when targeted at one store with Store ID and Delivery ZIP.

## Get Reviews

Get customer reviews with ratings, text, author, date and the rating breakdown. Returns 10 reviews per page and costs 1 credit.

## Get Search Suggestions

Get the completions walmart.com's search box shows for a partial term (about 10), plus Walmart's shortcut links into filtered category pages. walmart.com only. Costs 1 credit.

## Get Seller

Get a marketplace seller storefront: name, rating, review count, Pro Seller badge and business details. Costs 1 credit.

## Get Seller Products

Get a seller's catalog, 40 items a page. Set Page under Additional Options and keep going while has_next_page is true. Costs 1 credit a page.

## Get Stores

List the Walmart stores near a US ZIP code or Canadian postal code, nearest first, with store_id, distance, address, coordinates and hours. Use a store_id with Search Products or Get Product to target that store. Costs 1 credit.

## Search Products

Search Walmart and return structured product rows plus products_count and location. Costs 1 credit on walmart.com and walmart.ca, 2 on walmart.com.mx, and 2 when targeted at one store with Store ID and Delivery ZIP.

## Field notes

- **Additional Options > Page**: Catalog page to fetch, starting at 1, 40 items a page. Each page is a separate billed call.
- **Additional Options > Page**: Result page to fetch, starting at 1. Each page is a separate billed call.
- **Additional Options > Page**: Review page to fetch, starting at 1. Walmart returns 10 reviews per page and each page is a separate billed call.
