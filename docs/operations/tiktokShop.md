# TikTok Shop

## Get Categories

The TikTok Shop category tree: about 240 categories with ID, name, slug, level and image, nested under their parents. Category IDs work in every region. 1 credit. Nothing found, an empty page, refused inputs and failed calls are free.

## Get Category Products

Products listed under a category ID from /tiktok-shop/categories. Page size varies (about 15 to 20), so paginate with next_cursor. 1 credit. Nothing found, an empty page, refused inputs and failed calls are free.

## Get Product

Get full product detail: description, images, variants with stock, shipping, shop profile, category path and top reviews. This endpoint returns NO price, because TikTok masks it on the product page: exact prices come from Search Products, Get Shop Products or Get Category Products. It also resolves only about 44% of the product IDs returned by Search Products, since TikTok has no detail data for the rest. Those IDs answer with HTTP status 404 and a body of {"error": "Product not found in this region.", "credits_used": 1, "credits_remaining": N} - there is no data key at all, so branch on the status code, never on a data field. A 404 here is a normal outcome rather than an error, so skip the item instead of retrying. Get Product Reviews often still answers for an ID that Get Product cannot resolve: measured on 8 such IDs, 8 of 8 returned HTTP 200 and 7 of 8 carried at least one review (a measured sample, not a guarantee).

## Get Product Reviews

Product reviews, 20 per page, with text, stars, images, variant bought and verified-purchase flags. Page with has_more, up to page 5. 1 credit. Nothing found, an empty page, refused inputs and failed calls are free.

## Get Search Suggestions

Get keyword autocomplete and expansion for a partial query, across 8 marketplace regions. Suggestions are not guaranteed prefix matches: a misspelling returns typo corrections, and results can include brand and shop names.

## Get Shop Products

A shop's product catalog, 30 per page, up to 90 products (3 pages). 1 credit. Nothing found, an empty page, refused inputs and failed calls are free.

## Resolve URL

Resolve a TikTok Shop URL or short link to a product_id or shop_id, ready to pass to the other endpoints. Accepts shop.tiktok.com product and store pages, tiktok.com/view and tiktok.com/shop/store links, and vt.tiktok.com / vm.tiktok.com / tiktok.com/t short links to a shop. 1 credit. Nothing found, an empty page, refused inputs and failed calls are free.

## Search Products

Search TikTok Shop products by keyword (US catalog). Up to 20 products per page with price, rating, units sold and shop. Paginate with next_cursor; dedupe by product_id across pages. degraded is true when part of a page could not be read: the page is short and next_cursor resumes where it stopped. 1 credit (2 from January 31, 2027). Nothing found, an empty page, refused inputs and failed calls are free.
