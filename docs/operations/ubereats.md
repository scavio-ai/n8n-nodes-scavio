# Uber Eats

## Find Restaurants

Uber Eats restaurants in a US city: 20 a page over 5 pages, or one page of about 20 for a cuisine (Page stays at 1 then). Each row has store_id, which Get Restaurant Menu takes, name and link. Cuisines and address come with the first page of a city only; image and offer are not on every page. Ratings are not in this list, they come with the menu. cuisines at the end of the answer holds the values this city accepts as Cuisine. Results can change between calls and take in nearby cities and grocery, convenience or liquor shops, whose menus cannot be read. Look-ups are by city, not by street address. Costs 1 credit and usually takes 2 to 20 seconds. Failed calls and refused inputs are free; a city or cuisine Uber Eats does not have is charged.

## Get Restaurant Menu

All the menus of one US restaurant on Uber Eats in one answer, by link or ID, also those served at other hours, such as Breakfast next to Lunch/Dinner. Each menu has sections, and each section items with item_id, name, description, price, priced_by_options, calories, offer, badge, sold_out, has_options and image. The restaurant comes with cuisines, rating, review_count (a text, as shown: 7000+), price_range, address, zip, coordinates, phone, chain, open_now, the hours of each menu, offers_delivery and offers_pickup.

price is the Uber Eats menu price in USD before fees and may not match the restaurant's own. It is 0 for free extras such as sauces, and null with priced_by_options true when the chosen options set the price. has_options says that an item has options, not which. The same item can stand in two sections or two menus; item_count counts it once.

Costs 1 credit and usually takes 2 to 20 seconds. Failed calls, incomplete menus and refused inputs, such as a restaurant outside the US, are free; a restaurant Uber Eats does not have and a shop without a menu are charged. Fees, delivery time, the options themselves, review texts and promo codes are not returned.
