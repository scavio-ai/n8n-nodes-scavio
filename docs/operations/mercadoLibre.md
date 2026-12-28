# Mercado Libre

## Get Best Sellers

The ranked top 20 best sellers in a Mercado Libre category in Mexico, Argentina or Colombia, with price, discount, installments, rating, units sold as a lower bound and seller where shown. Not available for Brazil. Costs 2 credits.

## Get Product

One Mercado Libre catalog product or listing by product ID, item ID or URL: title, price, list price, installments, promotions, the buy-box seller with reputation level and seller tier, stock, shipping, rating with its star distribution, variations with sibling product IDs, specs, description, pictures and categories. Only the buy-box seller is returned; units sold is a range ("+500"). Some fields are null where the page omits them. Costs 2 credits.

## Get Questions

Buyer questions on a Mercado Libre listing with the seller's answers and answer dates (Mercado Libre shows no question dates). The first page holds 20-40 questions; page through with next_offset. A listing with no public questions answers 404 saying so, billed like a normal call. Costs 2 credits.

## Get Reviews

One page of up to 15 Mercado Libre product reviews, optionally filtered by star rating: rating, text, the original text when Mercado Libre translated it, exact date, likes, the review's country and photos. Catalog products pool reviews from several countries. Page until a page comes back empty. Totals and the star distribution come from Get Product. Costs 1 credit.

## Search Listings

Search Mercado Libre (Mercado Livre in Brazil) listings in Mexico, Brazil, Argentina or Colombia by keyword or seller, filtered by condition, price range, discount, free shipping, Full fulfillment, official stores and interest-free installments, sorted by relevance or price. Each row has price, list price and discount, installments, shipping flags, a sponsored flag, rating, units sold as a range, catalog IDs and seller where shown. About 48 per page, up to 42 pages (about 2,000 results) per query; slice by price range, condition or seller to reach more. A query with no results returns an empty list, billed. Costs 2 credits.

## Field notes

- **Seller Nickname**: A seller's public nickname. Returns the seller's first page of listings, unfiltered, plus their seller_id; use Seller ID for filters, sort and further pages. An unknown nickname answers 404 and is billed like a normal call.
- **Product ID**: Catalog product_id from Search Listings. The prefix (MLM, MLB, MLA, MCO) sets the country. An unknown ID answers 404 naming what was not found and is billed like a normal call.
- **Item ID**: A listing's item_id from Search Listings. MLM-3571336480 and MLM3571336480 both work; the prefix sets the country. An unknown ID answers 404 naming what was not found and is billed like a normal call.
- **Additional Options > Page**: Results page, 1-42, about 48 listings per page (about 2,000 results per query). Every page costs 2 credits.
