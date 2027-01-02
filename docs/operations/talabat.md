# Talabat

Talabat in the United Arab Emirates only, prices in AED. Language English or Arabic works on every operation; Arabic gives names, cuisines and menus in Arabic where Talabat has them. Each call costs 1 credit, usually takes 2 to 15 seconds, and is free when it fails or its input is refused.

## Find Restaurants

Who delivers to one area, 15 a page in Talabat's order, with total and max_page; every page can be read. Each row has store_id (one branch), brand_id (its chain), name, branch, kind, cuisines, rating, rating_count, open_now, delivery_fee, minimum_order, delivery_minutes, sponsored, coordinates, link and image. kind tells a restaurant from a shop, such as a supermarket, florist or bakery. Fee, minimum order and minutes are what the website shows for the area without an address, so an order can cost more. rating_count 100, 500 or 1000 means that many or more. The order can change between calls. There is no search by restaurant name. An area or cuisine Talabat does not have and a page after the last are charged.

## Get Areas

The areas Talabat delivers to, with area_id for Find Restaurants, name, city, coordinates and link: about 700, of which 220 are in Dubai. Pick a City for a shorter list.

## Get Restaurant Menu

The menu of one branch: every section with its items (item_id, name, description, price, priced_by_options, regular_price, has_options, image), plus rating, cuisines, coordinates, accepts_cash, accepts_card and logo. regular_price is the price before a discount, null without one. price is null and priced_by_options true when the chosen options decide the price; the options themselves are not returned. An item that is also in Picks for you counts once in item_count. Some shops, such as florists, have a menu too; supermarkets do not. Fee, minimum order and open_now come from Find Restaurants. Phone numbers, opening hours, service fee, review texts and voucher codes are not available. An incomplete menu is free; a store Talabat does not have, and a supermarket, is charged.
