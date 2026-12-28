# Vinted

## Find Brands

Find Vinted brands by name: brand ID (what the Brand IDs option of Search Listings takes), title, slug, URL, number of listings, luxury flag and whether Vinted authenticity-checks it. Costs 1 credit.

## Get Categories

The Vinted category tree in the country site's language (9 top-level categories, about 3,000 in all): ID (what the Category ID option of Search Listings takes), title, URL and children; or one category's subtree with its path. Costs 1 credit.

## Get Filter Options

The options of one Vinted search filter (size, condition, color or material) with live item counts, optionally for a query and a category: ID (what the Size, Condition, Color and Material IDs options of Search Listings take), localized title, item count, the size group and, for conditions, the description. Costs 1 credit.

## Get Product

One Vinted listing by item ID or URL: title, description, price and currency (the seller's currency, which can differ from the country site's), brand, size, condition, color, material, when it was uploaded as Vinted words it (uploaded_relative), category ID and path, all photos, favourite count, reserved and sold state, whether it can be bought now, and the seller (ID, login, profile URL, business flag, feedback count, rating 0-1, badges). Sold listings still return their last price. An unknown ID is an error. Costs 1 credit.

## Get Search Suggestions

The Vinted search-box autocomplete for a partial query, in the country site's language: up to 10 suggestions, each with its type (popular_search, or the catalog match it comes from such as brand, brand+parent_cat or attr). Costs 1 credit.

## Get Seller

One Vinted member's public seller profile: login, profile URL, business flag, feedback count, rating (0-1), positive / neutral / negative feedback counts, listed item count, country, city (only when the member shows it), email / Facebook / Google verification, average response time, holiday mode and the date last seen. An unknown ID is an error. Costs 1 credit.

## Get Seller Feedback

Reviews left for one Vinted member, newest first, up to 50 per page: rating 1-5, review text, date, whether it is Vinted's automatic feedback, and the member's reply. Reviewer identities and the items reviewed are not included. Also total_results, total_pages and has_more. Costs 1 credit.

## Get Seller Listings

The items one Vinted member has listed, newest first, cheapest first or by relevance, up to 96 per page: ID, title, URL, price, currency, service_fee, total_price, brand, size, condition, favourite count, reserved, sold and promoted flags and photos; service_fee is the Vinted fee the buyer pays on top of the price (formerly the Buyer Protection fee) and total_price is price plus that fee. Also total_results, total_pages and has_more. A member with no listings returns an empty list. Costs 1 credit.

## Search Listings

Search second-hand listings on a Vinted country site by keywords, category, brand, condition, size, color, material and price range, sorted by relevance, newest or price. 96 items per page, pages 1-10 (Vinted serves no deeper). Each item has ID, title, URL, price and currency (the country site's currency), price_with_discount, service_fee, total_price, brand, size, condition, favourite count, promoted flag, photos and the seller's ID and business flag; service_fee is the Vinted fee the buyer pays on top of the price (formerly the Buyer Protection fee) and total_price is price plus that fee. Also listed_results and total_pages (capped at 960 and 10; total_is_capped is true when there are more matches) and the filters Vinted actually applied. Live listings only: sold items are not searchable. Costs 1 credit.
