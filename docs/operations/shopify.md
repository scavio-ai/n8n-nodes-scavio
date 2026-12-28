# Shopify Store

## Get Collection Products

One collection's products by collection handle. Without Sort: the collection's default order, up to 250 per page, with every variant. With Sort: the store's own collection page in that order, one row per product, the number per page set by the store's theme (often 16 to 24); A store whose storefront is a custom (headless) site answers this with a charged 422. An unknown collection is a charged 404. Prices and compare-at prices as shown by the store; availability true or false only (no stock counts). Market gives the requested country, the market the store answered (when it says) and the currency the answer is priced in. Without Country: what a US visitor sees; a store that does not sell to the requested country as a separate market silently answers its primary market. Any store built on Shopify, by its domain; each store's own terms apply. Not affiliated with Shopify. Refused inputs and failed calls are not charged; a store that is not on Shopify (400), a password-protected store (403), a not-found (404) or a part of the store that cannot be read (422) is charged. Costs 1 credit.

## Get Collections

The store's published collections, up to 250 per page: ID, handle (the input of Get Collection Products), title, URL, description, product count (the store's own figure: it can be higher than what the collection lists), dates and image. Any store built on Shopify, by its domain; each store's own terms apply. Not affiliated with Shopify. Refused inputs and failed calls are not charged; a store that is not on Shopify (400), a password-protected store (403), a not-found (404) or a part of the store that cannot be read (422) is charged. Costs 1 credit.

## Get Product

One product by handle or product link: vendor, type, tags, description, options, images and every variant with price, compare-at price, SKU, barcode, weight and availability. Availability is null when the store does not show it on this answer (a note says so). An unknown handle is a charged 404. Prices and compare-at prices as shown by the store; availability true or false only (no stock counts). Market gives the requested country, the market the store answered (when it says) and the currency the answer is priced in. Without Country: what a US visitor sees; a store that does not sell to the requested country as a separate market silently answers its primary market. Any store built on Shopify, by its domain; each store's own terms apply. Not affiliated with Shopify. Refused inputs and failed calls are not charged; a store that is not on Shopify (400), a password-protected store (403), a not-found (404) or a part of the store that cannot be read (422) is charged. Costs 1 credit.

## Get Products

The store's catalog, newest published first, up to 250 per page, with every variant's price, compare-at price, SKU and availability. The store lists its newest 25,000 products at most (Page x Limit above 25,000 is refused before any call). Prices and compare-at prices as shown by the store; availability true or false only (no stock counts). Market gives the requested country, the market the store answered (when it says) and the currency the answer is priced in. Without Country: what a US visitor sees; a store that does not sell to the requested country as a separate market silently answers its primary market. Any store built on Shopify, by its domain; each store's own terms apply. Not affiliated with Shopify. Refused inputs and failed calls are not charged; a store that is not on Shopify (400), a password-protected store (403), a not-found (404) or a part of the store that cannot be read (422) is charged. Costs 1 credit.

## Get Recommendations

The products the store recommends with one product (its "you may also like"), up to 10, by product ID or handle. Prices and compare-at prices as shown by the store; availability true or false only (no stock counts). Market gives the requested country, the market the store answered (when it says) and the currency the answer is priced in. Without Country: what a US visitor sees; a store that does not sell to the requested country as a separate market silently answers its primary market. Any store built on Shopify, by its domain; each store's own terms apply. Not affiliated with Shopify. Refused inputs and failed calls are not charged; a store that is not on Shopify (400), a password-protected store (403), a not-found (404) or a part of the store that cannot be read (422) is charged. Costs 1 credit.

## Get Search Suggestions

The suggestions the store's search box shows for the start of a search: products, collections and queries, up to 10 of each, no paging. Prices and compare-at prices as shown by the store; availability true or false only (no stock counts). Any store built on Shopify, by its domain; each store's own terms apply. Not affiliated with Shopify. Refused inputs and failed calls are not charged; a store that is not on Shopify (400), a password-protected store (403), a not-found (404) or a part of the store that cannot be read (422) is charged. Costs 1 credit.

## Get Store

The store's identity: name, description, city, province, country, primary currency, the countries it ships to, the published product count (large catalogs are reported as 25000+) and the published collection count, and whether its catalog can be read. Market gives the requested country, the market the store answered (when it says) and the currency the answer is priced in. Without Country: what a US visitor sees; a store that does not sell to the requested country as a separate market silently answers its primary market. Any store built on Shopify, by its domain; each store's own terms apply. Not affiliated with Shopify. Refused inputs and failed calls are not charged; a store that is not on Shopify (400), a password-protected store (403), a not-found (404) or a part of the store that cannot be read (422) is charged. Costs 1 credit.

## Search Products

The store's own product search by keywords, with sort, Available Only and a price range in the store's currency. The number per page is set by the store's theme (often 16 to 24); stores show no total, and a search reaches about the first 1,000 results. A store whose storefront is a custom (headless) site answers this with a charged 422. Prices and compare-at prices as shown by the store; availability true or false only (no stock counts). Market gives the requested country, the market the store answered (when it says) and the currency the answer is priced in. Without Country: what a US visitor sees; a store that does not sell to the requested country as a separate market silently answers its primary market. Any store built on Shopify, by its domain; each store's own terms apply. Not affiliated with Shopify. Refused inputs and failed calls are not charged; a store that is not on Shopify (400), a password-protected store (403), a not-found (404) or a part of the store that cannot be read (422) is charged. Costs 1 credit.

## Field notes

- **Domain**: The store's domain, bare: example.com or shop.example.com (a leading https:// and a trailing / are accepted). No path, query, port or user; IP addresses, localhost and internal names are refused (not charged).
