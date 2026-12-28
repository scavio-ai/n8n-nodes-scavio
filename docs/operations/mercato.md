# Mercato

## Get Categories

One store's categories on Mercato (the US online marketplace for independent grocers, butchers, bakeries and specialty food shops; US only, prices in USD, set by each store) in three levels, with the store's item count in each, and the store's filters. Category IDs feed Search Products and Get Store Products. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Deals

One store's discounted items on Mercato (the US online marketplace for independent grocers, butchers, bakeries and specialty food shops; US only, prices in USD, set by each store) as its Discounted Items list shows them, 20 a page: total, has_more, count and products (store_product_id, product_id, name, brand, URL, image, price (each or per lb), price text, price per lb, estimated (a weighed item), sale and original price, sale offer, limit and end time, net weight, packaging, quantity rules, in stock, organic, SNAP eligible, claims, ingredients and the store). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Delivery Slots

One store's delivery and pickup windows on Mercato (the US online marketplace for independent grocers, butchers, bakeries and specialty food shops; US only, prices in USD, set by each store) for the next 30 days, as offered to a visitor in a US ZIP (nothing is booked): availability flags, order minimum, and each day's windows with open slots and the delivery fee. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Product

One store's listing of a product on Mercato (the US online marketplace for independent grocers, butchers, bakeries and specialty food shops; US only, prices in USD, set by each store) by store product ID: price (each or per lb), sale, stock flag, organic, SNAP, claims, description, ingredients, nutrition, the seller store (business address and phone) and same-day, next-day and pickup flags. Mercato shows no UPC or SKU: store_product_id and product_id are the IDs. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Product Across Stores

One product on Mercato (the US online marketplace for independent grocers, butchers, bakeries and specialty food shops; US only, prices in USD, set by each store) as a visitor in a US ZIP sees it, by product ID or link: category, breadcrumbs, the store the site shows first with its listing and price, the other stores that list it (listed, not priced: send their store_product_id to Get Product) and related products. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Store

One store on Mercato (the US online marketplace for independent grocers, butchers, bakeries and specialty food shops; US only, prices in USD, set by each store) by slug, as its page shows it: address, phone, hours, about, order minimum, delivery fee, rating, review count, aisles, the first 20 products, its groupings (Featured, Popular in My Area, New Items...) and delivery ZIPs. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Store Info

One store's published business details on Mercato (the US online marketplace for independent grocers, butchers, bakeries and specialty food shops; US only, prices in USD, set by each store) by slug or ID: type, status, description, address, phone, rating, review count, favorites, logo, delivery ZIPs and featured products. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Store Products

One store's products on Mercato (the US online marketplace for independent grocers, butchers, bakeries and specialty food shops; US only, prices in USD, set by each store) with that store's prices, 20 a page, by keywords and category, sorted by featured, popularity, price or name: total, has_more, count, products (store_product_id, product_id, name, brand, URL, image, price (each or per lb), price text, price per lb, estimated (a weighed item), sale and original price, sale offer, limit and end time, net weight, packaging, quantity rules, in stock, organic, SNAP eligible, claims, ingredients and the store), subcategories and aisles. Mercato shows no UPC or SKU: store_product_id and product_id are the IDs. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Store Reviews

One store's reviews on Mercato (the US online marketplace for independent grocers, butchers, bakeries and specialty food shops; US only, prices in USD, set by each store), newest first, 20 a page: rating (1-5), comment, date, likes and reply count. Reviewer names, initials, photos and home towns are not returned. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Get Stores

The stores on Mercato (the US online marketplace for independent grocers, butchers, bakeries and specialty food shops; US only, prices in USD, set by each store) that serve a US ZIP, nearest first, 9 a page: store ID, slug, name, type, neighborhood, address, phone, distance, order minimum, delivery fee to the ZIP, next delivery and pickup, same-day delivery, national shipping, SNAP, rating, review count, favorites, listings count, URL. Phone numbers and addresses are the stores' published business contacts. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.

## Search Products

Search the stores on Mercato (the US online marketplace for independent grocers, butchers, bakeries and specialty food shops; US only, prices in USD, set by each store) near a US ZIP for a product: the stores that list it, nearest first, 9 stores a page, each (store ID, slug, name, type, neighborhood, address, phone, distance, order minimum, delivery fee to the ZIP, next delivery and pickup, same-day delivery, national shipping, SNAP, rating, review count, favorites, listings count, URL) with up to 15 of its matching products priced at that store (store_product_id, product_id, name, brand, URL, image, price (each or per lb), price text, price per lb, estimated (a weighed item), sale and original price, sale offer, limit and end time, net weight, packaging, quantity rules, in stock, organic, SNAP eligible, claims, ingredients and the store), plus the aisles. Mercato shows no UPC or SKU: store_product_id and product_id are the IDs. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.
