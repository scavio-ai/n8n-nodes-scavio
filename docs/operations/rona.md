# RONA

## Find Stores

Every store on RONA's store locator (RONA (rona.ca, the Canadian home improvement retailer: RONA+ and RONA stores, about 425 corporate and affiliated dealer stores per RONA inc.)): RONA+ and RONA stores, corporate and dealer, filtered by province, city and banner, or nearest a latitude and longitude: store_id, name, banner, format, relationship (corporate, dealer, franchisee), address, postal_code, phone, coordinates, distance_km and services. Captured 2026-11-26: 403 stores. Postal code lookup is not supported: use a latitude and longitude, or a city or province. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Categories

The department tree of RONA (rona.ca, the Canadian home improvement retailer: RONA+ and RONA stores, about 425 corporate and affiliated dealer stores per RONA inc.): departments with name, path, URL, category_id and children. Paths are what Get Category Products takes. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Category Products

Browse one category of RONA (rona.ca, the Canadian home improvement retailer: RONA+ and RONA stores, about 425 corporate and affiliated dealer stores per RONA inc.) by path (from Get Categories) with paging, sorts, filters and facets: the category (path, name, category_id, family_id) and products with sku (RONA's Article #), name, brand, model, URL, image, price, regular_price, on_sale, unit, rating, review_count, units, availability and price_shown, plus total, total_pages, has_more, the store and facets (Include Facets). With a Family ID and a Store ID and no sort or filters, the category's products at that store for 1 credit. Without a Store ID the prices and units are for the store RONA's site picks for the visit (store.requested false); with a Store ID every item is priced at that store. units are exact store units; null means RONA showed no count, not zero. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (3 with a Store ID), or 1 with a Family ID and a Store ID.

## Get Deals

RONA's weekly deals (or clearance) listing on RONA (rona.ca, the Canadian home improvement retailer: RONA+ and RONA stores, about 425 corporate and affiliated dealer stores per RONA inc.): every promoted product with its sale price and regular price, paged and filtered like Search Products, in RONA's own order (no sort): products with sku (RONA's Article #), name, brand, model, URL, image, price, regular_price, on_sale, unit, rating, review_count, units, availability and price_shown, plus total, total_pages, has_more, the store and facets (Include Facets). A product's sale end is on Get Product. Not the printed flyer. Without a Store ID the prices and units are for the store RONA's site picks for the visit (store.requested false); with a Store ID every item is priced at that store. units are exact store units; null means RONA showed no count, not zero. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits; 3 with a Store ID.

## Get Product

One product of RONA (rona.ca, the Canadian home improvement retailer: RONA+ and RONA stores, about 425 corporate and affiliated dealer stores per RONA inc.) by article number or link: price, regular_price, rebate, on_sale, sale_ends_text (the sale end as RONA shows it, e.g. "until Dec 10th, 2026"), sale_ends (ISO date only when unambiguous), units, aisle, DC and parcel units, nearby stores with units, UPC, model, specs, images, rating and review_count (no review text). Without a Store ID the prices and units are for the store RONA's site picks for the visit (store.requested false); with a Store ID every item is priced at that store. units are exact store units; null means RONA showed no count, not zero. An unknown article is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 3 credits.

## Get Store

One RONA store by store number or link: name, banner, address, phone, coordinates, hours, special hours, department hours, relationship and services. Hours are local store time. An unknown store is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Store Prices

Prices and exact stock for up to 60 articles at one RONA store, from RONA (rona.ca, the Canadian home improvement retailer: RONA+ and RONA stores, about 425 corporate and affiliated dealer stores per RONA inc.): price, regular_price, rebate, on_sale, units, DC and parcel units, aisle, UPC, model and availability per article, plus not_found. RONA prices some goods per store: captured 2026-11-26, 2-in x 4-in x 8-ft SPF Select Lumber (0971073) was 4.35 CAD at store 41460 (Quebec), 4.22 at 55130 (Ontario) and 4.19 at 62860 (Alberta). units are exact store units; null means RONA showed no count, not zero. An unknown store or no known article is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Store Stock

Which RONA stores near a store (or a latitude and longitude) have one article, from RONA (rona.ca, the Canadian home improvement retailer: RONA+ and RONA stores, about 425 corporate and affiliated dealer stores per RONA inc.): each store's name, distance_km, address, exact units, in_stock and pickup message, nearest first. RONA offers no nearby-store list for some articles (lumber), and the list can come back empty now and then: run it once more. Postal code lookup is not supported: use a latitude and longitude, or a city or province. An unknown article or store is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 3 credits.

## Search Products

Search the products of RONA (rona.ca, the Canadian home improvement retailer: RONA+ and RONA stores, about 425 corporate and affiliated dealer stores per RONA inc.) by keywords, with paging (24, 48 or 96 a page), six sorts and RONA's filters: query, redirected_to (when RONA sends the term to a category) and products with sku (RONA's Article #), name, brand, model, URL, image, price, regular_price, on_sale, unit, rating, review_count, units, availability and price_shown, plus total, total_pages, has_more, the store and facets (Include Facets). Without a Store ID the prices and units are for the store RONA's site picks for the visit (store.requested false); with a Store ID every item is priced at that store. units are exact store units; null means RONA showed no count, not zero. Not available: review text (rating and review count only), search suggestions, postal-code store lookup, the printed flyer, cart or checkout, price history (poll and store the answers). For the same item at Home Depot Canada use the Home Depot resource with Country Canada: match the same grade and length, or the same model. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits; 3 with a Store ID; 2 more when RONA redirects the term.
