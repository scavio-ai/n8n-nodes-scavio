# Batch API (Any Endpoint)

## Cancel

Stop a queued or running batch. Items not started are skipped and never billed; running items finish. Returns 409 if the batch already finished. Free.

## Create

Run many calls to any data endpoint as one background job: a list of requests, a matrix (every product at every store), or both. Each item costs what the single call costs; failed items are free. Items per batch: Free 25, PAYG 2,000, Hobby 1,000, Project 2,000, Bootstrap 5,000, Startup and above 10,000.

## Get Status

Live progress (succeeded, failed, skipped, queued, running, credits used) and the items in input order with each endpoint's full response, paged with next_cursor. Kept 7 days. Free.

## List

Your 50 most recent batches, newest first, without their items. Free.
