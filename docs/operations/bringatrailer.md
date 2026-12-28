# Bring a Trailer

## Get Listing

One auction on Bring a Trailer by slug or link, live or ended: lot_number, status (live, sold, reserve_not_met, withdrawn, ended), current_bid, sold_price (the site's Sold for figure), high_bid, ends_at or ended_at, bid_count, comment_count, views, watchers, location (city, region, country; no ZIP), seller_type (private party or dealer), the Listing Details bullets (without the chassis number), categories, description, photos, earlier Bring a Trailer results of the same vehicle, the full bid history (amount, currency, time) and paged comments (time, text, is_seller, likes). Captured 2026-11-26: a 1988 BMW M3 sold for 80000 USD after 29 bids; a Euro 1994 BMW 850CSi sold for 109000 EUR. No usernames, member profile links, chassis numbers / VINs or seller ZIP codes are returned. An unknown slug is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Live Auctions

Every live auction on Bring a Trailer (bringatrailer.com, the online collector-car auction site owned by Hearst) (about 1,000 lots, read in one call that takes 20 seconds to 3 minutes), filtered by Scavio by keyword, make, country, ending within N hours, no reserve and Premium, sorted by ending time or current bid, paged: total_live, total, has_more and live lots with ID, title, URL, slug, year, current_bid (null before any bid), currency, ends_at, no_reserve, premium, bat_alumni, country, country_code, thumbnail and excerpt. Captured 2026-11-26: 1073 live lots. Amounts are in each lot's own currency (USD, EUR, GBP and others, as the site shows it). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Location

The lots of Bring a Trailer (bringatrailer.com, the online collector-car auction site owned by Hearst) located in one country: location_id (what Search Auction Results takes), live_count, live lots with ID, title, URL, slug, year, current_bid (null before any bid), currency, ends_at, no_reserve, premium, bat_alumni, country, country_code, thumbnail and excerpt, completed_total and recent results. Captured 2026-11-26: Germany (location ID 89009067) had 3 live auctions and 250 completed results. An unknown country is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Make

One make page of Bring a Trailer (bringatrailer.com, the online collector-car auction site owned by Hearst): description, filter make (for Search Auction Results and Get Price History), model_count, models (ID, title, URL, path, year range, image), live_count, live lots with ID, title, URL, slug, year, current_bid (null before any bid), currency, ends_at, no_reserve, premium, bat_alumni, country, country_code, thumbnail and excerpt, completed_total and recent results. A make page can take up to a minute. Captured 2026-11-26: BMW listed 143 models, 68 live auctions and 22576 completed results. An unknown make is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Model

One model page of Bring a Trailer (bringatrailer.com, the online collector-car auction site owned by Hearst) (e.g. bmw/e30-m3, or a family such as porsche/911): filter_ids (the model IDs Search Auction Results and Get Price History take), sub_models, live_count, live lots with ID, title, URL, slug, year, current_bid (null before any bid), currency, ends_at, no_reserve, premium, bat_alumni, country, country_code, thumbnail and excerpt, completed_total and recent results. Captured 2026-11-26: bmw/e30-m3 had 2 live auctions and 491 completed results. An unknown model is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Price History

Every completed result of one model (model ID, or a list of IDs for a model family) or make on Bring a Trailer (bringatrailer.com, the online collector-car auction site owned by Hearst) in one call: total, sold_count, reserve_not_met_count, sell_through_rate, first and last date, stats per currency (sold and reserve-not-met count, min, max, median, average; at most 10,000 results, capped says so) and the results newest to oldest (date, amount, currency, sold, status). Captured 2026-11-26: the BMW E30 M3 (model ID 1833018) over the last year had 70 results, 58 sold, median sold price 59250 USD. Amounts are in each lot's own currency (USD, EUR, GBP and others, as the site shows it). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Suggestions

The search-box suggestions of Bring a Trailer (bringatrailer.com, the online collector-car auction site owned by Hearst) for a partial make, model or place: ID (the page ID Search Auction Results takes as model ID or location ID), title, type (make, model, location, other), URL and path. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Search Auction Results

Search the completed auctions of Bring a Trailer (bringatrailer.com, the online collector-car auction site owned by Hearst): keywords (or none), the site's sorts (recently closed, popular, highest bid, oldest) and filters (sold or reserve not met, recency, model years, max bid, category, origin, era, no reserve, Premium, and one make, model ID or location ID), up to 60 a page through the first 10,000 results of a query: total, total_pages, reachable_pages, has_more and lots with ID, title, URL, slug (what Get Listing takes), year, status (sold, reserve_not_met, withdrawn, ended), amount (the sale price of a sold lot, the high bid of a lot that ended under its reserve), currency, ended_at, no_reserve, premium, bat_alumni, country_code, thumbnail and excerpt. View, watcher and comment counts are on Get Listing. Captured 2026-11-26: "e30 m3" matched 439 completed results. Amounts are in each lot's own currency (USD, EUR, GBP and others, as the site shows it). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).
