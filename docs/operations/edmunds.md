# Edmunds

## Get Appraisal Values

Used-car values of one model year on Edmunds, per style and condition (outstanding, clean, average, rough) as Edmunds gives them: dealer retail, private party, trade-in and auction values, estimated_mileage (the mileage Edmunds assumes) and values_near (the place Edmunds computes its values for). Captured 2026-11-26: a 2020 Toyota RAV4 LE AWD in clean condition at an assumed 72000 miles, near Paramus, NJ: dealer retail 23946, private party 21638, trade-in 19036 USD. Edmunds' estimates, not an offer. An unknown model year is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Get Consumer Reviews

Owner reviews of one model year on Edmunds, 5 a page, 4 sorts and a star filter: rating, total_reviews, star counts, total_matching, total_pages, has_more, the pros and cons topics Edmunds groups reviews by, styles with review counts and reviews (rating, title, text, style, dates, helpful votes and Edmunds' seven category ratings). Captured 2026-11-26: the 2022 Honda Civic rated 3.9 from 101 reviews. Reviewer names are never returned. An unknown model year is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Get Dealer

A car dealer's page on Edmunds by dealer ID or link (Search Listings and Get Listing give both): name, parent group, franchise make, websites, address, coordinates, phones, hours, verified, sales and service ratings, inventory counts per model and dealer reviews (21 a page, newest first, each once; rating, sales or service, title, text, dates, recommends, bought here and dealer replies). Captured 2026-11-26: Jake Sweeney Mitsubishi in Cincinnati, OH, sales rating 5 from 23 ratings, 157 cars, 63 reviews. Reviewer names are never returned and are taken out of the dealer's replies. An unknown dealer is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Get Listing

One car listing on Edmunds by VIN with make, model and year, or by its edmunds.com link (input only: the VIN is never returned): the vehicle with options and highlighted features, price, advertised price, price change, MSRP, destination fee, dealer fees, estimated monthly payment, price history, deal_rating (local and national) is Edmunds' own deal rating as Edmunds gives it (Great, Good, Fair, Above_market ...) with Edmunds' list price estimate, its price limits per rating and the savings, days on Edmunds, estimated days to sell, history flags as given, seller comments and the dealer with hours and websites. Captured 2026-11-26: a listing at a Dallas dealer at 24128 USD against an MSRP of 26975 USD, rated Great locally (Edmunds' estimate 29801 USD). A sold or unknown listing is a charged not-found. VINs are input only and never returned (listing photos are not returned: every Edmunds photo link carries the VIN); no stock numbers; private sellers city and state only; no reviewer names. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Get Makes and Models

Every make on Edmunds (69) with name, slug and new and used flags, and one make's models with name, slug (the model the other operations take), latest year, vehicle type and submodels. Captured 2026-11-26: Toyota had 31 models. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Get Model

A model year's research page on Edmunds (default: the current model year): MSRP range, styles with base MSRP, base invoice, seats, body type, colours and specs, Edmunds' expert review (rating, scale, category ratings, verdict, pros, cons, recommended trim), the owners' rating and Edmunds' listing counts near the place Edmunds uses. Captured 2026-11-26: the 2025 Toyota RAV4, MSRP 29800 to 39505 USD, expert rating 6.9 out of 10, owners' average 4.1. An unknown model or year is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Get MSRP and Price

MSRP, invoice price and Edmunds Suggested Price per trim of one model year on Edmunds, with the most popular trim, the table note, suggested_price_near (the place Edmunds computes its suggested price for, as Edmunds states it; read it with the price) and sales_through. Captured 2026-11-26: the 2025 Toyota RAV4 XLE at 32760 USD MSRP, 30725 invoice and an Edmunds Suggested Price of 30140, near Paramus, NJ 07652. Figures as Edmunds gives them. An unknown model year is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Search Listings

Search the car listings of Edmunds (edmunds.com, the US car research and shopping site owned by CarMax): used (with certified pre-owned) or new cars around a US city and state, by make and model or every make (used), with a radius, 5 sorts and filters for year, price, mileage, trim, drivetrain, exterior colour, body type, deal rating and no accidents, 21 a page: location (the city Edmunds searched around), radius (the radius Edmunds used), total, total_pages, has_more and items with year, make, model, trim, style, mileage, colours, drivetrain, engine, MPG, features, price, price change, MSRP, estimated monthly payment, deal_rating (local and national) is Edmunds' own deal rating as Edmunds gives it (Great, Good, Fair, Above_market ...) with Edmunds' list price estimate, its price limits per rating and the savings, days on Edmunds, estimated days to sell, history and the seller (dealer ID, name, address, distance, rating, phone, link). Captured 2026-11-26: a used Toyota RAV4 around New York, NY gave 3124 listings, among them a 2015 RAV4 Limited at 7995 USD with 157526 miles, rated Great against Edmunds' local estimate of 13201 USD. VINs are input only and never returned (listing photos are not returned: every Edmunds photo link carries the VIN); no stock numbers; private sellers city and state only; no reviewer names. Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits (credits_used says what was charged).

## Field notes

- **City**: A US city: Edmunds searches around its own page for that city (ZIP codes are not accepted). An unknown city is a charged not-found.
- **Additional Options > Trim**: Only this trim, as Edmunds names it. A trim the page does not list is a charged not-found that lists the page's trims.
