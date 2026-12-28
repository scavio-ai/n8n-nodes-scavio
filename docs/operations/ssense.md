# SSENSE

## Get Categories

SSENSE: The category tree of one department and country, with the product count SSENSE shows for each (names and slugs are the storefront's own). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Category Products

SSENSE: One category's products (any level of the tree) in a department, optionally with keywords. 120 per page. Price, regular price, sale price, price source (full_price or markdown) and final sale as shown by SSENSE, in the currency of the chosen country; Scavio computes no discount. Total can be null when SSENSE shows only the number of pages (total_pages is given). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Designer Products

SSENSE: One designer's products in a department, optionally on sale only, within a category or with keywords. 120 per page. Price, regular price, sale price, price source (full_price or markdown) and final sale as shown by SSENSE, in the currency of the chosen country; Scavio computes no discount. Total can be null when SSENSE shows only the number of pages (total_pages is given). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Designers

SSENSE: Every designer in SSENSE's designer filter for one department and country, sorted by name, with SSENSE's product counts. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Product

SSENSE: One product by ID or link: Price, regular price, sale price, price source (full_price or markdown) and final sale as shown by SSENSE, in the currency of the chosen country; Scavio computes no discount. Also composition, origin, garment measurements and stock per size (exact units, or in stock plus SSENSE's low-stock number). SSENSE shows no reviews. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Sale Products

SSENSE: The sale of one department, optionally within one category or with keywords. 120 per page. Price, regular price, sale price, price source (full_price or markdown) and final sale as shown by SSENSE, in the currency of the chosen country; Scavio computes no discount. Total can be null when SSENSE shows only the number of pages (total_pages is given). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Search Products

SSENSE: Search a department by keywords, optionally within one designer, one category or the sale. 120 per page. Price, regular price, sale price, price source (full_price or markdown) and final sale as shown by SSENSE, in the currency of the chosen country; Scavio computes no discount. Total can be null when SSENSE shows only the number of pages (total_pages is given). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Field notes

- **Additional Options > Color**: A colour as the storefront lists it (facets.colors[].key, e.g. black; French storefronts: noir). A colour SSENSE does not list for the listing is refused (400, not charged).
- **Additional Options > Size**: A size as the listing's size filter shows it (facets.sizes[].key, e.g. 43, M, UNI). A size SSENSE does not list for the listing is refused (400, not charged).
