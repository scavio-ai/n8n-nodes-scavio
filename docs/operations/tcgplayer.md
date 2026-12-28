# TCGplayer

## Get Games

Every game (product line) on TCGplayer, 70+ (Magic: The Gathering, Yu-Gi-Oh!, Pokemon, One Piece, Lorcana...): game ID, name, url_name (what Search Products, Get Sets and Get Seller Products accept as Game) and whether TCGplayer Direct carries it. No parameters. Costs 1 credit.

## Get Listings

Live marketplace listings for one TCGplayer product (US, USD), cheapest first by price plus shipping (default) or by item price, up to 50 per page, filtered by condition, printing, language, verified sellers or TCGplayer Direct. Each listing has listing ID, price, shipping, total, quantity, condition, printing, language, listing type (standard or custom) and the seller: key, ID, name, URL, rating percent, sales band, gold star, verified and Direct flags, programs and location. Also total_results, has_more and condition / printing / language / listing type counts. Costs 1 credit.

## Get Price Guide

The TCGplayer price guide for one whole set (US, USD): one row per product per condition and printing with product ID, name, URL, card number, rarity, market price and low price, for cards (default) or sealed products, up to 500 rows per page. total_results is given for cards (null for sealed). A set with nothing in the guide is an error. Costs 1 credit.

## Get Price History

Sales price history for one TCGplayer product (US, USD) over a month, quarter (default), half year or year, per SKU (condition, printing, language): total quantity sold, transaction count, average daily sales, and buckets newest first (daily for month, 3-day for quarter, weekly for semi-annual and annual) with market price, quantity sold, transaction count and the low and high sale price with and without shipping (null for a bucket with no sales). Totals across SKUs included. Costs 1 credit.

## Get Product

One TCGplayer product (US, USD) by product ID or URL: name, URL, images (200, 400 and 1000 px), game, set, card number, rarity, product type, release date, market, median and lowest listing price, listing and seller counts, card text, flavor text, the game's card attributes (Pokemon HP, stage, attacks...; Magic color, mana value, type line...; Yu-Gi-Oh! attribute, level, ATK, DEF...) and every SKU (condition x printing x language, e.g. Near Mint / Normal / English) with its market price, lowest_sale_price and highest_sale_price over recent sales, sale_count and when it was calculated. The sale fields are sale statistics, not live listings. An unknown ID is an error and is not billed. Costs 1 credit.

## Get Recent Sales

The 5 most recent sales of one TCGplayer product (US, USD), optionally only in some conditions: order date, condition, printing, language, quantity, sale price, shipping, total and listing type. TCGplayer shows only the newest 5, so this is not a full sold history; use Get Price History for volume. Costs 1 credit.

## Get Search Suggestions

The TCGplayer search-box autocomplete for a partial query (no game filter): suggested products (product ID, name, URL, set, game, score), matching sets and the games the matches come from with counts. Costs 1 credit.

## Get Seller

One TCGplayer seller by seller key (the seller.key of a listing): store name, URL, location, member since, lifetime sales band, completed sales rank, rating percent, gold star, Direct, Pro, certified hobby shop and WPN flags, US and international shipping, store hours, games sold, social links, and the last 365 days of buyer feedback summarized (total, percent positive, count per star, as described / arrived when expected / good communication). Costs 1 credit.

## Get Seller Feedback

Individual buyer feedback on one TCGplayer seller from the last 365 days, newest first, up to 50 per page, optionally only one star rating or only feedback with a comment: date, rating, comment, as described / arrived when expected / good communication, and the buyer's masked nickname as the site shows it. total_results is approximate under the rating and comment filters. Costs 1 credit.

## Get Seller Products

The products one TCGplayer seller has listed (US, USD), optionally matching keywords or one game, up to 50 per page, sorted like Search Products. Each product has product ID, name, URL, image, game, set name, code and ID, card number, rarity, product type, sealed and foil-only flags, release date, market price, median price, lowest price, lowest price with shipping and listing count, plus the seller's own listings of it (price, shipping, condition, printing, language, quantity). Also total_results, has_more and facets. Costs 1 credit.

## Get Sets

Every set of one TCGplayer game, newest release first: set ID (for Get Price Guide), name, url_name (for the Set option of Search Products), abbreviation, release date and the supplemental flag. Costs 1 credit.

## Get Trending Searches

What shoppers are searching on TCGplayer right now, overall or for Pokemon, Magic or Yu-Gi-Oh!: up to 10 terms with a popularity score. Costs 1 credit.

## Search Products

Search TCGplayer (US marketplace, USD) for trading cards and sealed products across every game (Pokemon, Magic: The Gathering, Yu-Gi-Oh!, One Piece, Lorcana and 60+ more), up to 50 per page, sorted by relevance, best match, best selling, name or market price, filtered by game, set, rarity and cards vs sealed. Query is optional when Game or Set is given. Each product has product ID, name, URL, image, game, set name, code and ID, card number, rarity, product type, sealed and foil-only flags, release date, market price, median price, lowest price, lowest price with shipping and listing count, plus up to 3 featured live listings. Also total_results, has_more and the filter facets with counts. Costs 1 credit.
