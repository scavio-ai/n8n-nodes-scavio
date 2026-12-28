# Extract (Any URL)

## Cancel Batch

Stop a queued or running batch. No further pages are fetched or billed; results so far stay available. Returns 409 if the batch already finished. Free.

## Cancel Crawl

Stop a queued or running crawl. No further pages are fetched or billed; results so far stay available. Returns 409 if the crawl already finished. Free.

## Extract Page

Read any URL and get it back as raw HTML, readability Markdown or plain text, alongside the format, mode and content_length it came back with. Mode sets the price: Normal and Advanced cost 1 credit, Ultra costs 2. Nothing is charged unless the extraction succeeds, so a dead link, bot wall or timeout is free.

## Get Batch Status

Progress (page counts, credits used, stopped_reason) and the page results in input order, paged with next_cursor. Results are kept for 3 days after the batch finishes. Free.

## Get Crawl Status

Progress (page counts, credits used, stopped_reason) and the page results, each with URL, depth, status and content, paged with next_cursor. Results are kept for 3 days after the crawl finishes. Free.

## Map Website

Give a site and get back its list of page URLs from its sitemaps and its start page, deduplicated, filtered by path and limited, with total_found and truncated. Pages disallowed by robots.txt are left out. 1 credit.

## Screenshot

Give any public URL and get back a screenshot of the page as a PNG, returned inline as a base64 data URI.

## Start Batch

Extract a list of URLs in one job, each returned like Extract Page. Invalid URLs are listed in the response and never billed. Returns a job ID; turn on Wait for Completion or use Get Batch Status for results. Billed per successful page at the Extract price for the mode: Normal 1 credit, Advanced 1, Ultra 2. Failed and skipped pages are free, and the job stops cleanly if your balance runs out.

## Start Crawl

Crawl a site from one URL: same-site pages are found and extracted breadth-first within your page, depth and path limits, each returned like Extract Page. Pages disallowed by robots.txt are skipped. Returns a job ID; turn on Wait for Completion or use Get Crawl Status for results. Billed per successful page at the Extract price for the mode: Normal 1 credit, Advanced 1, Ultra 2. Failed and skipped pages are free, and the job stops cleanly if your balance runs out.
