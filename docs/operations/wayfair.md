# Wayfair

## Get Category Products

One Wayfair category's products (48 per page) by category ID or URL, with the search sorts and filters. Returns category (ID, name, URL, breadcrumbs) and count, total (approximate), page, page_size, total_pages, sort, applied_filters, facets and items with sku, name, brand (ID, name), URL, image, price, sale_price, was_price, price_label, discount_percent, per_item_price, prices, badge, rating, review_count, stock_status, stock_text, open_box_price, option_counts and sponsored. Prices are in the market's currency, never converted. was_price is Wayfair's strikethrough price, which Wayfair's terms define as the manufacturer's suggested price or the highest price Wayfair offered or sold the item at in the past; the Sale label means a discount against a price in the previous 90 days. Wayfair shows no price history, so poll price, sale_price, was_price and badge to build one. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Product

One Wayfair product by SKU or product URL: price, sale_price, was_price, price_label, percent_off, badge, limited_time_deal, stock_status, max_quantity, options (choices with option_id; choices carry no price, so read each option with Option ID), dimensions, specifications, features, description, images, documents, returns, rating, review_count, rating_histogram, review_summary, review_aspects and the 5 reviews the page shows (no review paging). With a ZIP / postal code (United States and Canada only): delivery estimates. Prices are in the market's currency, never converted. was_price is Wayfair's strikethrough price, which Wayfair's terms define as the manufacturer's suggested price or the highest price Wayfair offered or sold the item at in the past; the Sale label means a discount against a price in the previous 90 days. Wayfair shows no price history, so poll price, sale_price, was_price and badge to build one. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Get Sale Events

The market's current Wayfair sale events (the Daily Sales list): event_id, slug, title, URL and image per event. Events are listed, not expanded: for sale, closeout or open-box products use Search Products or Get Category Products with On Sale Only, Closeout Only or Open Box Only. Failed calls are not charged; a not-found is charged. Costs 1 credit.

## Search Products

Search Wayfair products by keyword (30 per page). A keyword that matches a category returns that category's grid (48 per page) and says so in redirected_to. Returns query and count, total (approximate), page, page_size, total_pages, sort, applied_filters, facets and items with sku, name, brand (ID, name), URL, image, price, sale_price, was_price, price_label, discount_percent, per_item_price, prices, badge, rating, review_count, stock_status, stock_text, open_box_price, option_counts and sponsored. Prices are in the market's currency, never converted. was_price is Wayfair's strikethrough price, which Wayfair's terms define as the manufacturer's suggested price or the highest price Wayfair offered or sold the item at in the past; the Sale label means a discount against a price in the previous 90 days. Wayfair shows no price history, so poll price, sale_price, was_price and badge to build one. Failed calls are not charged; a not-found is charged. Costs 1 credit.
