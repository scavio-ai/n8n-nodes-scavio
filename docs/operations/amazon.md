# Amazon

## Get Best Sellers

Get Amazon's Best Sellers or New Releases top 100 for a category: 50 ranks a page, 2 pages, with ASIN, title, price, rating and review count. Ranks 31-50 of a page carry ASIN and rank only. Also returns the subcategories to drill into.

## Get Categories

Get one level of Amazon's category tree: the departments, or the children of a category, with the node IDs Get Category Products and Get Best Sellers take.

## Get Category Products

Get the products in an Amazon category (browse node), a page at a time: ASIN, title, price, was price, rating, review count, badge.

## Get Offers

Get every seller offer for an ASIN: price, seller name and ID, condition, shipping, discount and which offer holds the buy box. Page 1 only: the response reports has_more_pages, but there is no verified source-site param to request a later page.

## Get Product

Get full detail for an ASIN: title, brand, price, list price, rating, review count, availability, images, videos, specifications, variants, best sellers rank and structured shipping.

## Get Search Suggestions

Get the completions Amazon's search box offers for a partial term, in Amazon's order (about 10)

## Get Seller

Get a marketplace seller's profile: ratings for 30 days, 90 days, 12 months and lifetime, the star breakdown, business details and the latest 5 feedback entries. amazon.com only.

## Get Seller Products

Get the products a marketplace seller lists (their storefront), a page at a time.

## Search Products

Search Amazon by keyword and return product listings with ASIN, price, rating, review count, delivery and sponsored flag. Results always come back in the marketplace's default ranking: there is no sort param because every sort value the marketplace accepts returns the same unordered set.

## Field notes

- **Page**: Results page, 1-based. One page per call, 1 credit each.
- **Additional Options > Max Price**: Keep only products priced at or below this, in the marketplace currency. Filters the page Amazon returned: same 1 credit, the page can come back shorter (removed_by_filters says by how many). Products with no price are dropped when a price filter is set.
- **Additional Options > Page**: Results page, 1-based. One page per call, and each call costs 1 credit.
- **Additional Options > Max Price**: Keep only offers priced at or below this, in the marketplace currency. Filters the offers Amazon returned: same 1 credit, the list can come back shorter (removed_by_filters says by how many). Offers with no price are dropped when a price filter is set.
- **Additional Options > Seller**: Keep only one seller's offers. "amazon" keeps offers sold by Amazon itself (Amazon.com, Amazon.ca, Amazon.co.uk and so on), not Amazon Resale; any other value keeps the seller with that exact seller_name or seller_id, case ignored. Filters the offers Amazon returned: same 1 credit.
