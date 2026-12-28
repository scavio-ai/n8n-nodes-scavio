# Glassdoor

## Get Company Profile

Employer profile: ratings, star distribution, CEO approval, size and revenue bands, awards, the five server-rendered reviews, plus reviews_url and salaries_url. Chain those two back into Get Reviews and Get Salaries as the Glassdoor URL to halve the lookups. Costs 2 credits.

## Get Reviews

Up to THREE reviews per call: Glassdoor caps it there behind its login wall. Each carries per-axis scores, pros, cons, advice, job title, location, employment status and any employer response, alongside full rating statistics and per-job-title review counts. There is no page parameter, so move the window with Category and Employment Status and read filtered_review_count to see how many match. Costs 2 credits.

## Get Salaries

Salaries by job title, 10 titles per page: base-pay and total-pay percentiles P10-P90 with medians called out, sample counts, currency, pay period and last-reported date. These are Glassdoor estimates for the title, not individual reported salaries. Costs 2 credits.

## Search Companies

Start here. Resolves a company name to the employer ID that Get Company Profile, Get Reviews and Get Salaries all need, ranked by Glassdoor and de-duplicated. Costs 2 credits.

## Field notes

- **Additional Options > Category**: Rating axis the returned reviews are filtered on. Only these six are exposed because Glassdoor ignores an unknown value and serves the unfiltered set under a billed 200.
- **Additional Options > Employment Status**: Employment status the returned reviews are filtered on. Only these four are exposed because Glassdoor ignores an unknown value and serves the unfiltered set under a billed 200.
