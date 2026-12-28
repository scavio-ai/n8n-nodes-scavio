# Yelp

## Get Business

One business in full: per-star histogram, review count, price band, categories, address and coordinates, phone, website and menu links, hours and holidays, amenities, photos and videos, popular items, health inspections, questions and answers, licences and claim status. The first page of reviews rides along at no extra cost, so do not follow this with Get Reviews on page 1. Costs 2 credits.

## Get Reviews

A page of reviews: rating, full text, language, author profile and expertise counts, attached photos, reaction counts and owner response. Page 1 re-fetches the document Get Business already returned and costs another 2 credits, so start at page 2. Yelp fixes the page size at 10 and a page past the last review answers 404 rather than an empty list. Costs 2 credits.

## Search Businesses

Businesses in Yelp ranked order: rating, review count, price band, categories, address, contact rails, hours, photos and a review snippet. Every row carries both business_id and alias, either of which feeds Get Business. Yelp fixes the page size at 10, so count reports the rows on this page while total_results carries the Yelp headline figure. Costs 2 credits.

## Field notes

- **Additional Options > Sort**: Result ordering. Only these three are exposed because Yelp ignores an unrecognised value and serves default ranking under a billed 200, so a sort that never ran still costs 2 credits.
- **Additional Options > Sort**: Review ordering. Only these six are exposed because Yelp ignores an unrecognised value and serves default ranking under a billed 200.
