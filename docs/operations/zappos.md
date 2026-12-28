# Zappos

## Get Categories

The department > category > subcategory tree of Zappos (zappos.com, the US shoe and clothing store, an Amazon company), or 6pm (6pm.com, the Zappos outlet site) with Site 6pm, one level per call with item counts: the departments, the categories of a department, or the subcategories of a category. Returns level, department, category, total (items in the level asked), count and categories (name, count, level, facets to send to Search Products). Captured 2026-11-26: department Shoes held 63603 items in 13 categories. Every answer carries site, host, country (us), currency (USD) and language (en). An unknown department or category is a charged not-found. Costs 1 credit (credits_used says what was charged). A not-found is charged; refused inputs and failed calls are not.

## Get Lowest Prices

The lowest price of each style (color) of one Zappos product as Zappos gives it for its product page (zappos.com only): product ID, count, styles (style ID, price) and a note. Zappos does not state the period these prices cover (they are not a 30-day low), and they can include colors out of stock now. Captured 2026-11-26: product 10002909 listed 20 styles, from 109.95 USD. Every answer carries site, host, country (us), currency (USD) and language (en). A product with no lowest prices is a charged not-found. Costs 1 credit (credits_used says what was charged). A not-found is charged; refused inputs and failed calls are not.

## Get Product

One product of Zappos (zappos.com, the US shoe and clothing store, an Amazon company), or 6pm (6pm.com, the Zappos outlet site) with Site 6pm by product, style, stock ID or ASIN with every color and size: name, brand, product type, category, rating, review count, the leading fit answers of reviewers, a review summary (no reviewer names), description, style and SKU counts, total units on hand, and styles (color, price, original price, percent off, on sale, final sale, units on hand, badges, attributes, images) each with its SKUs (stock ID, size, width, exact units on hand, price, UPC, ASIN). on_hand is the exact number of units in Zappos' warehouse stock (Zappos sells online and has no stores). A color or size out of stock has no price on the site: price is null with a price_note. Captured 2026-11-26: Brooks Adrenaline GTS 25 had 22 colors and 512 sizes, 114 in stock with 5995 units in all. Every answer carries site, host, country (us), currency (USD) and language (en). An unknown ID is a charged not-found. Costs 1 credit (credits_used says what was charged). A not-found is charged; refused inputs and failed calls are not.

## Get Questions

The customer questions of one Zappos product (zappos.com only), all in one answer: total, count, staff_answer_count and questions (text, votes, answer count, top answer, answers with text, date, upvotes, best and is_staff for an answer by Zappos staff). No asker or answerer names. Captured 2026-11-26: product 9405856 had 33 questions with 11 answers by Zappos staff. Every answer carries site, host, country (us), currency (USD) and language (en). An unknown product is a charged not-found. Costs 1 credit (credits_used says what was charged). A not-found is charged; refused inputs and failed calls are not.

## Get Reviews

Customer reviews of one Zappos product (zappos.com only), 25 per page, most helpful first or latest: name, brand, rating, total reviews, page, total pages and reviews (overall, comfort and look ratings, size, width and arch fit, text, date, upvotes, verified purchase, incentivized, customer reward review, source, media). No reviewer names, locations or bylines. Captured 2026-11-26: HOKA Bondi 9 had 2558 reviews over 103 pages. Every answer carries site, host, country (us), currency (USD) and language (en). A product without a reviews page is a charged not-found. Costs 1 credit (credits_used says what was charged). A not-found is charged; refused inputs and failed calls are not.

## Get Search Suggestions

The search-box suggestions of Zappos (zappos.com, the US shoe and clothing store, an Amazon company), or 6pm (6pm.com, the Zappos outlet site) with Site 6pm: up to 10 keyword completions for a partial query. Every answer carries site, host, country (us), currency (USD) and language (en). Costs 1 credit (credits_used says what was charged); refused inputs and failed calls are not charged.

## Search Products

Search Zappos (zappos.com, the US shoe and clothing store, an Amazon company), or 6pm (6pm.com, the Zappos outlet site) with Site 6pm: keywords (or the whole catalog), ONE value per facet (brand, gender, department, category, subcategory, size, width, color, price band, on sale, any attribute facet), sorted by relevance, price, percent off, rating, newest or best sellers; Mode Sale lists items on sale by percent off. Returns total, total_pages, searched_as (the term the site searched when it corrected the query), applied_filters, items (position, product ID, style ID, color ID, name, brand, color, price, original_price, percent_off, on_sale, is_new, rating, review_count, on_hand (units in stock for that color, all sizes), gender, product_type, badges, promo_badges, image, URL) and facets (field, name, values with counts; send any back in Facets). Captured 2026-11-26: "running shoes" on zappos.com gave 7142 items. Every answer carries site, host, country (us), currency (USD) and language (en). Costs 1 credit (credits_used says what was charged). A not-found is charged; refused inputs and failed calls are not.
