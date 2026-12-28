# Google Ads Transparency

## Find Advertisers

Start here. Resolves a brand name or domain to the advertiser ID that Search Ads and Get Creative are keyed by, returning advertiser rows with the verified name, verification country and total ad count as a range, plus domain rows. It is an autocomplete and does not paginate, roughly 20 rows per arm. Costs 1 credit.

## Search Ads

Every ad Google is running for one advertiser: the archived creative, the rich-media bundle, Google renderer link and dimensions, advertiser ID and name, format, first and last seen dates, days actually run, plus total_ads_min and total_ads_max. Cursor-paginated at up to 100 rows a page through next_cursor. Costs 1 credit per page.

## Get Creative

One creative in full and the only operation carrying its history: every size variation of the asset, the impression bucket, the per-region breakdown with first and last shown dates and a per-surface impression split inside each region, the format, Google category label and the funder disclosure on political ads. Impressions and reach are DSA-compelled and published only inside the EEA, so a US creative returns null for them. Costs 1 credit.

## Field notes

- **Advertiser ID**: Advertiser ID as returned by Find Advertisers. Its shape is checked before any fetch, so a typo costs no credits.
