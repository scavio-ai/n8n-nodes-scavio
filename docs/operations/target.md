# Target

## Get Category Products

List products in a Target.com category, same shape as search plus the category breadcrumb. This is the slowest endpoint at roughly 37 seconds, so allow for it in the workflow timeout. Costs 1 credit.

## Get Product

Get Target.com product details by TCIN: price, rating, images, specifications, variants, return policy, fulfillment. Costs 1 credit.

## Get Reviews

Get Target.com reviews with the rating breakdown, per-attribute averages and guest photos. Target publishes 8 review bodies at most and exposes no page or offset param, so Max Review Bodies can only trim that set. Expect roughly 40 seconds. Costs 1 credit.

## Get Store Availability

In-store stock for one Target.com product at every Target store near a ZIP code: units, in-store, pickup, curbside and ship-to-store status, distance, address and hours. Up to 20 stores. Costs 1 credit.

## Search Products

Search Target.com, the US retailer, for products with prices, ratings, badges and promotions. Calls take around 9 seconds. A null seller means the item is sold by Target itself; only Target Plus marketplace rows name a vendor. Costs 1 credit.
