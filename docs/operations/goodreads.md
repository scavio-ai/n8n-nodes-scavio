# Goodreads

## Get Author

One author's page on Goodreads: author_id, name, URL, Goodreads Author flag, photo, born (date, place), died, website, genres, influences, member since, bio, rating, ratings count, reviews count, works count, followers, top books (book_id, work_id, title, URL, cover URL, author (author_id, name, URL, Goodreads Author flag), rating (0-5) and ratings count, published year, editions count) and series. Captured 2026-11-26: Brandon Sanderson (author ID 38550), 464 works, rated 4.39 from 10073402 ratings, 299148 followers. An unknown ID is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Author Books

Every book of one author on Goodreads, 30 a page, in Goodreads' order or by original publication year, title, average rating or number of pages: author_id, author, sort, page, page size, has_more, count and books (book_id, work_id, title, URL, cover URL, author (author_id, name, URL, Goodreads Author flag), rating (0-5) and ratings count, other authors, published year, editions count). Captured 2026-11-26: Brandon Sanderson (author ID 38550) by original publication year gave 30 books a page with more to follow. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Book

One book on Goodreads by ID, link or ISBN: book_id, work_id (what Get Editions and Get Quotes take), title, original title, description, cover, authors with roles, the author's profile, rating, ratings count, rating distribution, reviews count, review languages with counts, genres (slug: what Get Genre Books takes), series, format, pages, publisher, published and first published dates, language, ISBN, ISBN-13, ASIN, awards (winner or nominee, year), places, characters, Kindle price as Goodreads shows it (USD), quotes, questions and discussions counts, and the first 30 reviews in popular order (review_id, rating (1-5; null when the reader gave no stars), created and updated dates, plain text, spoiler flag, recommend_for, likes and comments). Captured 2026-11-26: book 44767458, Dune by Frank Herbert, rated 4.29 from 1732454 ratings, 91243 reviews in 54 languages, Kindle 9.99 USD. Reviewer names, avatars and profile links are never returned (profile links are cut out of review text). An unknown ID or ISBN is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Book Lists

The Listopia lists that contain one book on Goodreads, 30 a page: book_id, title, page, page size, has_more, count and lists (list_id, title, URL, the book's rank on the list and its rank text, books count, voters). Captured 2026-11-26: Dune (book ID 44767458) is 59th out of 80,324 books on Best Books Ever. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Editions

Every edition of one work on Goodreads, 10 a page, with Goodreads' six sorts: work_id, title, author, first published, total, has_more and editions (book_id, title, URL, cover, published, publisher, format, edition, pages, ISBN-13, ISBN-10, ASIN, language, authors, rating, ratings count). Captured 2026-11-26: Dune (work ID 3634639) had 524 editions. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Genre Books

Books of one genre on Goodreads: Popular returns the first 50 of the genre's shelf, most shelved first (book_id, title, URL, cover, author, other authors, shelved count, rating, ratings count, published year; shelved_books is the shelf's size, capped at 100,000); Most Read returns the books most read this week (position, book_id, title, URL, cover). Goodreads shows visitors one page of a genre. Captured 2026-11-26: fantasy (Popular) gave 50 books, the first Harry Potter and the Philosopher's Stone by J.K. Rowling, shelved 91113 times. An unknown genre is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get List

One Listopia list on Goodreads, 100 books a page in vote order: list_id, URL, title, description, books count, voters, created, tags, page, has_more and books (rank, book_id, work_id, title, URL, cover URL, author (author_id, name, URL, Goodreads Author flag), rating (0-5) and ratings count, other authors, score, votes). The list's creator is not returned. Captured 2026-11-26: Best Books Ever (list ID 1), 80344 books and 299515 voters, number 1 The Hunger Games by Suzanne Collins. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get New Releases

New releases on Goodreads: by genre (the new releases Goodreads tags with it: position, book_id, title, URL, cover) or by month (the month's most popular releases across every genre, the first 15 Goodreads shows on its page: rank, count (the number Goodreads ranks by, as given), book_id, work_id, title, URL, cover URL, author (author_id, name, URL, Goodreads Author flag), rating (0-5) and ratings count, reviews count, description; has_more says whether its list ranks more). Captured 2026-11-26: 2026-11 gave 15 books, number 1 Peculiar Stars by Rebecca Yarros. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Quotes

Quotes on Goodreads by search words, by tag or from one book (work ID): title, page, page size, total, has_more and quotes (quote_id, text, author, book with its title and work_id, tags, likes, URL). Captured 2026-11-26: Dune (work ID 3634639) had 1462 quotes, 30 a page. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Reviews

Reader reviews of one book on Goodreads, 30 a page, with Goodreads' own sort (popular, newest, oldest), star filter, language filter and this-edition filter: book (book_id, work_id, title, author, URL), the view's settings, pages read, total (as Goodreads counts the view), has_more and reviews (review_id, rating (1-5; null when the reader gave no stars), created and updated dates, plain text, spoiler flag, recommend_for, likes and comments). The default view also returns rating, ratings count, rating distribution and review languages. Up to 4 pages (120 reviews) of one view per call: Goodreads has no jump to a deeper page. Sorted, filtered or multi-page views open the review page and read what it shows: slower (typically 15-60 s, up to about 2 minutes). Captured 2026-11-26: Onyx Storm (book ID 209439446) had 225773 reviews in the popular view. Reviewer names, avatars and profile links are never returned (profile links are cut out of review text). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Series

One series on Goodreads with every book in Goodreads' reading order: series_id, URL, title, primary works, total works, description and books (label such as Book 1 or Book 2.5, position, book_id, work_id, title, URL, cover URL, author (author_id, name, URL, Goodreads Author flag), rating (0-5) and ratings count, reviews count, pages, published, description). Captured 2026-11-26: The Stormlight Archive (series ID 49075), 5 primary works of 27. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Suggestions

The books Goodreads suggests as a reader types a title, author or ISBN (its search box): query, count and books (book_id, work_id, title, URL, cover URL, author (author_id, name, URL, Goodreads Author flag), rating (0-5) and ratings count, bare title, pages, description). An ISBN returns that edition. Captured 2026-11-26: sanderson gave 5 books, the first Mistborn: The Final Empire. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Search

Search Goodreads (goodreads.com, Amazon's book community) for books (by title, author or ISBN), Listopia lists or quotes, 20 a page: query, type, page, total (exact counts only), total_text (as Goodreads words it, e.g. over 111k), has_more and results. Books carry book_id, work_id, title, URL, cover URL, author (author_id, name, URL, Goodreads Author flag), rating (0-5) and ratings count, other authors, reviews and editions counts, published, series, Kindle price (USD, as given) and description; lists carry list_id, title, books count, voters, sponsored and top books; quotes carry quote_id, text, author, book title and likes. Goodreads search has no sort and no title or author field filter. Captured 2026-11-26: dune gave over 111k books, the first Dune by Frank Herbert. Goodreads retired its official API (no new developer keys since 2020). Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Search Lists

Listopia lists on Goodreads whose title matches, 20 a page: query, page, total_text, has_more and lists (position, list_id, title, URL, books count, voters, sponsored, top books with book_id, title, author, URL, cover, rating and ratings count). Captured 2026-11-26: fantasy gave over 9,332 lists, the first Best Books of the 20th Century. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).
