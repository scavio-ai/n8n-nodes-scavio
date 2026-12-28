# Curtsy

## Get Brand Listings

One brand's listings by route, name or brand link, optionally within a category, with sort, page and filters. 24 per page; Curtsy shows no totals, so Has More is true when a page came back with 20 or more (Curtsy leaves out listings that sold after the page was built). On the largest brands a price sort can time out at Curtsy and end in an uncharged 502 (recent, popularity and featured answer in seconds). An unknown brand is a charged 404. Listings for sale only: sold listings and sold prices are not shown on Curtsy without an account. Sellers are private individuals: only the seller ID and the public closet stats are returned, never a name, handle, photo, birthday, bio or body measurement. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Brands

Curtsy's brand directory (about 5,000 brands), optionally one letter: ID (the Brand IDs filter of Search Listings), name and route (the input of Get Brand Listings). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Categories

Curtsy's category tree, 3 levels: path is the Category filter of Search Listings, route the input of Get Category Listings and the Category option of Get Brand Listings. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Category Listings

One category's listings by route, path or category link, with its subcategories and the size filter it takes, with sort, page and filters. 24 per page; Curtsy shows no totals, so Has More is true when a page came back with 20 or more (Curtsy leaves out listings that sold after the page was built). An unknown path is a charged 404. Listings for sale only: sold listings and sold prices are not shown on Curtsy without an account. Sellers are private individuals: only the seller ID and the public closet stats are returned, never a name, handle, photo, birthday, bio or body measurement. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Closet

One seller's closet by seller ID: joined, last seen, sales, purchases, positive ratings, time to ship, response time, loves, item and review counts, and the listings for sale, 50 per page. A closet that is private or gone is a charged 404. Sellers are private individuals: only the seller ID and the public closet stats are returned, never a name, handle, photo, birthday, bio or body measurement. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Collection

One of Curtsy's editorial collections by ID and slug (or link): name, description and its listings, with sort and page. 24 per page; Curtsy shows no totals, so Has More is true when a page came back with 20 or more (Curtsy leaves out listings that sold after the page was built). An unknown collection is a charged 404. Sellers are private individuals: only the seller ID and the public closet stats are returned, never a name, handle, photo, birthday, bio or body measurement. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Product

One listing by ID or link: price, price with Curtsy's buyer fee and the buyer fee as shown by Curtsy, retail price as entered on the listing, shipping, condition, size, brand, category, color, description, badges as shown by Curtsy, availability, loves, images and the seller's public stats. Include Comments adds the comments (type, text and date; who wrote them is never returned). Prices are US dollars as shown by Curtsy: price, the price with Curtsy's buyer fee as shown by Curtsy, the retail price as entered on the listing, and shipping. Sellers are private individuals: only the seller ID and the public closet stats are returned, never a name, handle, photo, birthday, bio or body measurement. An unknown ID is a charged 404. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit; 2 with Include Comments (1 when the comments do not answer).

## Get Search Suggestions

The suggestions Curtsy's search box shows for the start of a search: brands, searches and brand categories. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Seller Reviews

Every review Curtsy shows for one seller, in one answer: rating, label, text, date, shipped label, compliments and problems, with the seller's public stats. Reviews Curtsy marks private are not returned (counted in private_dropped); the reviewer is never returned. An unknown seller is a charged 404. Sellers are private individuals: only the seller ID and the public closet stats are returned, never a name, handle, photo, birthday, bio or body measurement. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Similar Listings

Up to about 50 listings Curtsy shows as similar to one listing (by ID or link; for sale only). Sellers are private individuals: only the seller ID and the public closet stats are returned, never a name, handle, photo, birthday, bio or body measurement. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Trending Searches

The searches Curtsy shows as trending, in its order. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Search Listings

Listings for sale by keywords as typed in the Curtsy search box (a brand name opens that brand's listings), optionally within a category or brands, with Curtsy's sorts and its size, color, price, new with tags, free shipping, occasion, formality, length and sleeve filters. 24 per page; Curtsy shows no totals, so Has More is true when a page came back with 20 or more (Curtsy leaves out listings that sold after the page was built). Keyword rows carry price and shipping; the price with the buyer fee and the retail price come from Get Product. Listings for sale only: sold listings and sold prices are not shown on Curtsy without an account. Sellers are private individuals: only the seller ID and the public closet stats are returned, never a name, handle, photo, birthday, bio or body measurement. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.
