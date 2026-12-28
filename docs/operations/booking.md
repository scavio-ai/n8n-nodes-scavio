# Booking.com

## Get Hotel

Get one Booking.com property in full: rooms and rate plans, facilities, house rules, check-in windows, policies, images, location and review scores, priced for the stay you ask for. Booking prices a STAY, so with no dates it returns prices for a two-night range of its own choosing and the response echoes whichever dates were used. Costs 1 credit.

## Get Hotel Reviews

Get Booking.com guest reviews with the score breakdown by category and Booking's own praise and complaint summary. There is no page param on this endpoint: total_count is the whole review history, count is what this response holds. Costs 1 credit.

## Search Properties

Search Booking.com for a destination and stay: live nightly price, review score, star rating, location, room type and deal badges, 25 properties per page. Send Check-In Date and Check-Out Date together, because a lone check-in makes Booking price a default range of its own and bill you for dates nobody asked for. Costs 1 credit.

## Field notes

- **Hotel URL or Slug**: Booking.com property URL, or the bare page slug. Chain the URL a Search Properties row returns, because a wrong Country Code on a bare slug is a real 404 that is still billed. Query params are discarded.
- **Additional Options > Country Code**: Two-letter country the property page lives under, consulted only when Hotel is a bare slug. A wrong one is a real 404 that is still billed.
