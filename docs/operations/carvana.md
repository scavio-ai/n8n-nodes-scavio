# Carvana

## Get Lineup

One make's model lineup on Carvana (carvana.com, the US online used-car retailer): make, name, URL, summary, count and models with model (the name Search Vehicles takes), slug, URL, tagline, in_stock, body_types and image. Captured 2026-11-26: Toyota with 27 models, the 4Runner with 334 in stock. An unknown make is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Makes

Every make in the inventory of Carvana (carvana.com, the US online used-car retailer) with its in-stock count: count, total_in_stock, makes with make (the name Search Vehicles takes) and in_stock, and location. Captured 2026-11-26: 40 makes, 90664 vehicles in stock. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Model Year Guide

Carvana's research page for one model year, from Carvana (carvana.com, the US online used-car retailer): summary, generation, in_stock, owner rating, rating_count, star_counts, what changed that year, engine / transmission / drivetrain by trim, other specs, trims in stock, the owner reviews the page shows (no names), next year, FAQ and sources. Carvana says its owner ratings come from Strategic Vision owner surveys. Captured 2026-11-26: the 2021 Toyota RAV4 rated 4.3 from 1404 ratings, 149 in stock. An unknown year, make or model is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Trims

Carvana's trim guide for one model, from Carvana (carvana.com, the US online used-car retailer): summary, count and trim groups with trims, description, best_for, highlights, attributes, in_stock and image, plus FAQ and sources. Captured 2026-11-26: Toyota RAV4 in 7 trim groups. An unknown make or model is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Get Vehicle

One vehicle of Carvana (carvana.com, the US online used-car retailer) by vehicle ID or link: price, previous_price, price_updated_at, kbb_value, fair_market_value, msrp, market_adjustment, mileage, colours, powertrain, dimensions, warranty (factory terms and what remains), in-service date and miles, keys, prior use, recalls, AutoCheck accident flag, highlights (Carvana's labels with their CARFAX / AutoCheck basis text as given), the inspection checklist, imperfections with photos, features, packages, options, ai_summary (Carvana's AI-written text, labelled), hub, sale status and images. Captured 2026-11-26: a 2019 Ford F-150 XLT SuperCab at 21990 USD (previously 22590), KBB value 23600, 93232 miles, prior use Lease. Monthly payments, shipping, taxes, fees and delivery dates are not included. No VIN. An unknown or sold vehicle is a charged not-found. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Search Vehicles

Search the used-car inventory of Carvana (carvana.com, the US online used-car retailer) by make and model (names as Carvana writes them), 24 vehicles a page, with six sorts and Carvana's filters (model year, price, maximum mileage, trims, drive types, colours, body styles, fuel types, Carvana's tags, free shipping): total, total_pages, has_more, filters_applied, items with vehicle_id (what Get Vehicle takes), stock_number, URL, year, make, model, model_variant, trim, kbb_trim, colours, body_style, mileage, mpg, fuel_type, seats, horsepower, price, kbb_value (the Kelley Blue Book value Carvana shows next to the price), msrp, market_adjustment, previous_price, price_updated_at, shipping_cost (0 = free), tags (Carvana's labels such as Great Deal and New Price), purchase_pending, purchase_type, offering, remaining warranty and image, location (source, city, state, ZIP, delivery and pickup flags, miles to pickup, earliest delivery date) and, with Include Facets, facets. Inventory is national; the location changes shipping costs and delivery flags, not which vehicles exist. There is no ZIP targeting: set City (one of Carvana's own city pages), else the location is the one Carvana sets for the visit (location.source says which). Captured 2026-11-26: Ford F-150 from 2019 tagged Great Deal, lowest price first: 578 vehicles, a 2019 F-150 XLT at 21990 USD with 93232 miles next to a KBB value of 23600. An unknown make or model is a charged not-found that lists Carvana's names. Not available: ZIP targeting, keyword search, a minimum-mileage filter, new vehicles (Carvana lists used vehicles), delivery or shipping quotes for an address, monthly payments, taxes and fees, VINs, dealers (Carvana is the seller) and price trends. US only, prices in USD, before taxes, title, registration and fees. Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit (credits_used says what was charged).

## Field notes

- **Additional Options > Include Facets**: Whether to also return counts per filter value, the makes, and the make's models with their trims (still 1 credit)
