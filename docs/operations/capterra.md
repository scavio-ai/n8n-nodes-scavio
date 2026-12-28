# Capterra (Software Reviews)

## Search Products

Search Capterra for B2B software and return 20 ranked products with name, vendor description, rating, review count, logo and paid-placement flag, each row carrying the product ID and slug. Capterra fixes the result set at 20 and serves identical rows for page 2, so this operation deliberately has no page option. Costs 2 credits.

## Get Product

Full Capterra profile: rating with per-star histogram and the four scored criteria, likelihood to recommend, the complete pricing table, every rated feature and integration, AI pros and cons with the quoted review, FAQs, badges, competitor comparisons, buyer profile, plus the 25 most recent reviews at no extra cost. Vendor is always null here because Capterra does not publish it as structured data on the product page, the reviews name the vendor instead. Costs 2 credits.

## Get Reviews

A page of Capterra reviews with the overall score and five per-criterion scores, pros, cons, advice, usage duration, alternatives considered, what they switched from and any vendor response, plus a richer competitor list than the profile carries. Page 1 already rides along inside Get Product, so use this to page past it, 25 reviews per page. Costs 2 credits.

## Field notes

- **Additional Options > Vendor Slug**: Product slug as returned by Search Products or Get Product. It is load-bearing on this operation, unlike on Get Product: it is case-sensitive on the source site and a wrong one silently serves page one under a billed 200.
