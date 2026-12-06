# n8n-nodes-scavio

This is an n8n community node. It lets you use [Scavio](https://scavio.dev?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) — a real-time structured-data API for search, AI assistant answers, retail, social, travel, real estate, jobs, app stores, software reviews, ad libraries, public company filings, and any URL — in your n8n workflows.

Scavio returns clean, structured JSON from 258 resources and 2,082 operations. Use it to power product research, price and review monitoring, AI agent retrieval, lead enrichment, competitive and ad intelligence, and content workflows.

[Installation](#installation) - [Operations](#operations) - [What changed in 0.13.0](#what-changed-in-0130) - [Per-resource notes](#per-resource-notes) - [Templates](#templates) - [Credentials](#credentials) - [Compatibility](#compatibility) - [Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

In n8n: **Settings -> Community Nodes -> Install** -> enter `n8n-nodes-scavio`.

## Operations

### Search, retail, and marketplaces

| Resource | Credits | Operations |
| --- | --- | --- |
| [Google](https://scavio.dev/docs/search-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search, Custom Search (CSE Format), AI Mode, Maps Search, Maps Place Details, Maps Reviews, Shopping Search, Shopping Product, Shopping Product Stores, Flights Search, Hotels Search, Hotels Detail, News Search, Trends, Trending Now |
| [ChatGPT](https://scavio.dev/docs/chatgpt-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 5 | Prompt |
| [Gemini](https://scavio.dev/docs/gemini-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 5 | Prompt |
| [Amazon](https://scavio.dev/docs/amazon-product?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Offers |
| [Walmart](https://scavio.dev/docs/walmart-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1, or 2 on walmart.com.mx or when targeting one store | Search Products, Get Product, Get Reviews, Get Category Products, Get Buy Box Offer, Get Seller, Get Seller Products, [Get Stores](https://scavio.dev/docs/walmart-stores?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| [eBay](https://scavio.dev/docs/ebay-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Listings, Get Listing, Get Seller Profile |
| [Target](https://scavio.dev/docs/target-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Product, Get Reviews, [Get Store Availability](https://scavio.dev/docs/target-availability?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| [Home Depot (US; Canada via Country)](https://scavio.dev/docs/home-depot-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2, Get Delivery Quote 4; 1 for Home Depot Canada | Search Products, Get Product, Get Reviews, Find Stores, Get Availability, Get Delivery Quote (US only); Canada only: Get Category Products, Get Categories, Get Store Stock, Get Store, Get Search Suggestions |
| [Costco](https://scavio.dev/docs/costco-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Search Products, Get Category Products, Get Deals and Find Clearance Items 2 in the United States; Get Warehouse Prices, Get Availability and Get Gas Prices scale with the number of warehouses; Get Products with Include Online Stock costs 1 per 5 lookups, Include Storefront Status adds 2 per item | Search Products, Get Category Products, Get Categories, Get Products, Get Warehouse Prices, Get Availability, Get Reviews, Get Warehouses, Get Gas Prices, Get Coupon Book, Get Deals, Find Clearance Items, Get Search Suggestions |
| [HEB](https://scavio.dev/docs/heb-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Products, Get Product, Get Stores |
| [Kroger, QFC, Fred Meyer and Jay C Food Stores](https://scavio.dev/docs/kroger-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Search Products and Get Product 2, Get Store Prices 3 | Search Products, Get Product, Get Store Prices, Find Stores, Get Category Products, Get Weekly Digital Deals, Get Coupons, Get Search Suggestions |
| [Publix](https://scavio.dev/docs/publix-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Category Products, Get Categories, Get Weekly Ad, Get Extra Savings, Get Coupons, Search Savings, Get Order Ahead Menu, Find Stores, Get Search Suggestions |
| [Meijer (US)](https://scavio.dev/docs/meijer-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Category Products, Get Categories, Get Deals, Find Stores, Get Store, Get Weekly Ad, Get Coupons, Get Reviews |
| [AliExpress](https://scavio.dev/aliexpress-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Product, Get Reviews, Get Seller, Get Seller Products |
| [METRO / Makro](https://scavio.dev/docs/metro-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Category Products, Get Categories, Get Deals, Get Stores, Get Store, Get Recommendations |
| [Ankorstore](https://scavio.dev/docs/ankorstore-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Search Products and Get Category Products 5 | Search Products, Get Product, Get Brand, Get Categories, Get Category Products |
| [Veepee Marketplace (France)](https://scavio.dev/docs/veepee-category?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Category Products, Get Categories, Get Product, Get Brand Products |
| [Alibaba.com](https://scavio.dev/docs/alibaba-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Search Suppliers, Get Supplier, Get Supplier Products, Get Category Products, Get Search Suggestions |
| [1688.com](https://scavio.dev/docs/1688-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Product Reviews |
| [Mercato](https://scavio.dev/docs/mercato-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Stores, Get Store, Get Store Products, Get Deals, Get Product, Get Product Across Stores, Get Categories, Get Store Reviews, Get Store Info, Get Delivery Slots |
| [Coles](https://scavio.dev/docs/coles-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Category Products, Get Categories, Get Specials, Get Brand Products, Get Store, Find Stores |
| [Woolworths Australia](https://scavio.dev/docs/woolworths-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Category Products and Get Specials 2; Get Store Stock 2 with a latitude and longitude, 3 with a postcode | Search Products, Get Product, Get Categories, Get Category Products, Get Specials, Get Search Suggestions, Find Stores, Get Store, Get Store Stock, Get Reviews |
| [Bunnings](https://scavio.dev/docs/bunnings-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 (Get Store Stock: 1 per store answered) | Search Products, Get Product, Get Store Stock, Get Category Products, Get Categories, Get Brand Products, Get Specials, Get Store, Find Stores, Get Reviews, Get Search Suggestions |
| [Tesco](https://scavio.dev/docs/tesco-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 in the UK, 1 in Ireland | Search Products, Get Product, Get Category Products, Get Categories, Get Offers, Get Offer Products, Find Stores |
| [Sainsbury's](https://scavio.dev/docs/sainsburys-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Reviews, Get Categories, Get Category Products, Get Offers, Find Stores, Get Store, Get Trending Searches |
| [Asda](https://scavio.dev/docs/asda-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Offers, Get Product, Get Categories, Find Stores, Get Store, Get Fuel Prices |
| [Marktplaats](https://scavio.dev/docs/marktplaats-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 (Get Seller Listings page 2 and later: up to 2) | Search Listings, Browse Subcategory, Get Listing, Get Seller, Get Seller Listings, Get Categories, Get Search Suggestions, Get Price Guide |
| [Cdiscount](https://scavio.dev/docs/cdiscount-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2; Get Offers 5 | Get Category Products, Get Offers, Get Product, Get Seller, Search Products |
| [OTTO](https://scavio.dev/docs/otto-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Product 2 | Get Categories, Get Category Products, Get Deals, Get Filters, Get Product, Get Reviews, Get Search Suggestions, Get Seller, Search Products |
| [MediaMarkt (Saturn, MediaWorld)](https://scavio.dev/docs/mediamarkt-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Spain 2 | Find Stores, Get Brand Products, Get Categories, Get Category Products, Get Deals, Get Product, Get Store, Search Products |
| [Fnac](https://scavio.dev/docs/fnac-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Reviews 2 | Find Stores, Get Categories, Get Category Products, Get Deals, Get Offers, Get Product, Get Reviews, Get Store Stock, Search Products |
| [Darty](https://scavio.dev/docs/darty-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Offers 2 | Find Stores, Get Categories, Get Category Products, Get Deals, Get Offers, Get Product, Get Reviews, Get Search Suggestions, Get Store, Get Store Stock, Search Products |
| [Currys](https://scavio.dev/docs/currys-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Search Products 2 | Find Stores, Get Categories, Get Category Products, Get Product, Get Reviews, Get Search Suggestions, Search Products |
| [PcComponentes](https://scavio.dev/docs/pccomponentes-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Brand Products, Get Categories, Get Category Products, Get Deals, Get Product, Get Reviews, Get Seller, Search Products |
| [Albert Heijn](https://scavio.dev/docs/albertheijn-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Find Stores, Get Bonus Group Products, Get Bonus Offers, Get Categories, Get Category Products, Get Product, Get Store, Search Products |
| [Jumbo Supermarkten](https://scavio.dev/docs/jumbo-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Find Stores, Get Categories, Get Category Products, Get Offer Products, Get Offers, Get Product, Get Store, Search Products |
| [JB Hi-Fi](https://scavio.dev/docs/jbhifi-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Store Stock by postcode and Get Reviews by SKU alone 2 | Find Stores, Get Brand Products, Get Catalogues, Get Categories, Get Category Products, Get Deals, Get Product, Get Reviews, Get Search Suggestions, Get Store Stock, Search Products |
| [El Corte Ingles](https://scavio.dev/docs/elcorteingles-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Find Stores, Get Brand Products, Get Categories, Get Category Products, Get Deals, Get Product, Get Reviews, Get Search Suggestions, Get Store Stock, Search Products |
| [Big W](https://scavio.dev/docs/bigw-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Product 2; Get Store Stock 2, 3 with a delivery postcode and no suburb | Find Stores, Get Brand Products, Get Categories, Get Category Products, Get Deals, Get Prices, Get Product, Get Search Suggestions, Get Store Stock, Search Products |
| [GOAT](https://scavio.dev/docs/goat-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Product 2; Get Countries 0 | Get Brands, Get Categories, Get Countries, Get Prices, Get Product, Get Recent Sales, Get Related Products, Search Products |
| [StockX](https://scavio.dev/docs/stockx-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2; Get Market by Size 4 with a URL key alone (2 with a style ID; +2 for a second page of sizes) | Get Brand Products, Get Category Products, Get Filters, Get Market by Size, Get Product, Search Products |
| [SSENSE](https://scavio.dev/docs/ssense-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Categories, Get Category Products, Get Designer Products, Get Designers, Get Product, Get Sale Products, Search Products |
| [Vestiaire Collective](https://scavio.dev/docs/vestiaire-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Category Listings by catalog path 2 | Get Brand Listings, Get Brands, Get Categories, Get Category Listings, Get Product, Get Search Suggestions, Get Seller, Get Seller Listings, Get Sold Listings, Search Listings |
| [eBid](https://scavio.dev/docs/ebid-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Find Stores, Get Categories, Get Ended Listings, Get Home Page Listings, Get Listing, Get Seller, Get Seller Feedback, Get Seller Listings, Get Store, Search Listings |
| [Bonanza](https://scavio.dev/docs/bonanza-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Listing with Include Description 2; Get Booth with Include Profile 2 | Get Booth, Get Categories, Get Category Listings, Get Deals, Get Filters, Get Listing, Get Search Suggestions, Get Seller Feedback, Get Sold Listings, Search Listings |
| [Discogs](https://scavio.dev/docs/discogs-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Artist, Get Label, Get Listing, Get Master Release, Get Release, Get Release Listings, Get Seller, Get Seller Feedback, Search Database, Search Marketplace |
| [Whatnot](https://scavio.dev/docs/whatnot-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Search Listings and Get Listing in a market other than United States 2 | Get Categories, Get Category Shows, Get Listing, Get Seller, Get Seller Reviews, Get Seller Shop, Get Show, Search Listings, Search Sellers, Search Shows |
| [Grailed](https://scavio.dev/docs/grailed-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Search Listings pages 6-10 2, 11-15 3, 16-20 4, 21-25 5; Get Seller Listings by Seller ID 2 | Get Categories, Get Category, Get Designer, Get Designers, Get Listing, Get Seller, Get Seller Listings, Get Seller Sales, Get Similar Listings, Search Listings |
| [Curtsy](https://scavio.dev/docs/curtsy-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Product with Include Comments 2 | Get Brand Listings, Get Brands, Get Categories, Get Category Listings, Get Closet, Get Collection, Get Product, Get Search Suggestions, Get Seller Reviews, Get Similar Listings, Get Trending Searches, Search Listings |
| [Reverb](https://scavio.dev/docs/reverb-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Listing 2 (1 for a sold or ended listing), Get Shop 2, Get Seller Feedback 2, Get Product Reviews by slug or URL 2 | Get Brands, Get Categories, Get Listing, Get Price Guide, Get Price Guide History, Get Price Guide Transactions, Get Product, Get Product Listings, Get Product Reviews, Get Search Suggestions, Get Seller Feedback, Get Shop, Get Shop Listings, Search Listings, Search Price Guide |
| [Shopify stores](https://scavio.dev/docs/shopify-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Collection Products, Get Collections, Get Product, Get Products, Get Recommendations, Get Search Suggestions, Get Store, Search Products |
| [Hot Topic + BoxLunch](https://scavio.dev/docs/hottopic-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Categories, Get Category, Get Product, Get Reviews, Get Search Suggestions, Get Store Stock, Get Stores, Search Products |
| [Spencer's + Spirit Halloween](https://scavio.dev/docs/spencers-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Categories, Get Category, Get Product, Get Reviews, Get Search Suggestions, Get Store Stock, Get Stores, Search Products |
| [Party City](https://scavio.dev/docs/partycity-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Collection Products, Get Collections, Get Deals, Get Product, Get Reviews, Get Search Suggestions, Get Store Pickup, Get Stores, Search Products |
| [Five Below](https://scavio.dev/docs/fivebelow-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Categories, Get Category, Get Product, Get Search Suggestions, Get Store, Get Store Stock, Get Stores, Search Products |
| [Family Dollar](https://scavio.dev/docs/familydollar-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Categories, Get Category, Get Coupons, Get Online Stock, Get Product, Get Reviews, Get Store, Get Store Stock, Get Stores, Get Weekly Ad, Search Products |
| [Office Depot](https://scavio.dev/docs/officedepot-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Category, Get Product, Get Reviews, Get Search Suggestions, Get Store, Search Products |
| [Quill](https://scavio.dev/docs/quill-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Category, Get Deals, Get Product, Get Reviews, Get Search Suggestions, Search Products |
| [T.J. Maxx](https://scavio.dev/docs/tjmaxx-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Categories, Get Category, Get Product, Get Store, Get Stores, Reveal Brand, Search Products |
| [IKEA](https://scavio.dev/docs/ikea-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 (Compare Prices by Country: 1 per market) | Search Products, Get Product, Get Reviews, Get Category Products, Get Categories, Get Deals, Get Search Suggestions, Find Stores, Get Store Stock, Get Items, Compare Prices by Country, Get As-Is Offers |
| [Wayfair](https://scavio.dev/docs/wayfair-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Category Products, Get Sale Events |
| [Ashley Furniture](https://scavio.dev/docs/ashley-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2; Search Products and Get Product 1 in Canada, the Philippines, Saudi Arabia and Turkey | Search Products, Get Product, Get Category Products, Get Deal Event Products, Find Stores, Get Store |
| [Maisons du Monde](https://scavio.dev/docs/maisonsdumonde-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Category Products, Get Deals, Get Reviews, Find Stores, Get Store, Get Store Stock, Get Seller |
| [Williams-Sonoma (Williams Sonoma, Pottery Barn, Pottery Barn Kids, Pottery Barn Teen, West Elm, Rejuvenation, Mark and Graham; US, Canada product)](https://scavio.dev/docs/williamssonoma-product?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Search Products and Get Category Products 5 | Get Product, Get Configurator, Get Delivery Estimate, Get Online Stock, Get Store Pickup, Find Stores, Get Floor Samples, Get Categories, Get Category Products, Search Products, Get Popular Searches, Get Reviews |
| [Bed Bath & Beyond (US)](https://scavio.dev/docs/bedbathbeyond-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Search, Get Category Products and deal lists 2 | Search, Get Category Products, Get Categories, Get Product, Get Delivery Estimate, Get Reviews, Get Questions, Get Stores, Get Deals |
| [Spec's](https://scavio.dev/docs/specs-product?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 5 | Search Products, Get Product, Find Stores |
| [Lowe's](https://scavio.dev/docs/lowes-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2; Get Reviews 1 | Search Products, Get Product, Find Stores, Get Reviews |
| [Ace Hardware (US)](https://scavio.dev/docs/acehardware-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Search Products 2 (3 on a category redirect); Get Product 2; Get Store Stock 1 per 5 stores (Nearby 6); Find Nearest Stores with details 1 per store lookup (25 stores 6) | Search Products, Get Product, Get Store Stock, Get Store, Find Nearest Stores, Get Category Products, Get Categories, Get Brand Products, Get Deals, Get Weekly Ad, Get Paint Colors |
| [Tractor Supply (US)](https://scavio.dev/docs/tractorsupply-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Product 2 on the first call for a store not yet looked up; Get Store Prices 1 per 5 lookups (25 new stores 11) | Search Products, Get Product, Get Store Prices, Get Store Stock, Get Fulfillment, Find Stores, Get Store, Get Category Products, Get Categories, Get Brand Products, Get Deals, Get Promotions |
| [Michaels (US, Canada)](https://scavio.dev/docs/michaels-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2; Get Category Products and Get Deals 4 with a /shop/ category | Search Products, Get Product, Get Store Stock, Get Store Inventory, Find Stores, Get Store, Get Category Products, Get Categories, Get Brand Products, Get Deals, Get Search Suggestions |
| [Nike (62 storefronts)](https://scavio.dev/docs/nike-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Category Products, Get Brand Products, Get Deals, Get Releases, Get Release, Get Reviews |
| [Staples (US; Canada search and product)](https://scavio.dev/docs/staples-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Category Products, Get Categories, Get Deals, Get Coupons, Get Store Stock, Find Stores, Get Store, Get Reviews, Get Questions, Get Trending Searches |
| [Sam's Club](https://scavio.dev/docs/samsclub-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2; Find Clubs 1 | Search Products, Get Product, Find Clubs, Get Instant Savings, Get Category Products, Get Reviews |
| [BJ's Wholesale Club (US)](https://scavio.dev/docs/bjs-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search, Get Product, Get Category Products, Get Categories, Get Reviews, Get Coupons, Get Clubs |
| [Canadian Tire](https://scavio.dev/docs/canadiantire-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Find Stores, Get Availability, Find Clearance Items, Get Deals |
| [SportChek (Canada)](https://scavio.dev/docs/sportchek-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get List Page, Get Product, Get Reviews, Get Search Suggestions, Get Store, Get Brands, Get Categories |
| [Mark's (Canada; French via L'Equipeur)](https://scavio.dev/docs/marks-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get List Page, Get Product, Get Questions, Get Search Suggestions, Get Store, Get Brands, Get Categories |
| [RONA (Canada)](https://scavio.dev/docs/rona-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | Get Store Prices, Get Categories, Find Stores and Get Store 1; Search Products and Get Deals 2 (3 with a Store ID; Search Products 2 more when RONA redirects the term); Get Product 3; Get Store Stock 3; Get Category Products 2 (3 with a Store ID), or 1 with a Family ID and a Store ID | Search Products, Get Product, Get Store Prices, Get Category Products, Get Categories, Find Stores, Get Store, Get Store Stock, Get Deals |
| [Dollar General](https://scavio.dev/docs/dollargeneral-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Find Stores, Get Deals, Get Coupons |
| [Dollar Tree (US; Canada store pages)](https://scavio.dev/docs/dollartree-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Find Stores 5 | Search Products, Get Product, Get Category Products, Get Categories, Get Brand Products, Get Deals, Get Store Stock, Find Stores, Get Store, Get Reviews |
| [Discount Tire (US)](https://scavio.dev/docs/discounttire-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Tires by Size, Get Vehicle Fitment, Get Tires for Vehicle, Get Product, Get Model, Get Store Stock, Find Stores, Get Store, Get Reviews, Get Store Reviews, Get Wheels, Browse Tire Models, Get Categories, Get Suggestions, Get Appointment Availability |
| [Vevor (13 storefronts)](https://scavio.dev/docs/vevor-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Prices Across Storefronts 3 | Search Products, Get Product, Get Shipping, Get Reviews, Get Questions, Get Search Suggestions, Get Categories, Get Category Products, Get Collection, Get Deals, Get Prices Across Storefronts |
| [Nellis Auction (6 US shopping locations)](https://scavio.dev/docs/nellis-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Lots, Get Lot, Get Locations, Get Categories |
| [EstateSales.net (US)](https://scavio.dev/docs/estatesales-sales?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Sales, Get Sale, Get Companies, Get Company, Search Sales and Items, Get Item |
| [Bring a Trailer](https://scavio.dev/docs/bringatrailer-results?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Auction Results, Get Price History, Get Listing, Get Live Auctions, Get Make, Get Model, Get Location, Get Suggestions |
| [Sephora (US; Canada via Country)](https://scavio.dev/docs/sephora-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Product and Get Offers 2 (the same for Canada) | Search Products, Get Category Products, Get Product; Canada only: Get Brand Products, Get Brands, Get Search Suggestions, Get Offers, Find Stores, Get Store |
| [Ulta Beauty](https://scavio.dev/docs/ulta-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Product, Get Store Availability |
| [Dermstore (US and Canada)](https://scavio.dev/docs/dermstore-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get List Page, Get Product, Get Suggestions, Get Offers, Get Brands, Get Categories |
| [Bath & Body Works (US and Canada)](https://scavio.dev/docs/bathandbodyworks-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Categories, Get Product, Get Promotions, Get Offers, Get Store Availability, Get Store, Get Stores, Get Reviews Summary |
| [Space NK (UK, Ireland, Netherlands, Australia)](https://scavio.dev/docs/spacenk-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 (listings with Fill All Products up to 5) | Search Products, Get Category Products, Get Brand Products, Get Brands, Get Product, Get Reviews, Get Suggestions, Get Stores, Get Offers |
| [Lookfantastic (10 country sites)](https://scavio.dev/docs/lookfantastic-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get List Page, Get Product, Get Suggestions, Get Offers, Get Brands, Get Categories |
| [Cult Beauty (UK and international)](https://scavio.dev/docs/cultbeauty-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get List Page, Get Product, Get Suggestions, Get Offers, Get Brands, Get Categories |
| [YesStyle (39 countries; reviews and suggestions 153)](https://scavio.dev/docs/yesstyle-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1-3 | Search Products, Get Category Products, Get Brand Products, Get Deals, Get Product, Get Reviews, Get Suggestions, Get Brands, Get Markets |
| [Notino (27 storefronts)](https://scavio.dev/docs/notino-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 (gb 2); paged lists 3 (gb 4) | Search Products, Get Product, Get Reviews, Get Category Products, Get Brand Products, Get Promo Products, Get Brands, Get Suggestions, Find Stores, Get Store |
| [Douglas (15 storefronts in Europe)](https://scavio.dev/docs/douglas-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 (Italy 2; Variant EANs +1 per variant) | Search Products, Get Category Products, Get Brand Products, Get Deals, Get Product, Find Stores, Get Store, Get Review Summary, Get Suggestions, Get Brands |
| [Boots (UK and Ireland)](https://scavio.dev/docs/boots-product?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 (2 when answered on a second attempt; 3 for two-step lookups) | Get Product, Get Store Stock, Find Stores, Get Store |
| [ALDI](https://scavio.dev/docs/aldi-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Find Stores |
| [Instacart (US; Canada in English or French, except Search Across Stores and Get Reviews)](https://scavio.dev/docs/instacart-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Search Products 3 (2 when the page fits in the first answer); Search Across Stores 3 up to 5 stores, 4 for 6 to 10 | Get Retailers, Search Products, Search Across Stores, Get Product, Compare Prices Across Stores, Get Categories, Get Category Products, Get Deals, Find Pickup Stores, Get Suggestions, Get Reviews |
| [PC Express (Canada: Real Canadian Superstore, No Frills, Loblaws, Zehrs, Fortinos, Valu-mart, Your Independent Grocer, Wholesale Club, Provigo, Maxi)](https://scavio.dev/docs/pcexpress-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Product 5 (1 when it answers from the search listing); Get Store 5 | Search Products, Get Category Products, Get Collection, Get Product, Find Stores, Get Store, Get Search Suggestions |
| [Micro Center](https://scavio.dev/docs/microcenter-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2; Get Stores 1 | Search Products, Get Product, Get Stores |
| [Walgreens](https://scavio.dev/docs/walgreens-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2; Get Store Stock 4 | Search Products, Get Product, Find Stores, Get Store Stock |
| [CVS](https://scavio.dev/docs/cvs-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 (Get Product 2) | Search Products, Get Product, Get Store Stock |
| [Whole Foods Market](https://scavio.dev/docs/wholefoods-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Deals, Get Product, Find Stores, Get Store, Get Sales Flyer |
| [Harbor Freight](https://scavio.dev/docs/harborfreight-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Find Clearance Items, Get Product, Get Prices, Find Stores, Get Availability, Get Reviews |
| [AutoZone (US; Brazil search, product and store stock; Mexico vehicles and stores)](https://scavio.dev/docs/autozone-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Brazil Search Products and Get Product 2; Get Store Stock (Brazil) 2 | Search Products, Get Product, Get Category Products, Get Brand Products, Get Vehicles, Get Reviews, Find Stores, Get Store, Get Categories, Get Clearance, Get Rebates, Get Store Stock (Brazil) |
| [O'Reilly Auto Parts (US; Mexico store directory on Find Stores and Get Store)](https://scavio.dev/docs/oreilly-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2; Get Product by line code and part number 4; Cross-Reference Part Number 2 / 4 / 6 by inputs; Get Brand Products brand index 4; Get Store Stock and Find Stores by ZIP 4; Get Deals 4 | Search Products, Cross-Reference Part Number, Get Product, Get Vehicles, Get Compatibility, Get Category Products, Get Categories, Get Brand Products, Get Store Stock, Find Stores, Get Store, Get Suggestions, Get Rebates, Get Deals |
| [RockAuto (US catalog, 15 currencies)](https://scavio.dev/docs/rockauto-vehicles?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Vehicles, Get Vehicle Categories, Get Vehicle Parts, Search Part Number, Get Brand Parts, Get Brands, Get Part, Get Suggestions, Resolve Vehicle, Get Tools Catalog, Get Promotions |
| [Cars.com (US)](https://scavio.dev/docs/carscom-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Listings, Get Listing, Get Dealer, Get Dealer Inventory, Get Dealer Reviews, Get Model Reviews, Find Dealers, Get Research |
| [Autotrader (US)](https://scavio.dev/docs/autotrader-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Listings, Get Listing, Find Dealers, Get Dealer, Get Make Models |
| [CarGurus (US, Canada, UK; Spanish and French pages)](https://scavio.dev/docs/cargurus-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Listings, Get Dealer, Find Dealers, Get Price Trends, Get Research Page, Get Expert Reviews, Get Makes, Get Models |
| [CarMax (US)](https://scavio.dev/docs/carmax-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Cars, Get Listing, Get Photos, Get Stores, Get Store, Get Store Inventory, Get Reviews, Get Review Summary, Get Suggestions, Get Makes, Get Models, Get Car Value |
| [Carvana (US)](https://scavio.dev/docs/carvana-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Vehicles, Get Vehicle, Get Model Year Guide, Get Trims, Get Lineup, Get Makes |
| [TrueCar (US)](https://scavio.dev/docs/truecar-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Vehicles, Get Listing, Get Model Overview, Get Owner Reviews, Get Dealer, Get Dealer Inventory, Get Suggestions, Get Makes, Get Models |
| [Edmunds (US)](https://scavio.dev/docs/edmunds-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Listings, Get Listing, Get Consumer Reviews, Get Dealer, Get Model, Get MSRP and Price, Get Appraisal Values, Get Makes and Models |
| [Kelley Blue Book (US)](https://scavio.dev/docs/kbb-car-value?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 (Get Car Value with ZIP Code 2, up to 6; deeper Get Reviews pages 1 or 5) | Get Car Value, Get Model Year, Search Cars for Sale, Get Listing, Get Reviews, Find Dealers, Get Dealer, Get Makes and Models |
| [PetSmart](https://scavio.dev/docs/petsmart-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Find Stores, Get Store Stock, Get Availability, Get Deals |
| [Petco](https://scavio.dev/docs/petco-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Product, Find Stores, Get Store Inventory |
| [iHerb](https://scavio.dev/docs/iherb-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Products, Get Product, Get Prices, Get Reviews |
| [Chewy](https://scavio.dev/docs/chewy-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 10 | Search Products, Get Product |
| [Menards](https://scavio.dev/docs/menards-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | Search Products 2; Get Product 1, 2 with a Store ID; Find Stores 1 | Search Products, Get Product, Find Stores |
| [Nordstrom](https://scavio.dev/docs/nordstrom-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 5; Get Availability and Get Reviews 10 | Search Products, Get Product, Get Reviews, Get Category Products, Get Brand Products, Find Stores, Get Availability, Get Search Suggestions |
| [Nordstrom Rack](https://scavio.dev/docs/nordstromrack-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 5; Get Availability and Get Reviews 10 | Search Products, Get Product, Get Reviews, Get Category Products, Get Brand Products, Find Stores, Get Availability, Get Search Suggestions |
| [Best Buy (US; Canada via Country)](https://scavio.dev/docs/bestbuy-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2; Get Category Products 3 on a pcmcat page; Get Deal of the Day 3; Find Stores and Get Search Suggestions 1; 1 for Best Buy Canada | Search Products, Get Product, Get Reviews, Get Category Products, Get Deal of the Day, Find Stores, Get Availability, Get Search Suggestions, Get Prices; Canada only: Get Questions |
| [Newegg (US, Canada and 9 Global storefronts)](https://scavio.dev/docs/newegg-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Products, Get Category Products, Get Categories, Get Product, Get Offers, Get Reviews, Get Deals, Get Seller, Get Seller Products, Get Search Suggestions |
| [TCGplayer](https://scavio.dev/docs/tcgplayer-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Listings, Get Price History, Get Recent Sales, Get Games, Get Sets, Get Price Guide, Get Search Suggestions, Get Trending Searches, Get Seller, Get Seller Feedback, Get Seller Products |
| [Nintendo eShop (46 countries)](https://scavio.dev/docs/nintendo-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Games, Get Product, Get Prices, Get Deals, Get Releases, Get DLC |
| [H&M (47 countries)](https://scavio.dev/docs/hm-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Product 2 | Search Products, Get Product, Get Stock, Find Stores, Get Category Products, Get Deals, Get New Arrivals, Get Search Suggestions, Get Production Info |
| [Zara (102 storefronts)](https://scavio.dev/docs/zara-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2; Get Product 2 to 6; Get Store Stock 4 by a point; Get Deals and Get New Arrivals 4; Get Prices by Country 2 per country; Get Search Suggestions 4 with the English fallback; China 1 | Search Products, Get Product, Get Materials, Get Stock, Find Stores, Get Store Stock, Get Categories, Get Category Products, Get Deals, Get New Arrivals, Get Prices by Country, Get Search Suggestions |
| [Uniqlo (41 countries)](https://scavio.dev/docs/uniqlo-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Store Stock 2 by product ID + colour + size; Get Prices by Country 1 per country | Search Products, Get Product, Get Stock, Get Store Stock, Find Stores, Get Reviews, Get Search Suggestions, Get Category Products, Get Deals, Get New Arrivals, Get Categories, Get Prices by Country |
| [ASOS (235 countries)](https://scavio.dev/docs/asos-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Stock, Get Reviews, Get Search Suggestions, Get Category Products, Get Categories, Get Brands, Get Deals, Get New Arrivals, Get Markets |
| [Fashion Nova (104 countries)](https://scavio.dev/docs/fashionnova-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Collection Products, Get Categories, Get Search Suggestions, Get Reviews, Get Similar Products (US) |
| [Gap Inc. (Gap, Old Navy, Banana Republic, Athleta, Gap Factory, BR Factory; US and Canada, English and French)](https://scavio.dev/docs/gap-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Categories, Get Product, Get Prices, Get Stores, Get Store, Get Store Stock, Get Search Suggestions, Get Trending Searches, Get Deals |
| [Zappos (US; 6pm via Site)](https://scavio.dev/docs/zappos-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Reviews, Get Questions, Get Lowest Prices, Get Categories, Get Search Suggestions |
| [Macy's](https://scavio.dev/docs/macys-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Reviews, Get Category Products, Get Brand Products, Get Deals, Find Stores, Get Store Availability, Get Search Suggestions |
| [Saks Fifth Avenue](https://scavio.dev/docs/saks-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Products, Get Product, Get Category Products, Get Brand Products, Get Deals, Find Stores, Get Store Availability, Get Search Suggestions, Get Designers |
| [Kohl's](https://scavio.dev/docs/kohls-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2; Find Stores 1 | Search Products, Get Product, Get Category Products, Get Brand Products, Get Deals, Find Stores, Get Store Availability, Get Search Suggestions, Get Coupon Codes |
| [JCPenney](https://scavio.dev/docs/jcpenney-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Reviews, Get Questions, Get Category Products, Get Brand Products, Get Deals, Find Stores, Get Store Availability, Get Search Suggestions, Get Coupon Codes |
| [Dick's Sporting Goods](https://scavio.dev/docs/dicks-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Product and Get Reviews 2 | Search Products, Get Product, Get Products Summary, Get Reviews, Get Category Products, Get Brand Products, Get Deals, Get Store Availability, Get Search Suggestions |
| [Foot Locker (13 storefronts)](https://scavio.dev/docs/footlocker-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Category Products, Get Brand Products, Get Deals, Get Release Calendar, Find Stores, Get Store Availability, Get Reviews, Get Questions |
| [Fanatics merchandise (8 storefronts + 4 US league stores)](https://scavio.dev/docs/fanatics-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Browse Listing, Get Deals, Get Reviews |
| [Academy Sports + Outdoors (US)](https://scavio.dev/docs/academy-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Store Availability, Find Stores, Get Store Details, Get Category Products, Get Categories, Get Deals, Get Search Suggestions |
| [REI (US)](https://scavio.dev/docs/rei-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Products, Get Category Products, Get Deals, Get Product, Get Reviews, Get Store Stock, Find Stores, Get Store Details, Get Search Suggestions |
| [QVC + HSN (QVC US, UK, DE, IT, JP; HSN US)](https://scavio.dev/docs/qvc-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Products, Get Today's Special, Get On Air Now, Get Program Guide, Get Recently Aired Items, Get Category Products, Get Search Suggestions, Get Reviews |
| [Barnes & Noble (US)](https://scavio.dev/docs/barnesandnoble-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search, Get Product, Get Store Availability, Get Stores, Get Store, Get Suggestions, Get Bestsellers, Get Category Products, Get Categories, Get Deals |
| [Belk (US)](https://scavio.dev/docs/belk-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2; Get Product 2 or 4, Get Variant 2 or 4, Get Store Availability 1 to 11 | Search, Get Category Products, Get Deals, Get Categories, Get Product, Get Variant, Get Store Availability, Get Stores, Get Store, Get Reviews |
| [Abercrombie & Fitch (Abercrombie & Fitch, abercrombie kids, YPB, Hollister, Gilly Hicks; 16 storefronts)](https://scavio.dev/docs/abercrombie-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Reviews 2 without a product URL | Search Products, Get Product, Get Store Stock, Get Stores, Get Store, Get Category Products, Get Categories, Get Promotions, Get Reviews, Get Search Suggestions |
| [L.L.Bean (US, Canada, 12 international countries)](https://scavio.dev/docs/llbean-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search, Get Category Products, Get Categories, Get Product, Get Store Stock, Get Stores, Get Reviews, Get Review Summary, Get Delivery Estimate, Get Search Suggestions, Get Deals |
| [Sweetwater (US)](https://scavio.dev/docs/sweetwater-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Product, Get Serial Units, Get Reviews, Get Deals |
| [Argos (UK)](https://scavio.dev/docs/argos-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Products, Get Product, Get Store Stock, Get Stores, Get Reviews, Get Questions, Get Categories, Get Category Products, Get Deals, Get Search Suggestions |
| [Media Expert (Poland)](https://scavio.dev/docs/mediaexpert-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 to 3, actual cost: Get Store Stock and Get Categories 2; Search Products 3 (1 when Media Expert answers with a full category page); Get Category Products, Get Brand Products, Get Outlet, Get Marketplace Seller and a promotion list's products 1 unsorted, 3 sorted or lazily loaded; the rest 1 | Search Products, Get Product, Get Store Stock, Get Stores, Get Reviews, Get Category Products, Get Categories, Get Brands, Get Brand Products, Get Promotions, Get Outlet, Get Marketplace Seller, Get Search Suggestions |
| [Action (19 storefronts in 16 countries)](https://scavio.dev/docs/action-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Products by Article Number, Get Weekly Deals, Get Category Products, Get Categories, Get Brand Products, Get Own Brands, Get New Arrivals, Get Collection Products, Get Search Suggestions, Find Stores, Get Store, Get Reviews, Search Webshop, Get Webshop Product |
| [HEMA (Netherlands, Belgium, France, Germany; stores also Luxembourg and Austria)](https://scavio.dev/docs/hema-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Category Products, Get Categories, Get New Arrivals, Get Sale Products, Get Weekly Offers, Get Campaign Products, Get Search Suggestions, Get Store Stock, Find Stores, Get Store, Get Reviews |
| [Carrefour (France; search and product also Argentina, Romania, Belgium)](https://scavio.dev/docs/carrefour-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Search Products and Get Product 2 on Belgium | Search Products, Get Product, Get Reviews, Get Category Products, Get Promotions, Get Search Suggestions, Find Stores, Get Store Availability, Get Store |
| [Allegro (Poland, Czechia, Slovakia, Hungary)](https://scavio.dev/docs/allegro-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Offers, Get Offer, Get Product, Get Product Offers, Get Seller Offers, Get Seller Feedback, Get Category Offers |
| [bol.com (Netherlands and Belgium)](https://scavio.dev/docs/bolcom-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2; Get Product by EAN 4 | Search Products, Get Product, Get Offers, Get Seller, Get Seller Products, Get Category Products, Get Brand Products, Get Deals, Get Campaign Products |
| [OLX Europe (Poland, Romania, Portugal, Bulgaria, Ukraine, Kazakhstan, Uzbekistan)](https://scavio.dev/docs/olx-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Ads, Get Ad, Get Seller, Get Seller Ads, Get Category Filters, Get Categories, Search Locations, Get Search Suggestions, Get Similar Ads |
| [Trendyol (Turkey plus 34 international storefronts)](https://scavio.dev/docs/trendyol-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Category Products, Get Brand Products, Get Reviews, Get Questions, Get Seller, Get Deals, Get Coupons, Get Rankings, Get Search Suggestions, Get Delivery Estimate |
| [Vinted (27 country sites)](https://scavio.dev/docs/vinted-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Listings, Get Product, Get Seller, Get Seller Listings, Get Seller Feedback, Find Brands, Get Search Suggestions, Get Filter Options, Get Categories |
| [Mercari (US and Japan)](https://scavio.dev/docs/mercari-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Listings, Get Item, Get Category Listings, Get Categories, Get Brands, Get Brand Listings, Get Deals (US), Get Trending (US), Get Seller (Japan), Get Seller Reviews (Japan), Get Shop (Japan) |
| [Depop (9 markets)](https://scavio.dev/docs/depop-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Search Listings, Get Category Listings, Get Brand Listings and Get Explore Page 5 on New Zealand; Get Product 2 outside the US, 6 on New Zealand | Search Listings, Get Product, Get Category Listings, Get Brand Listings, Get Explore Page, Get Search Suggestions, Get Shop, Get Shop Listings, Get Shop Sold Listings, Get Shop Reviews, Search Shops, Get Categories, Get Brands, Get Similar Listings (US) |
| [Poshmark (US and Canada)](https://scavio.dev/docs/poshmark-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Listings, Get Sold Listings, Get Listing, Get Category Listings, Get Brand Listings, Get Closet, Get Closet Listings, Get Love Notes, Search Closets, Get Categories, Get Top Brands, Get Search Suggestions, Get Parties, Get Party Listings, Get Similar Listings |
| [OfferUp (US)](https://scavio.dev/docs/offerup-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Listing 1, or 2 when the listing needs a second, costlier fetch | Search Listings, Get Listing, Get Category Listings, Get Categories, Get Seller |
| [thredUP (US store)](https://scavio.dev/docs/thredup-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Items, Get Sold Listings, Get Item, Get Category Listings, Get Brand Listings, Get Deals, Get Rescue Boxes, Get Categories, Get Brands, Get Search Suggestions, Get Trending Searches, Get Similar Items |
| [Mercado Libre (MX, BR, AR, CO)](https://scavio.dev/docs/mercadolibre-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2; Get Reviews 1 | Search Listings, Get Product, Get Reviews, Get Questions, Get Best Sellers |
| [KaBuM! (Brazil)](https://scavio.dev/docs/kabum-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Categories, Get Product, Get Shipping Quote, Get Reviews, Get Offers |
| [Magazine Luiza (Magalu; Brazil)](https://scavio.dev/docs/magalu-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Products, Get Category Products, Get Deals, Get Product, Get Reviews, Get Search Suggestions, Get Stores, Get Store |
| [Casas Bahia (with Extra and Ponto; Brazil)](https://scavio.dev/docs/casasbahia-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Products, Get Category Products, Get Product, Get Categories |
| [Buscape + Zoom (Brazil)](https://scavio.dev/docs/buscape-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search, Get Category Products, Get Categories, Get Product, Get Offers, Get Price History, Get Lowest Price, Get Deals, Get Deal Landing, Get Store, Get Suggestions, Get Shipping Estimate |
| [Drogasil + Droga Raia (Brazil)](https://scavio.dev/docs/rdsaude-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Categories, Get Product, Get Prices, Get Store Availability, Get Stores, Search Stores, Get Reviews, Get Deals, Get Suggestions |
| [Reclame Aqui (Brazil)](https://scavio.dev/docs/reclameaqui-company-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Company Complaints by shortname 2 (3 when the search misses) | Search Companies, Get Company, Get Company Complaints, Get Complaint, Search Complaints, Get Rankings, Get Segments, Get Segment Ranking |
| [Leroy Merlin (Brazil, Italy, Spain, Portugal, Poland, Romania, France)](https://scavio.dev/docs/leroymerlin-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | Actual cost per market: Brazil 1; Italy 1 (Get Product and Get Category Products 2); Romania 1; Spain, Portugal and Poland 2; France 5 | Search, Get Category Products, Get Offers, Get Product, Get Store Stock, Get Stores, Get Store, Get Reviews, Get Shipping Quote, Get Address for CEP, Get Regions, Get Categories, Get Suggestions |
| [Natura (Brazil, Argentina, Chile, Colombia, Mexico, Peru)](https://scavio.dev/docs/natura-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Categories, Get Product, Get Search Suggestions, Get Stores, Get Deals |
| [O Boticario + Eudora (Brazil)](https://scavio.dev/docs/boticario-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; page operations 2 when the page needs a second route; Get Prices 1 per 5 SKUs | Search Products, Get Category Products, Get Categories, Get Deals, Get Promotion Conditions, Get Product, Get Prices, Get Reviews, Get Stores, Get Delivery and Pickup, Get Search Suggestions |
| [Centauro (Brazil)](https://scavio.dev/docs/centauro-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Deals, Get Product, Get Freight and Pickup, Get Stores, Get Search Suggestions |
| [Enjoei (Brazil)](https://scavio.dev/docs/enjoei-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Listings, Get Category Listings, Get Categories, Get Product, Get Shop, Get Shop Listings, Get Shop Sold Listings, Get Shop Reviews, Get Search Suggestions |
| [Atacadao (Brazil)](https://scavio.dev/docs/atacadao-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Product, Get Stores Near, Get Stores, Get Store, Get Flyers, Get Facets, Get Search Suggestions, Get Categories |
| [Carrefour Brasil (Brazil)](https://scavio.dev/docs/carrefourbr-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Collection Products, Get Product, Get Delivery Options, Get Stores, Get Search Suggestions, Get Coupons, Get Categories |
| [Terabyteshop (Brazil)](https://scavio.dev/docs/terabyte-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Reviews, Get Category Products, Get Brand Products, Get Deals, Get Coupons, Get Trending Searches, Get PC Builder |
| [Cobasi (Brazil)](https://scavio.dev/docs/cobasi-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Brand Products, Get Deals, Get Product, Get Reviews, Get Questions, Get Pickup and Delivery, Get Search Suggestions, Get Stores, Get Store |
| [Netshoes (Brazil)](https://scavio.dev/docs/netshoes-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get List Products, Get Product, Get Offers, Get Online Stock, Get Shipping, Get Reviews, Get Questions, Get Daily Deal, Get Seller, Get Popular Searches |
| [Estante Virtual (Brazil)](https://scavio.dev/docs/estantevirtual-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Get Copies with Include Sellers ceil((1 + copies) / 5) | Search Books, Get Book by ISBN, Get Book, Get Copies, Get Copy, Get Shipping, Get Seller, Get Seller Books, Get Seller Reviews, Get Sellers, Get Category Books, Get List Books |
| [C&A Brasil (Brazil)](https://scavio.dev/docs/cea-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Brand Products, Get Deals, Get Facets, Get Search Suggestions, Get Categories, Get Product, Get Reviews, Get Shipping, Get Pickup Points |
| [Lojas Renner (Brazil)](https://scavio.dev/docs/renner-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Deals, Get Product, Get Reviews, Get SKU Price, Get Stores |
| [Pichau (Brazil)](https://scavio.dev/docs/pichau-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Brand Products, Get Deals, Get Product, Get Product Live, Get Reviews, Get Installments, Get Coupons, Get Categories, Get Search Suggestions |
| [Dafiti (Brazil)](https://scavio.dev/docs/dafiti-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Brand Products, Get Deals, Get Product, Get Reviews, Get Sizes and Stock |
| [Riachuelo (Brazil)](https://scavio.dev/docs/riachuelo-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Deals, Get Product |
| [Petz (Brazil)](https://scavio.dev/docs/petz-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Brand Products, Get Deals, Get Product, Get Stores, Get Store |
| [Global Industrial (US and Canada)](https://scavio.dev/docs/globalindustrial-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Brand Products, Get Product, Get Clearance |
| [MSC Industrial Supply (US)](https://scavio.dev/docs/msc-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Product, Get Clearance, Get Locations |
| [Zoro (US)](https://scavio.dev/docs/zoro-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Brand Products, Get Product, Get Availability, Get Reviews |
| [B-Stock](https://scavio.dev/docs/bstock-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Lots, Get Lot, Get Storefronts, Get Filters |
| [McMaster-Carr (US)](https://scavio.dev/docs/mcmaster-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Product, Get Categories |
| [Sally Beauty and CosmoProf (US and Canada)](https://scavio.dev/docs/sallybeauty-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category Products, Get Clearance, Get Product, Get Stores, Get Store Stock, Get Suggestions, Get Brands, Get Reviews |
| [Liquidation.com (US)](https://scavio.dev/docs/liquidation-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Lots, Get Lot, Get Manifest, Get Closed Auctions |
| [Ferguson (US)](https://scavio.dev/docs/ferguson-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | Search and category 2, product 4 (2 when no price is shown) | Search Products, Get Category Products, Get Product |
| [SupplyHouse.com (US)](https://scavio.dev/docs/supplyhouse-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Category, Get Brand Products, Get Product, Get Reviews, Get Questions, Get Categories |
| [DigiKey (US, CA, DE)](https://scavio.dev/docs/digikey-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 (Get Product by DigiKey part number 4) | Search Parts, Get Product, Get Categories |
| [Mouser Electronics (US, UK)](https://scavio.dev/docs/mouser-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Parts, Get Product, Get Categories, Get Manufacturer |
| [RS Components (UK, DE, AU)](https://scavio.dev/docs/rscomponents-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Products, Get Product, Get Category, Get Brand Products |
| [Rakuten (US, UK and Canada; French pages)](https://scavio.dev/docs/rakuten-stores?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Stores, Get Store, Get Store Coupons, Get Rates, Search, Get Suggestions, Get Category Stores, Get Deals, Get In-Store Offers |

### Social and video

| Resource | Credits | Operations |
| --- | --- | --- |
| [YouTube](https://scavio.dev/docs/youtube-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1; Search and Search Shorts 2, Get Streams 3, Get Transcript 5 | Search, Search Shorts, Search Channels, Get Suggestions, Get Video, Get Metadata, Get Comments, Get Comment Replies, Get Transcript, Get Related, Get Channel, Get Channel Videos, Get Channel Shorts, Get Channel Community, Resolve Channel, Get Streams, Get Community Post, Get Community Post Comments |
| [Reddit](https://scavio.dev/docs/reddit-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Posts, Get Search Suggestions, Get Post, Get Post Comments, Get Comment Replies, Get Subreddit, Get Subreddit Posts, Get User, Get User Posts, Get User Comments, Get Popular, Get Trending, Search Comments, Search Subreddits |
| [TikTok](https://scavio.dev/docs/tiktok-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Profile, Get User Posts, Get Video, Get Video Comments, Get Comment Replies, Search Videos, Search Users, Get Hashtag, Get Hashtag Videos, Get User Followers, Get User Followings, Get Trending Searches, Get Trending Videos, Get Search Suggestions, Get Music, Get Music Videos, Search Music, Get Music Chart, Get Similar Creators, Get User Playlists, Get Playlist Videos, Get User Live Status, Get User Region |
| [TikTok Shop](https://scavio.dev/docs/tiktok-shop-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Products, Get Search Suggestions, Get Product, Get Product Reviews, Get Categories, Get Category Products, Get Shop Products, Resolve URL |
| [Instagram](https://scavio.dev/docs/instagram-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1-2: Get Profile, Get User Reels, Get User Tagged and Get Music Posts 1, the rest 2 | Get Profile, Get User Posts, Get User Reels, Get User Tagged, Get User Stories, Get User Highlights, Get Highlight Stories, Get Similar Accounts, Get Post, Get Post Comments, Get Comment Replies, Get Post Likers, Search Users, Search Hashtags, Search Reels, Search Music, Get Music Posts, Search Locations, Get User Followers, Get User Followings |
| [X](https://scavio.dev/docs/x-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search, Get Tweet, Get Tweet Comments, Get Tweet Retweeters, Get User, Get User Tweets, Get User Replies, Get User Media, Get User Followers, Get User Followings, Get Trending, Search Communities, Get Community, Get Community Tweets |
| [LinkedIn](https://scavio.dev/docs/linkedin-person?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1, 10, or 30 by operation | Get Person, Get Person About, Get Person Posts, Get Company, Get Company Posts, Search Jobs, Get Job, Get Post, Get Post Comments |
| [Threads](https://scavio.dev/docs/threads-profile?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 by user ID, 4 by username | Get Profile, Get User Posts, Get User Replies, Get Post, Get Post Comments, Search Users |
| [Kuaishou (China)](https://scavio.dev/docs/kuaishou-profile?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1, 2, 10, or 40 by operation | Get Profile, Get User Posts, Get User Live Status, Resolve Share Link, Get Video, Get Video Comments, Get Comment Replies, Get Videos Batch, Search All, Search Videos, Search Users, Search Live Streams, Get Tag Feed, Get Trending |

### Real estate and travel

| Resource | Credits | Operations |
| --- | --- | --- |
| [Zillow](https://scavio.dev/docs/zillow-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Listings, Get Property, Get Agent Reviews |
| [Redfin](https://scavio.dev/docs/redfin-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Listings, Get Property, Get Market Stats |
| [Realtor.com](https://scavio.dev/docs/realtor-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Listings, Get Property, Get Location Suggestions, Get Market Stats, Search Agents, Get Agent Profile |
| [Rightmove (UK)](https://scavio.dev/docs/rightmove-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Look Up Locations, Search Listings, Get Property, Get Sold Prices, Get Sold Property, Search Agents, Get Agent Branch |
| [Rent.com (US; Apartment Guide via Site)](https://scavio.dev/docs/rentcom-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Rentals, Get Listing, Get Building, Get Rent Trends, Get Suggestions, Get Cities |
| [Trulia (US; Spanish rental pages)](https://scavio.dev/docs/trulia-neighborhood?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Neighborhood, Search Homes, Get Property, Get School, Get Suggestions |
| [StreetEasy (NYC and North NJ)](https://scavio.dev/docs/streeteasy-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Listings, Get Listing, Get Building, Get Buildings, Get Market Data |
| [RentCafe (US and Canada; French pages)](https://scavio.dev/docs/rentcafe-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Rentals, Get Property, Get Floor Plan Units, Get Reviews, Get Suggestions, Get Rent Trends |
| [Movoto (US)](https://scavio.dev/docs/movoto-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Homes, Get Property, Get Market Trends, Get Suggestions, Get School |
| [HotPads (US rentals)](https://scavio.dev/docs/hotpads-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Rentals, Get Listing, Get Costs and Fees, Get Price History, Get Suggestions |
| [Apartment List (US)](https://scavio.dev/docs/apartmentlist-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Rentals, Get Listing, Get Rent Report, Get Market Summary, Get Review Summaries, Get Suggestions |
| [Compass (US)](https://scavio.dev/docs/compass-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Listings, Get Listing, Get Suggestions |
| [AffordableHousing.com (US)](https://scavio.dev/docs/affordablehousing-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 (Search Listings and Get Suggestions 2) | Search Listings, Get Listing, Get Suggestions, Get Waiting Lists, Get Housing Authority, Get Housing Authorities |
| [Lennar (US new homes)](https://scavio.dev/docs/lennar-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search, Get Community, Get Plan, Get Home, Get Master-Planned Community, Get Markets, Get Market, Get Suggestions, Resolve Link, Get Promotions, Get Payment Estimate |
| [Extra Space Storage (US)](https://scavio.dev/docs/extraspace-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Facilities, Get Facility, Get Reviews, Get City Prices, Get Locations |
| [Public Storage (US and Canada; French pages)](https://scavio.dev/docs/publicstorage-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Facilities, Get Facility, Get Reviews |
| [U-Haul (US and Canada; English, Spanish, French)](https://scavio.dev/docs/uhaul-truck-quote?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Get Truck Quote, Find Locations, Get Location, Search Storage, Get Storage Facility, Get Reviews, Get Suggestions, Get Moving Supplies |
| [Booking.com](https://scavio.dev/docs/booking-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Properties, Get Hotel, Get Hotel Reviews |
| [Airbnb](https://scavio.dev/docs/airbnb-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Stays, Get Listing, Get Reviews |
| [Vrbo (20 market-languages)](https://scavio.dev/docs/vrbo-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 (Search Properties 2 per attempt, 2-8) | Search Properties, Get Property, Get Suggestions |
| [Expedia (50 market-languages)](https://scavio.dev/docs/expedia-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 (1 on some New Zealand, Korea and Indonesia pages) | Search Properties, Get Property, Get Price Calendar, Get Suggestions |
| [Tripadvisor](https://scavio.dev/docs/tripadvisor-locations?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Resolve Location IDs, Search Locations, Get Location, Get Reviews |

### Local, jobs, and employers

| Resource | Credits | Operations |
| --- | --- | --- |
| [Yelp](https://scavio.dev/docs/yelp-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Businesses, Get Business, Get Reviews |
| [Indeed](https://scavio.dev/docs/indeed-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Jobs, Get Job, Get Company, Get Company Reviews |
| [Glassdoor](https://scavio.dev/docs/glassdoor-companies?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) || 2 | Search Companies, Get Company Profile, Get Reviews, Get Salaries |
| [Company (Enrich)](https://scavio.dev/docs/company-enrich?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 10 from a website, 20 from a place ID; 1 when the listing has no readable website; unreachable sites free | Enrich |

### App stores, software, and business reviews

| Resource | Credits | Operations |
| --- | --- | --- |
| [Apple App Store](https://scavio.dev/docs/app-store-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Apps, Get App, Get Reviews |
| [Google Play](https://scavio.dev/docs/google-play-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Apps, Get App, Get Reviews |
| [G2 (Software Reviews)](https://scavio.dev/docs/g2-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 5 | Search Products, Get Product, Get Reviews |
| [Capterra (Software Reviews)](https://scavio.dev/docs/capterra-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Products, Get Product, Get Reviews |
| [Trustpilot](https://scavio.dev/docs/trustpilot-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 2 | Search Businesses, Get Business Profile, Get Reviews, Get Categories, Get Category Businesses, Get Review |
| [Goodreads](https://scavio.dev/docs/goodreads-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search, Get Book, Get Reviews, Get Suggestions, Get Author, Get Author Books, Get Series, Get Editions, Get List, Get Book Lists, Search Lists, Get Quotes, Get Genre Books, Get New Releases |
| [ThriftBooks (US)](https://scavio.dev/docs/thriftbooks-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Books, Look Up ISBN, Get Work Prices, Get Edition, Get Copies, Get Editions, Get Reviews, Get Search Suggestions |

### Ad libraries, filings, and any URL

| Resource | Credits | Operations |
| --- | --- | --- |
| [Google Ads Transparency](https://scavio.dev/docs/google-ads-advertisers?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Find Advertisers, Search Ads, Get Creative |
| [Meta Ad Library](https://scavio.dev/docs/meta-ads-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Ad Library, Get Advertiser Ads, Get Ad |
| [SEC EDGAR](https://scavio.dev/docs/sec-edgar-lookup?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Look Up Company, Get Company Profile, Get Filings, Get XBRL Concept, Get XBRL Facts Index, Search Filings Full Text |
| [Companies House (UK)](https://scavio.dev/docs/companies-house-search?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 | Search Companies, Get Company, Get Officers, Get Filing History |
| [Extract (Any URL)](https://scavio.dev/docs/extract?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) | 1 normal, 1 advanced, 2 ultra; crawl and batch bill that per successful page; Map Website 1; status and cancel free | Extract Page, Map Website, Start Crawl, Get Crawl Status, Cancel Crawl, Start Batch, Get Batch Status, Cancel Batch, Screenshot |
| Account | Free | Get Usage |

## What changed in 0.120.0

**Twenty new resources: GOAT (8 operations), StockX (6), SSENSE (7), Vestiaire Collective (10), eBid (10), Bonanza (10), Discogs (10), Whatnot (10), Grailed (10), Curtsy (12), Reverb (15), Shopify stores (8), Hot Topic + BoxLunch (8), Spencer's + Spirit Halloween (8), Party City (9), Five Below (8), Family Dollar (11), Office Depot (6), Quill (6) and T.J. Maxx (7).** No existing operation changed.

- **GOAT** (goat.com, the sneaker and apparel marketplace; one global catalogue, product text in English, prices in the market currency chosen with Country and Currency, 14 currencies), 1 credit each, Get Product 2, Get Countries 0: **Search Products** by keywords or style code with GOAT's sorts and condition, brand, category, gender, color, year, size and price filters, **Get Product** (catalogue details plus one price row per size, shoe condition and box condition), **Get Prices** (lowest ask, instant-ship lowest, last sale and stock status), **Get Recent Sales** (20 a page, in US dollars in every market, no buyer data), **Get Brands**, **Get Categories**, **Get Related Products** and **Get Countries**. Prices are as shown by GOAT, in GOAT's own condition and stock codes; Scavio computes none.
- **StockX** (stockx.com, the resale marketplace for sneakers, apparel, collectibles, trading cards and electronics; US market only, US dollars), 2 credits each, Get Market by Size 4 with a URL key alone (2 with a style ID; a second page of sizes +2): **Search Products** by keywords or style ID with StockX's sorts and category, brand, gender, condition, color, price and size filters, **Get Product** (catalogue details, traits, retail price and every size with its conversions and codes), **Get Market by Size** (per-size lowest ask, highest bid, last sale, ask counts per shipping speed, price with processing fee, annual and 90-day figures), **Get Category Products**, **Get Brand Products** and **Get Filters**. Market numbers are as shown by StockX; listing rows are product-level across all sizes, so a highest bid can be above the lowest ask. Scavio computes none.
- **SSENSE** (ssense.com, the luxury and designer fashion retailer; 36 storefront countries, each in its own currency, with Language where a country has two: Canada and Switzerland English or French, Japan, South Korea and China English or the local language), 1 credit each: **Search Products** by keywords within a department (men, women, everything-else), optionally within one designer, one category or the sale, **Get Product** (price, regular and sale price, price source and final sale, composition, origin, garment measurements and stock per size: exact units, or in stock plus SSENSE's low-stock number), **Get Designer Products**, **Get Category Products**, **Get Sale Products** (120 per page, with SSENSE's sorts and its colour and size filters), **Get Designers** and **Get Categories** (with SSENSE's counts). Prices and sale prices are as shown by SSENSE in the chosen country's currency, and differ by market; Scavio computes no discount. A listing total can be null when SSENSE shows only the number of pages. SSENSE shows no reviews.
- **Vestiaire Collective** (vestiairecollective.com, the pre-owned luxury fashion marketplace; one global catalogue, with the buyer Country (16), Currency (12) and Language (10) you choose), 1 credit each, Get Category Listings by catalog path 2: **Search Listings** by keywords and / or the site's own filters (designer, model, category, condition, color, material, size, item location, seller badge, vintage, direct shipping, price buckets, price drop, feed), for sale, sold or both, **Get Sold Listings** (the sold listings the site still shows, a partial record), **Get Product** (price for the buyer country, the seller's original price, condition, measurements, the site's own authentication line as the page shows it, and the seller's public stats), **Get Seller**, **Get Seller Listings**, **Get Brands** (about 13,700 designers), **Get Brand Listings**, **Get Categories** (with the site's counts), **Get Category Listings** (by category IDs or a catalog path such as /women-bags/chanel/) and **Get Search Suggestions**. Prices are as shown by Vestiaire Collective in the market currency; original_price is the seller's own earlier asking price, never a retail price. Vestiaire Collective counts at most 10,000 results per query and serves results up to offset 1,000 (about 1,050 per query); price filtering is by the site's buckets only (0-100, 100-500, 500+). Private sellers come without name, username or picture; business sellers with their shop name and username. No public seller reviews exist.
- **eBid** (ebid.net, the online auction and buy-now marketplace; 23 country sites and the Europe hub, chosen with Country, United Kingdom by default, translated sites in their own language), 1 credit each: **Search Listings** (live listings by keywords or category, with eBid's condition, price, buy-now, item location, postcode distance, seller feedback and description filters and nine sorts, 59 per page), **Get Ended Listings** (ended is not sold: a listing that ended with 0 bids did not sell), **Get Listing** (live, ended or sold: prices, bids, bid history with time and amount only, shipping, seller and the sale outcome as shown), **Get Categories** (with live listing counts), **Get Seller** (public profile: feedback, eBid's tier, member since, listings running, country), **Get Seller Feedback** (50 per page; never the other party's username), **Get Seller Listings**, **Get Store**, **Find Stores** (by name, by owner, or the store directory) and **Get Home Page Listings** (featured, closing soon and new; recently sold on the United Kingdom and United States sites only). eBid runs one shared listing pool behind its country sites: prices are in the seller's currency, with eBid's own converted estimate in the site currency, labelled as such. Bidder, buyer and asker names are never returned.
- **Bonanza** (bonanza.com, the US fixed-price marketplace; prices in US dollars, with an optional Currency (CAD, GBP, EUR, MXN, AUD, BRL, INR) returned as Bonanza's own conversion at the rate it states), 1 credit each, Get Listing with Include Description 2, Get Booth with Include Profile 2: **Search Listings** (by keywords and / or category, with Bonanza's five sorts and its price, free shipping and item-specific filters, 60 per page plus Featured rows), **Get Sold Listings** (listings Bonanza marks as sold within the last year, with the price shown on the sold listing; Bonanza shows no sale date, so none is returned), **Get Filters** (categories, item specifics and price ranges with counts), **Get Listing** (available or sold: price, variations, item specifics, shipping, policies, the price the seller states on eBay as Bonanza shows it, and the seller's booth, rating and badges), **Get Categories**, **Get Category Listings**, **Get Booth** (a seller's store and its listings, 24 per page, searchable inside; its feedback figure includes ratings imported from other marketplaces), **Get Seller Feedback** (star counts and dated rows with the item; never the buyer or reviewer name), **Get Search Suggestions** and **Get Deals** (the coupons page, or listings with a seller coupon). With a price, free shipping or item-specific filter Bonanza serves only page 1 of results. Prices are as shown by Bonanza.
- **Discogs** (discogs.com, the music database and record marketplace for vinyl, CD and cassette; one global site, visitor prices in US dollars), 1 credit each: **Search Database** (releases, masters, artists and labels by keywords and Discogs' format, genre, style, country, year and decade filters, 25 per page; search rows carry no prices), **Get Release** (tracklist, formats, labels and catalogue numbers, identifiers, credits, have / want, rating, and the release page's Statistics box: last sold, lowest, median and highest sold and lowest for sale, as shown by Discogs; the full sales history needs a Discogs login and is not returned), **Get Master Release** (the first 40 versions only, with the versions total), **Get Release Listings** (the marketplace offers for one release: price in the seller's currency, media and sleeve condition, ships from and the seller, 25 to 250 per page), **Get Listing** (one marketplace listing with the release and the seller's rating and recent feedback), **Search Marketplace** (items for sale from every seller: the first 25 listings only, with the total, facets and price buckets), **Get Artist** and **Get Label** (profile and the first 25 of the discography, with the total; a label's business contacts as Discogs lists them), **Get Seller** (a storefront: rating, payment methods, ships from, the business seller block when Discogs shows it, and the listings) and **Get Seller Feedback** (counts, 3, 6 and 12 month figures and dated rows with rating and comment, 50 per page; no period filter). Each offer is priced in the seller's own currency, with the USD figure Discogs shows next to it. Sellers come by their public username and ID with their rating; buyer, reviewer and contributor usernames, seller locations, terms and avatars are never returned.
- **Whatnot** (whatnot.com, the live-shopping marketplace of live auction shows and buy it now listings; Search Listings and Get Listing as a visitor in the United States by default or in the United Kingdom, Canada, Germany, Australia, France, the Netherlands or Austria, the rest read as a US visitor), 1 credit each, Search Listings and Get Listing in a market other than United States 2: **Search Listings** (buy it now and auction listings by keyword, with Whatnot's sorts and format, price, condition, category, ship from and Premier Shop filters; totals for very broad queries stop at Whatnot's 600,000 ceiling), **Get Listing** (price, format, condition, attributes, the show it is sold in and more from the seller; shipping cost is not returned, Whatnot prices it for a buyer address), **Search Shows** (live and upcoming shows by keyword and category tag, with viewer counts), **Get Category Shows** (live first, then upcoming, with live and upcoming counts), **Get Show** (title, status, start time, viewers, tags, the show's shop items with flash sale and giveaway counts), **Get Categories**, **Get Seller** (rating, review count, followers, sold count, average ship days, Premier Shop, verified, badges, live now), **Get Seller Shop** (the first 20 listings with Whatnot's total), **Get Seller Reviews** (ratings, text, the seller's response and date; never the reviewer) and **Search Sellers** (accounts without sales are left out). Every list is the first page only: Whatnot has no page parameter. Prices are in each listing's own currency as shown by Whatnot; in another market only Relevance puts that market's local sellers first, and with an explicit sort rows come from all sellers, many in US dollars. Current bids, timers, winners, sold prices and price history are not shown to visitors and are not returned. Sellers come by their public username; display name and bio only for accounts Whatnot marks as business sellers; bidder, buyer, reviewer, viewer and chat names and avatars are never returned.
- **Grailed** (grailed.com, the menswear and womenswear resale marketplace for designer, streetwear and vintage clothing; one global storefront, prices in US dollars), 1 credit each, Search Listings by page depth (pages 1-5 1, 6-10 2, 11-15 3, 16-20 4, 21-25 5) and Get Seller Listings by Seller ID 2: **Search Listings** (listings for sale by keywords and / or Grailed's designer, category, size, condition, department, strata, ships-from, badge and price filters, with six sorts; 40 per page, up to 25 pages, with Grailed's total and facets), **Get Listing** (status, price, price drops, size, condition, designers, category, photos, measurements, shipping price per buyer region and the seller's public stats; on a sold listing the sold price and the shipping the buyer paid, as shown by Grailed), **Get Similar Listings** (up to 30), **Get Seller Sales** (a seller's rated sales, newest first, 25 per page: rating, note, tags, date and the listing that sold, its sold price shipping included as the feed shows it; sales without a rating do not appear), **Get Seller** (location, joined, sold count, rating, rating tags, followers, badges, vacation; by Seller ID only for a seller with at least one rated sale), **Get Seller Listings** (the first 30 for sale and the total), **Get Designer** (bio, followers and the first 40 listings; designer pages ignore sort), **Get Category** (the first 40 listings and the total), **Get Designers** (the directory of about 7,300 designers) and **Get Categories** (the category tree with size charts). Search of sold listings and standalone profile pages need a Grailed sign-in and are not available. Sellers come by ID and username with their public stats; buyers, the people who left ratings, avatars, payment details and the seller's own listing description are never returned.
- **Curtsy** (curtsyapp.com, the US women's clothing resale app; US listings, prices in US dollars), 1 credit each, Get Product with Include Comments 2: **Search Listings** (listings for sale by keywords, optionally within a category or brands, with Curtsy's five sorts and its size, color, price, new with tags, free shipping, occasion, formality, length and sleeve filters; 24 per page), **Get Product** (price, the price with Curtsy's buyer fee and the buyer fee as shown by Curtsy, the retail price as entered on the listing, shipping, condition, size, brand, category, badges as shown by Curtsy, images and the seller's public stats; Include Comments adds comments as text and date only), **Get Similar Listings** (up to about 50), **Get Brand Listings**, **Get Category Listings** and **Get Collection** (Curtsy's editorial collections), each with sort and page, **Get Closet** (a seller's public stats and listings for sale by seller ID, 50 per page), **Get Seller Reviews** (every review Curtsy shows for a seller: rating, label, text, date, shipped label, compliments and problems), **Get Brands** (the directory of about 5,000 brands), **Get Categories** (the 3-level category tree), **Get Search Suggestions** and **Get Trending Searches**. Curtsy shows no result totals: Has More is true when a page came back with 20 or more, because Curtsy leaves out listings that sold after the page was built. A price sort on the largest brands can time out at Curtsy and end in an uncharged 502. Sold listings and sold prices are not shown on Curtsy without an account and are not available. Every seller is a private individual: sellers come by ID with their public closet stats only; names, handles, photos, birthdays, bios, body measurements and reviewers are never returned.
- **Reverb** (reverb.com, the music gear marketplace for guitars, pedals, synths and pro audio; new, used and vintage; one global store, prices converted by Reverb to the chosen Currency (USD, GBP, EUR, JPY, AUD or CAD) for a buyer in the chosen Shipping Region, one country; Language translates condition names and filter labels, not listings), 1 credit each, Get Listing 2 (1 for a sold or ended listing), Get Shop 2, Get Seller Feedback 2, Get Product Reviews by slug or URL 2 (1 by product ID): **Search Listings** (by keywords and / or Reverb's condition, make, category, price, year, seller location, country of origin, deal, shipping and offer filters plus filter tokens from facets; 60 per page, up to 166 pages, about 9,960 results per search as on Reverb; promoted rows flagged; Sold lists listings Reverb shows as sold with their list price as shown and no sale date), **Get Listing** (price, condition, specs, description, shipping, Price Guide ID and shop; a sold or ended listing answers live false), **Get Product** (a catalog product with its Price Guide IDs and review summary), **Get Product Listings** (live listings of one product, 30 per page), **Search Price Guide**, **Get Price Guide** (low, middle and high per used condition, now and 30 days ago), **Get Price Guide Transactions** (date, condition and price; no buyer or seller) and **Get Price Guide History** (monthly sales and average price), all Reverb's estimated value as shown by Reverb, never Scavio's, **Get Shop** (badges, feedback count, rating, return policy, live listings; name, city and description for business shops only), **Get Shop Listings** (live, sold or all, 45 per page; sold rows have no sale date), **Get Seller Feedback** (rating, message, date, item title, role), **Get Product Reviews** (title, text, rating, date, helpful votes, verified purchase), **Get Search Suggestions**, **Get Brands** (about 995 makes, A to Z) and **Get Categories** (with live listing counts for the shipping region). Private sellers come by shop ID and storefront slug only; feedback authors, recipients and reviewers are never returned.
- **Shopify stores** (any store built on Shopify, read by the store's own domain; not affiliated with Shopify, and each store's own terms apply; prices in the currency the store answers in, for a US visitor by default or for the market chosen with Country, where a store that does not serve that country silently answers its primary market), 1 credit each: **Get Store** (name, description, location, primary currency, the countries it ships to, published product and collection counts), **Get Products** (the catalog, newest published first, up to 250 per page with every variant's price, compare-at price, SKU and availability; the newest 25,000 products at most), **Get Product** (by handle or link: description, options, images and variants with price, compare-at price, SKU, barcode, weight and availability), **Get Collections** (up to 250 per page; the product count is the store's own and can be higher than what the collection lists), **Get Collection Products** (the collection's default order up to 250 per page, or one of 8 sorts as the store's collection page shows them, often 16 to 24 per page), **Search Products** (the store's own search with sort, Available Only and a price range; no total, about the first 1,000 results), **Get Search Suggestions** (products, collections and queries, up to 10 each) and **Get Recommendations** (up to 10 products the store recommends with one product). Prices and compare-at prices are as shown by the store; availability is true or false only, never a stock count. Stores whose storefront is a custom (headless) site answer Search Products and sorted collection pages with a charged 422. A domain that is not a Shopify store (400), a password-protected store (403), a not-found (404) and a part of a store that cannot be read (422) are charged; refused inputs, including IP addresses, localhost, internal names, paths and ports in Domain, are not.
- **Hot Topic + BoxLunch** (hottopic.com and boxlunch.com, one company, chosen with Brand; the US store, prices in US dollars; IDs are per brand), 1 credit each: **Search Products** (keywords with the site's six sorts and its license, band, size, gender, product type, color, rating, brand (Hot Topic) or silhouette (BoxLunch), clearance, price and pickup-store filters, up to 120 per page, with the total and facets), **Get Category** (one category's items by path, link or category ID: departments, sale and clearance, license and band pages; same filters and sorts), **Get Categories** (the site menu), **Get Product** (price, struck list price, the site's promotion text, rating, ship-to-me status, pre-order window, options and every variant with SKU, color, size, list price and availability), **Get Search Suggestions**, **Get Stores** (Hot Topic stores in the US and Canada, BoxLunch stores in the US, near a ZIP code or a point, with address, business phone, distance and hours), **Get Store Stock** (one product at nearby stores: pickup today, ship to store or unavailable, In Stock or Low Stock and the ready time; no unit counts) and **Get Reviews** (the newest reviews, up to 8, with the product's review statistics; answers take 30 to 50 seconds). Prices are as shown by Hot Topic and BoxLunch; promotions are the site's own text and are never applied to a price, and the site's price sort may not follow the promotional price. Reviewer names, nicknames and locations are never returned.
- **Spencer's + Spirit Halloween** (spencersonline.com and spirithalloween.com, one company, chosen with Brand; the US store, prices in US dollars and national, the same online and in every store; IDs are per brand), 1 credit each: **Search Products** (keywords with the site's six sorts, its facet filters (size, license, color, gender, product type and more), an in-stock filter and 24 or 48 per page, with the total and facets; a keyword the site answers with a category page returns that category's items), **Get Category** (one category's items by path, link or category number: departments, licenses and fandoms, sale and clearance; same filters and sorts), **Get Categories** (the site menu), **Get Product** (price, original price, sale and clearance flags, online units, delivery options, rating, details and every color and size with its own price, units and availability), **Get Search Suggestions**, **Get Stores** (from each brand's store locator by ZIP code, state or city, with address, business phone, hours and planned open and close dates; a ZIP code is placed in its state, so stores across a state line are not included), **Get Store Stock** (one product's store pickup at up to 10 stores near a ZIP code or a city, the exact units per variant at one store and the same-day delivery check) and **Get Reviews** (6 per page, newest first, up to page 10, with the rating distribution, recommend share and sub-ratings; answers take 10 to 45 seconds). Prices are as shown by Spencer's and Spirit Halloween; promotions are the site's own text and are never applied to a price. Spirit Halloween stores are seasonal: off-season its store locator lists only the Spirit Christmas pop-ups, and its store pickup answers empty outside about August to October. Reviewer names, nicknames, locations and photo captions are never returned.
- **Party City** (partycity.com, today an online store, US only, prices in US dollars, with pickup at franchise stores and Party City at Staples shop-in-shops), 1 credit each: **Search Products** (Party City's own search with relevance or price sorts, its facet filters (occasion, themes, characters, color, material and more) and an in-stock filter, 24 per page, with the total the site states and the facets; about the first 1,000 results), **Get Search Suggestions** (up to 10 products, collections and queries), **Get Product** (by handle or link: description, options, images and every variant with price, compare-at price, SKU (Party City's item number), UPC where listed and online availability), **Get Collections** (the published collections with the store's own product counts, which can be higher than what a collection lists), **Get Collection Products** (the collection's default order up to 250 per page, or one of 8 sorts as the site's collection page shows them, 36 per page when measured), **Get Store Pickup** (the franchise stores the site lists for pickup of one variant, with the site's own availability text, address and business phone, in an order that carries no meaning; no unit counts or store prices), **Get Stores** (locations from the store locator, Party City at Staples and franchise stores, by ZIP code, state or city, with address, business phone, services and weekly hours; a ZIP code is placed in its state, so locations across a state line are not included), **Get Reviews** (the rating summary and the first 5 reviews, newest first; answers take 10 to 40 seconds) and **Get Deals** (the current promotions with their own terms and validity text). Prices and compare-at prices (the store's own struck-through price) are as shown by Party City; Scavio computes no savings. Reviewer names, locations and photos are never returned.
- **Five Below** (fivebelow.com, US only, prices in US dollars and national, one price online and for every store), 1 credit each: **Search Products** (Five Below's own search, 24 per page in the site's order, with the total and facets; the search page has no sort menu; a keyword the site answers with a category page returns that category's products; about the first 1,000 results), **Get Category** (one category's products by path or link, 24 per page, in the category page's own five sorts: featured, best seller, new arrivals, price low to high and high to low; Clearance is a category), **Get Categories** (the category map, 650 paths when measured), **Get Product** (by slug or link: brand, department, description and every variant with price, SKU (Five Below's item number), UPC, color, size, clearance flag, multi-buy sticker text and order limit), **Get Store Stock** (the exact units per SKU of one product at one store and at the online ship center, as the product page shows them; send the store ID, latitude and longitude from Get Store; coordinates for which the site answers another store are a charged 404 naming that store), **Get Stores** (the store directory: a state's cities with a store, or a city's stores with address, business phone and weekly hours), **Get Store** (one store by its page link or by state, city and store ID: address, business phone, coordinates, weekly and holiday hours, services and the site's own flags) and **Get Search Suggestions** (up to 5 suggestions for the text typed and up to 5 trending searches; search, category, store stock and suggestions answers take 10 to 40 seconds). Prices are as shown by Five Below; the site shows no was or compare-at price, its clearance flag and multi-buy text are its own, and Scavio computes no savings. Stores near a ZIP code are not offered.
- **Family Dollar** (familydollar.com, the US variety store chain; US only, prices in US dollars), 1 credit each: **Search Products** (keywords with Family Dollar's sorts (relevance, price, newest, rating) and its category, deals (sale or clearance), brand, price point, rating, in-store-only, price range and facet filters, 48 per page, with the total and facets; Deals alone, without a query, lists every sale or clearance item), **Get Category** (one category's items by dimension ID, category ID or link, sorted, filtered and paged the same way; Clearance is a category), **Get Categories** (the departments with every sub-category, or one category's sub-categories), **Get Product** (by item number or link: price, list and sale price as shown, unit price text, case price and case pack, minimum quantity, UPCs, the site's own clearance, new, SNAP, store pickup and in-store-only flags, rating, review count, online stock and specifications), **Get Online Stock** (the online stock answer: status, units and orderable units), **Get Store Stock** (the exact units on hand of one item at one store with Family Dollar's status, the list and promo price the product page received for that store, and the ship-to-store and delivery lines from the distribution centre Family Dollar names: units, whole cases and estimated date), **Get Stores** (the 12 stores nearest a US ZIP code with address, business phone, coordinates, distance, hours, amenities and the store's own EBT, WIC, ATM and propane flags), **Get Store** (the store directory by link or slug: a state's cities, a city's stores, or one store with hours, holiday hours, services and nearby stores), **Get Reviews** (the newest reviews, up to 8, with the rating breakdown; brand responses as text and date only), **Get Coupons** (the digital coupon list a visitor who is not signed in sees, with offer, terms and dates as shown) and **Get Weekly Ad** (one store's weekly ad, by its store number and store ID: flyers with validity dates and items with price text exactly as the ad prints it; weekly ad prices are regional). Store stock, stores, reviews, coupons and weekly ad answers take about 15 to 30 seconds. Prices are as shown by Family Dollar, from one national online price list; most items show out of stock online while a store's own stock differs. Reviewer names, locations and photos are never returned.
- **Office Depot** (officedepot.com, the US office supply retailer; Office Depot and OfficeMax share one online store; US only, prices in US dollars as shown to a visitor who is not signed in), 1 credit each: **Search Products** (keywords, an item number or a manufacturer number with Office Depot's sorts (relevance, newest, rating, price) and up to 3 refinements (brand, color, availability, On Sale, Clearance, Pickup & Save or any facet), 24 per page up to page 100, with the total and facets), **Get Category** (one category's items by ID, path or link, sorted, refined and paged the same way, with the category's own tree; brand pages and deals are refinements of a category), **Get Product** (by item number or link: price, regular price and Office Depot's own savings block as shown, bulk price tiers, subscription price, online quantity, delivery message, the site's own same-day, pickup, delivery-only, walk-in-only, clearance and overstock flags, specifications, images, breadcrumbs, alternate items, variants and review counts), **Get Reviews** (the 4 newest written reviews and the reviews with photos, with the rating distribution; no further pages), **Get Search Suggestions** (up to 20 suggestions and the suggested categories) and **Get Store** (one Office Depot or OfficeMax store by store number: address, business phone, hours and service flags). Search, category, product, review and suggestion answers take about 10 to 60 seconds. Prices are as shown by Office Depot; business account contract prices, store stock and store prices, store search by ZIP code or city, review paging and question and answer text are not offered. Reviewer names, IDs and locations are never returned.
- **Quill** (quill.com, the US online office supply retailer; US only, prices in US dollars as shown to a visitor who is not signed in; online only, no stores), 1 credit each: **Search Products** (keywords, an item number or a model number with Quill's sorts (best match, price, rating, on sale) and up to 5 refinements (brand, category, delivery speed, price range, rating or any facet; one per line, since a refinement can contain a comma), 24 per page up to page 100, with the total and facets; it says when Quill answers with one product or a category page), **Get Category** (one category listing or department page by path or link, sorted, refined and paged the same way, with the category links the page shows), **Get Deals** (the Hot Deals page: the first deals it shows, up to 48, with the deal price as shown on that page, which can differ from the item's own page; the selection and total change between requests; no further pages), **Get Product** (by SKU or link: price, was price and percent-off text as shown, unit and per-unit price, quantity price tiers, the subscribe + save offer, availability, delivery estimate, shipping and returns terms, rating, key specs, specifications, description bullets, compatible printers for ink and toner and breadcrumbs), **Get Reviews** (10 per page, sorted newest, helpful or by rating, with the rating distribution, the site's verified-buyer flag and helpful votes) and **Get Search Suggestions** (keyword matches and top products with price and was price). Answers usually take 3 to 10 seconds, sometimes up to 60. Prices are as shown by Quill; Rewards+ member and business account prices, stores, question and answer text, delivery dates by ZIP code, the ink finder and Hot Deals pages after the first are not offered. Reviewer names are never returned.
- **T.J. Maxx** (tjmaxx.tjx.com, the US off-price retailer's online store; US only, prices in US dollars as its site shows them; online assortment only), 1 credit each: **Search Products** (T.J. Maxx's own keyword search with the site's sorts (relevance, newest, brand A to Z or Z to A, price) and up to 8 refinement IDs (category, size, color, price; one per line), up to 180 per page, pages up to 200, with the total and facets), **Get Category** (one category listing by path, N- ID or link, including clearance and new arrivals, sorted, refined and paged the same way, with breadcrumbs and the page's own shop-by-category links), **Get Categories** (the main menu with its groups and links), **Get Product** (by style ID or link: price, price type, clearance flag, original price, the Compare At price as shown by T.J. Maxx with the site's own explanation of it, the page's own savings line verbatim, colors, sizes and every SKU with the units shown as available online, shipping surcharge, details, breadcrumbs and images; a collection ID answers the collection and its items), **Reveal Brand** (the brand behind a grid tile whose brand is hidden), **Get Stores** (the store directory, US including Puerto Rico, filtered by state, city, ZIP code start and store features, with address, business phone, hours and features; no distance search) and **Get Store** (one store by store ID or link: address, business phone, hours, features, coordinates and the page's own nearby stores). Answers usually take 3 to 30 seconds; a search without results can take up to 60. Prices are as shown by T.J. Maxx and Scavio derives nothing from them; stores near a ZIP code by distance, search suggestions, reviews and question and answer text (the site has none), store stock, store pickup, same-day delivery and UPCs are not offered.

Every new operation carries a 180-second request timeout. Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.119.0

**Twelve new resources: Cdiscount (5 operations), OTTO (9), MediaMarkt (8), Fnac (9), Darty (11), Currys (7), PcComponentes (8), Albert Heijn (8), Jumbo Supermarkten (8), JB Hi-Fi (11), El Corte Ingles (10) and Big W (10).** No existing operation changed.

- **Cdiscount** (cdiscount.com, France, EUR), 2 credits each, Get Offers 5: **Search Products** and **Get Category Products** in the site's own relevance order with Cdiscount's filters, **Get Product**, **Get Offers** (Cdiscount and its marketplace sellers, low to high) and **Get Seller**. Strike prices carry Cdiscount's own label as shown; for a sole trader only the legal form is returned.
- **OTTO** (otto.de, Germany, EUR), 1 credit each, Get Product 2: **Search Products**, **Get Filters**, **Get Category Products**, **Get Categories**, **Get Deals** (campaigns and reduced products), **Get Product** (UVP as shown by OTTO), **Get Reviews** (no reviewer names), **Get Search Suggestions** and **Get Seller**.
- **MediaMarkt** (10 countries, MediaWorld in Italy, Saturn in Germany; Country and Site), 1 credit each, Spain 2: **Search Products** with filters, **Get Category Products**, **Get Categories**, **Get Product**, **Get Deals**, **Get Brand Products**, **Find Stores** and **Get Store**. No store stock and no search suggestions.
- **Fnac** (fnac.com, fnac.be in French and Dutch, fnac.pt, fnac.es, fnac.ch; Site), 1 credit each, Get Reviews 2: **Search Products**, **Get Category Products**, **Get Categories**, **Get Deals**, **Get Product**, **Get Offers** (used-offer seller names withheld), **Get Reviews**, **Get Store Stock** and **Find Stores** near a postcode or point.
- **Darty** (darty.com, France, EUR), 1 credit each, Get Offers 2: **Search Products**, **Get Category Products**, **Get Categories**, **Get Deals** (Bons Plans), **Get Product**, **Get Offers**, **Get Reviews** (after purchase or long term), **Get Store Stock** (click and collect by postcode), **Get Store**, **Find Stores** and **Get Search Suggestions**.
- **Currys** (currys.co.uk, GBP, or currys.ie, EUR; Country), 1 credit each, Search Products 2: **Search Products**, **Get Category Products**, **Get Product**, **Get Reviews**, **Find Stores** (latitude and longitude only), **Get Search Suggestions** and **Get Categories**. Was prices and save text are verbatim with the date window Currys shows; delivery options and store stock are not available.
- **PcComponentes** (Spain, Portugal, France, Italy, Germany, Belgium storefronts; Country), 1 credit each: **Search Products**, **Get Product** (offers, Spain store stock, the site's own 30 / 60 / 90-day lows as shown), **Get Reviews**, **Get Categories**, **Get Category Products**, **Get Brand Products**, **Get Deals** (Spain only) and **Get Seller**.
- **Albert Heijn** (ah.nl or ah.be; Country), 1 credit each: **Search Products**, **Get Product**, **Get Bonus Offers** (this week or next), **Get Bonus Group Products**, **Get Categories**, **Get Category Products**, **Find Stores** by city and **Get Store**. Bonus prices are as shown by Albert Heijn; the Gall & Gall card price is returned as member_price.
- **Jumbo Supermarkten** (jumbo.com, the Netherlands, EUR), 1 credit each: **Search Products**, **Get Product**, **Get Offers**, **Get Offer Products**, **Get Categories**, **Get Category Products**, **Find Stores** by city and **Get Store**.
- **JB Hi-Fi** (jbhifi.com.au, AUD, or jbhifi.co.nz, NZD; Country), 1 credit each: **Search Products**, **Get Product**, **Get Store Stock** (in stock and on display flags per store, no unit counts; 2 credits by postcode), **Find Stores**, **Get Category Products**, **Get Brand Products**, **Get Deals**, **Get Categories**, **Get Catalogues**, **Get Search Suggestions** and **Get Reviews** (2 credits by SKU alone). SKUs and store IDs differ per market.
- **El Corte Ingles** (elcorteingles.es or elcorteingles.pt; Country), 1 credit each: **Search Products** (no filters), **Get Product**, **Get Store Stock** (in stock and pickup flags, no unit counts), **Find Stores**, **Get Categories**, **Get Category Products**, **Get Brand Products**, **Get Deals**, **Get Search Suggestions** and **Get Reviews** (Spain only). PVPR is the supplier's recommended retail price as shown, not a was price.
- **Big W** (bigw.com.au, Australia, AUD), 1 credit each: **Search Products**, **Get Search Suggestions**, **Get Product** (2 credits), **Get Prices** (up to 150 products, national or by state), **Get Category Products**, **Get Categories**, **Get Brand Products**, **Get Deals**, **Find Stores** and **Get Store Stock** (in, low or out of stock at up to 10 stores, no unit counts; 2 credits, 3 with a delivery postcode and no suburb). Was prices and was dates are as shown by Big W.

Every new operation carries a 180-second request timeout. Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.118.0

**Seven new resources: Coles (8 operations), Woolworths Australia (10), Bunnings (11), Tesco (7), Sainsbury's (9), Asda (8) and Marktplaats (8).** No existing operation changed.

- **Coles** (coles.com.au, one of Australia's two largest supermarket chains; AUD), 1 credit each: prices, stock units and aisles are per store (Store ID, default 7674). **Search Products**, **Get Product** (barcode, ingredients, nutrition, country of origin), **Get Category Products**, **Get Categories**, **Get Specials** (all, half price or multibuy; Coles shows no end date), **Get Brand Products**, **Get Store** and **Find Stores** near a postcode or suburb (15-30 seconds). Was prices and savings are as shown by Coles; Flybuys member prices and reviews are not returned.
- **Woolworths Australia** (woolworths.com.au, Australia's largest supermarket chain; AUD; not New Zealand or South Africa): **Search Products**, **Get Product** (Health Star Rating, nutrition, Australian country-of-origin label), **Get Categories**, **Get Category Products** and **Get Specials** (2 credits), **Get Search Suggestions**, **Find Stores**, **Get Store**, **Get Store Stock** (in stock yes or no at the 5 nearest stores, no unit counts; 2 credits with a latitude and longitude, 3 with a postcode) and **Get Reviews** (no reviewer names). The national online price; was prices and promotion tags are as shown by Woolworths; Everyday Rewards member prices are not returned.
- **Bunnings** (Australia and New Zealand's largest home improvement and hardware chain; Country Australia, AUD, or New Zealand, NZD), 1 credit each: prices follow the store's pricing region. **Search Products**, **Get Product** with exact in-store units, aisle and bay, **Get Store Stock** at up to 10 stores (1 credit per store answered), **Get Category Products**, **Get Categories**, **Get Brand Products**, **Get Specials** (one promotion label inside a category or a search), **Get Store**, **Find Stores**, **Get Reviews** and **Get Search Suggestions** (the last three take about 15-50 seconds). Bunnings shows no was price; promotion labels are returned verbatim.
- **Tesco** (the UK's largest supermarket; Country United Kingdom, tesco.com, GBP, 2 credits, or Ireland, tesco.ie, EUR, 1 credit): **Search Products**, **Get Product** with the Clubcard Price and its dates as shown by Tesco and the 10 most recent reviews, **Get Category Products**, **Get Categories**, **Get Offers**, **Get Offer Products** and **Find Stores**. The online price is national; search suggestions are not available.
- **Sainsbury's** (sainsburys.co.uk, one of the UK's largest supermarket chains; GBP), 1 credit each: **Search Products**, **Get Product** with the Nectar Price, the non-Nectar price and their dates as shown by Sainsbury's, **Get Reviews** (no reviewer names), **Get Categories**, **Get Category Products**, **Get Offers** (one multibuy's products, or what is on offer for a search or a category), **Find Stores** within 15 miles of a latitude and longitude (no postcode input), **Get Store** and **Get Trending Searches**. The online price is national.
- **Asda** (asda.com groceries, one of the UK's largest supermarket chains; GBP), 1 credit each: **Search Products** with the shop's query suggestions, **Get Category Products**, **Get Offers** (multibuys or Rollback) - these three take 10-60 seconds - **Get Product**, **Get Categories**, **Find Stores**, **Get Store** and **Get Fuel Prices** (petrol and diesel in pence per litre at the Asda filling stations near a postcode or town, with the date Asda gives). Rollback, was prices, multibuys and Asda Rewards values are as shown by Asda; ratings are the aggregate only; George clothing is not covered.
- **Marktplaats** (marktplaats.nl, the Netherlands' largest classifieds marketplace, plus 2dehands.be and 2ememain.be in Belgium; Site; EUR), 1 credit each: **Search Listings**, **Browse Subcategory**, **Get Listing**, **Get Seller**, **Get Seller Listings** (page 2 and later can be 2 credits), **Get Categories**, **Get Search Suggestions** and **Get Price Guide** (asking-price bands of current similar ads on marktplaats.nl, not sold prices or a market value). Private sellers' names, bidders and contact details are never returned.

Every new operation carries a 180-second request timeout (Marktplaats 120 seconds). Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.117.0

**Booking.com: Market option on every operation.** Search Properties, Get Hotel and Get Hotel Reviews take an optional **Market**, the visitor country Booking prices for (44 countries, United States by default). Booking can show different rates, and shows taxes differently, by visitor country: France returns what a visitor in France sees. The United States default lists VAT and city tax separately in `excluded_charges`; `price_with_charges` is all-in either way. Search and hotel responses carry a top-level `market`. No other operation changed.

## What changed in 0.115.0

**Three new resources: Alibaba.com (7 operations), 1688.com (3) and Mercato (11), 1 credit each.** No existing operation changed.

- **Alibaba.com** (the global B2B marketplace where buyers source from manufacturers and wholesale suppliers), one global catalogue in 16 display languages and 10 display currencies: **Search Products** (48 a page; supplier country, Trade Assurance, Verified Supplier, price, MOQ, supplier rating and sample filters), **Get Product** with quantity price tiers, MOQ, lead time per quantity band, sample price, variants with stock and ships-from, and the supplier's business metrics, **Search Suppliers**, **Get Supplier** (company profile and 12-month performance against the industry average), **Get Supplier Products**, **Get Category Products** (USD only) and **Get Search Suggestions**. Review text, top-ranking and deals pages, and image search are not covered. Every operation carries a 180-second request timeout.
- **1688.com** (Alibaba's China domestic wholesale marketplace, where factories sell in bulk in CNY): **Search Products**, 60 offers a page, in the domestic view (CNY) or the site's overseas language views (English, Japanese, Russian, Traditional Chinese and more; machine-translated titles, USD prices); **Get Product** in Chinese with CNY price breaks by quantity, MOQ and the SKU table with stock; **Get Product Reviews**, the reviews the offer page shows (first page only, no star rating per review: use the summary's average) with the supplier's business card, typically 12-21 seconds. When 1688.com asks for a verification step, the call fails and is not charged. Shop pages, full review history, Taobao, search suggestions and the category tree are not covered. The resource value is `alibaba1688` (an identifier cannot start with a digit); the API path stays `/api/v1/1688/`.
- **Mercato** (the US online marketplace for independent grocers, butchers, bakeries and specialty food shops; USD), prices set per store: **Search Products** across the stores near a ZIP, **Get Stores**, **Get Store**, **Get Store Products**, **Get Deals**, **Get Product** (nutrition and ingredients), **Get Product Across Stores**, **Get Categories**, **Get Store Reviews** (no reviewer names), **Get Store Info** and **Get Delivery Slots** (nothing is booked). A ZIP is required for Search Products, Get Stores, Get Product Across Stores and Get Delivery Slots. Mercato shows no UPC or SKU.

Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.114.0

**Three new resources: METRO / Makro (8 operations), Ankorstore (5) and Veepee Marketplace (France) (4).** No existing operation changed.

- **METRO / Makro** (METRO AG's cash-and-carry wholesale online shops across Europe), 1 credit each, one national shop per call (Market, 19 countries): **Search Products**, **Get Category Products** and **Get Deals** at the store you pick, 24 a page, with net and gross price, VAT, quantity tiers, promotions and the stock status (no unit counts); **Get Product** with every pack, EANs, ingredients, allergens and nutrition; **Get Categories**; **Get Stores** and **Get Store** with hours and business contacts; **Get Recommendations** (frequently bought together). Prices are shown to visitors in nl, es, bg, hu, kz, md, pl, ro, rs and ua; fr shows non-food prices only; de, at, hr, cz, it, pt, sk and tr return the catalog with every price null (prices for registered business customers only). Prices are per store: Makro Spain was 7.03 EUR gross at store 00001 (Madrid) and 6.79 at 00006 (Tenerife, 0% VAT) on 2026-11-30. Not covered: reviews (the shops have none), search suggestions, leaflets, the METRO Markets marketplace.
- **Ankorstore** (the European wholesale marketplace where independent shops buy from brands), English, French, German, Spanish or Italian: **Search Products** and **Get Category Products** for a visitor country (GB, FR, DE, ES, IT), 5 credits, typically 20-45 seconds; **Get Product**, **Get Brand** (minimum order, lead time, rating, the countries it ships to) and **Get Categories**, 1 credit. The retail price (MSRP), the retail-to-wholesale margin band and the order multiple are returned; wholesale prices are not (signed-in retailers only).
- **Veepee Marketplace (France)** (Veepee's public marketplace catalogue on veepee.fr: home, leisure and beauty products from partner sellers; EUR), 1 credit each: **Get Category Products** with brand, colour, gender, product type and price filters, **Get Brand Products**, **Get Product** (variants, seller, delivery estimate, datasheet) and **Get Categories**. The struck-through price comes back as the page labels it: the 30-day lowest price or a comparison price. Flash sales and keyword search are for signed-in members and are not covered.

Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.112.0

**AliExpress listed in the operations table; request timeouts set.** The AliExpress resource already had all 6 operations (Search Products, Get Category Products, Get Product, Get Reviews, Get Seller, Get Seller Products, 1 credit each). Get Product, Get Seller and Get Seller Products typically answer in 20-60 seconds and now carry a 240-second request timeout; the other three carry 90 seconds. No parameter or response changed.

## What changed in 0.111.0

**New resource: Meijer, 10 operations, 1 credit each.** Meijer (meijer.com, the Midwest grocery and general-merchandise chain: Michigan, Ohio, Indiana, Illinois, Kentucky, Wisconsin; US only, USD). No existing operation changed.

- **Search Products**, **Get Category Products** and **Get Deals** (default the grocery sale), priced at the store you pick, with stock, mPerks and WIC flags and Meijer's filter counts. Search lists 52 items on page 1 and the next 48 on page 2; departments and collections return their first 52 items with the total.
- **Get Product** by Meijer ID or UPC / EAN: store price, stock and aisle, sizes with their own store prices, SNAP and WIC flags and ingredients (nutrition and allergens are not on the page). **Get Categories**: the departments and collections with the paths the listings take.
- **Find Stores** within 50 miles of a ZIP and **Get Store** with its store, pharmacy, pickup, delivery, deli, bakery and gas station hours (no fuel prices).
- **Get Weekly Ad**: a store's current ad page by page, each offer's price as printed. **Get Coupons**: a store's mPerks coupons, the first 48 or the full list (listed, never clipped). **Get Reviews**: the first page (8) with the rating summary, no reviewer names.
- Prices differ by store: Meijer Whole Milk, Gallon was $2.88 at Franklin, IN and $2.99 at Jeffersonville, IN and Cincinnati, OH on 2026-11-28. Without a store ID Meijer picks a store by location and store_used names it. Not covered: search suggestions, gas prices, prescription prices, Meijer Express stations. Every operation carries a 240-second request timeout.

Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.109.0

**Kroger: Jay C Food Stores banner.** Nothing else changed.

- The Kroger **Banner** option adds **Jay C Food Stores** (jaycfoods.com: southern Indiana), value `jaycfoods`. Every Kroger operation serves it, at the same credits.
- Jay C store IDs start with 024, a prefix Kroger stores in the same division share: the store's own record decides, so a Jay C store ID works with **Banner** left on Auto.
- Without a store ID, Jay C Food Stores uses its store nearest ZIP 47274 (Seymour, IN). Prices differ by banner and by store: Folgers Classic Roast ground coffee measured $15.69 at Jay C Food Stores Seymour, IN and $16.99 at Kroger Cincinnati on 2026-11-28.

## What changed in 0.108.0

**3 new resources, 11 operations:** DigiKey, Mouser Electronics, RS Components. All are new resources; no existing operation changed.

**New resource: DigiKey, 3 operations.** DigiKey (digikey.com, the electronic component distributor) in the US (USD), Canada (CAD) and Germany (EUR, prices without VAT).

- **Search Parts** by keyword or part number: exact part matches and the categories holding them; with a leaf Category ID, page 1 of that category's rows (25) with price breaks per packaging, stock and specs, narrowed by DigiKey's own Filters (captured 2026-11-28: LM317 in category 699 with Manufacturer Texas Instruments and In Stock matched 62 parts). Search serves the US and Germany.
- **Get Product** by link or DigiKey part number: Part Status, the manufacturer's standard lead time, environmental and trade classifications, documents, related parts and the substitutes DigiKey's page lists (captured 2026-11-28: STMicroelectronics LM317T at 1.19 USD at 1 piece, 30-week standard lead time). **Get Categories**: the category tree with product counts.
- Stock is one number for every market, as the page shows it when fetched. Credits: 2 per call; Get Product by DigiKey part number is held at 4 (2 when it lands straight on a digikey.com product page). Every operation carries a 300-second request timeout.

**New resource: Mouser Electronics, 4 operations.** Mouser Electronics (mouser.com, the electronic component distributor) in the US (USD) and the UK (GBP).

- **Search Parts**: 25 a page in Mouser's own order (no sort), with price breaks per packaging, stock, on-order quantities and dates, factory lead time and lifecycle (captured 2026-11-28: LM7805 matched 33 parts).
- **Get Product** by Mouser part number or a search row's link: the full price table, specifications, documents, trade codes and country of origin (captured 2026-11-28: Texas Instruments NE555P at 0.59 USD at 1 piece, 26-week factory lead time). **Get Categories** (mouser.com) and **Get Manufacturer**.
- Every operation costs 2 credits and carries a 300-second request timeout: Mouser pages take 30 to 160 seconds, up to about 240.

**New resource: RS Components, 4 operations.** RS Components (rs-online.com, RS Group's electronic and industrial component distributor) in the UK (GBP), Germany (EUR) and Australia (AUD); RS Americas (us.rs-online.com) is not covered.

- **Search Products**, **Get Category** and **Get Brand Products**: 20 a page with the unit price and pack price labelled, stock status and the site's filters listed with counts (captured 2026-11-28 on uk.rs-online.com: BC547 matched 10 products).
- **Get Product**: price breaks, the VAT-inclusive unit price, the market's own stock with its ship-date schedule, RoHS, country of origin and datasheets (captured 2026-11-28: Texas Instruments NE555P at 0.304 GBP a unit in packs of 50). Stock differs per market; no alternative products, no sort.
- Every operation costs 2 credits and carries a 240-second request timeout.

Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.107.0

**2 new resources, 10 operations:** Ferguson, SupplyHouse.com. Both are new resources; no existing operation changed.

**New resource: Ferguson, 3 operations.** Ferguson (ferguson.com, the US plumbing, HVAC and waterworks distributor), US only, prices in USD as shown to a visitor who is not signed in.

- **Search Products** and **Get Category Products**: 24 a page, Best Match or Best Selling, with item numbers, Ferguson and manufacturer part numbers, brands, ratings and shipping flags (captured 2026-11-28: pex tubing matched 253 products). These results carry no prices.
- **Get Product** by item number or link: price, list price, price per unit, package quantities, variants, specs, certifications and documents (captured 2026-11-28: a 1/2 in. brass ball valve at 33.24 USD each). Items Ferguson prices for signed-in customers only answer price null with a note; Ferguson prices by region, so the same item can read a different price on another read.
- Not available: store stock, reviews, questions.
- Credits: Search Products and Get Category Products 2 (4 when a keyword Ferguson sends to a category is asked for a later page or Best Selling), Get Product 4 (2 when the page names no price). Search and category carry a 240-second request timeout, Get Product 180 seconds.

**New resource: SupplyHouse.com, 7 operations.** SupplyHouse.com (supplyhouse.com, the US online plumbing, HVAC and electrical supply store), United States, USD.

- **Search Products**, **Get Category** and **Get Brand Products**: 48 a page, with the unit price and box price labelled, quantity-break prices and Total Available (captured 2026-11-28: hot surface igniter matched 551 products).
- **Get Product**: lead times per warehouse, specs, documents, alternatives and accessories (captured 2026-11-28: a PEX crimp elbow at 0.62 USD each or 27.50 USD a box of 50, 1,919 available). Prices the page does not show answer null with price_hidden.
- **Get Reviews** and **Get Questions**: 10 a page, newest first, no names; staff answers flagged. **Get Categories**: the top-level departments.
- Every operation costs 1 credit and carries a 250-second request timeout (Get Categories 180 seconds): SupplyHouse pages take 20 to 120 seconds, up to about 240.

Failed calls and refused inputs are not charged; a not-found is charged (2 credits on Ferguson).

## What changed in 0.106.0

**4 new resources, 20 operations:** B-Stock, McMaster-Carr, Sally Beauty, Liquidation.com. All are new resources; no existing operation changed.

**New resource: B-Stock, 4 operations.** B-Stock (bstock.com, the liquidation marketplace where retailers sell returns and overstock): the open lots, one lot's auction state and public manifest preview, the storefronts and the search filters.

- **Search Lots** by keyword, storefront, category, condition, inventory type, buying format, region, shipment type and manufacturer, up to 200 a call (captured 2026-11-28: laptop matched 20 open lots).
- **Get Lot**: auction state, current bid, next minimum bid, the seller's stated retail value, units, pallets, shipping and the manifest preview (the first 10 rows and the total; the full manifest needs a signed-in buyer account).
- **Get Storefronts** and **Get Filters**: the storefronts with open listings and the filter values with their counts (captured 2026-11-28: 37 storefronts, 735 open listings).
- Not available: closed and sold lots, final prices, bidder identities.

**New resource: McMaster-Carr, 3 operations.** McMaster-Carr (mcmaster.com, the US industrial-supply catalog), United States, prices in USD.

- **Get Product** by part number or link: the pack price and the per-piece price labelled, quantity breaks, the delivery promise, specifications and compliance (captured 2026-11-28: a socket head screw at 12.42 USD per pack of 50, 0.25 USD per piece). A part number the site does not know is an unbilled error after about 2 minutes.
- **Search Products** by keywords or a category slug: part rows with price basis, product families and facets (captured 2026-11-28: hose clamps counted 6,125 products). **Get Categories**: the top level of the catalogue.
- Not available: manufacturer part numbers, UPCs, reviews, stores, deals.

**New resource: Sally Beauty, 9 operations.** Sally Beauty (sallybeauty.com, the US and Canadian beauty supply chain) and CosmoProf (its professional beauty distributor), chosen by Site.

- **Search Products**, **Get Category Products** and **Get Clearance**: 24 a page, sorted and filtered by facet or price (captured 2026-11-28: purple shampoo matched 107 products).
- **Get Product**: price, regular price, promotions, sizes and the exact online units. **Get Store Stock**: the exact units at each Sally Beauty store near a ZIP or postal code (captured 2026-11-28: in stock at 29 of 30 stores near 90012).
- **Get Stores**, **Get Suggestions**, **Get Brands** and **Get Reviews** (the first 8 reviews with the totals and questions, no reviewer names).
- CosmoProf prices, availability and store stock are for licensed professionals, so they are null; store stock and reviews are Sally Beauty only.

**New resource: Liquidation.com, 4 operations.** Liquidation.com (liquidation.com, the US online liquidation auction site of Liquidity Services), USD and CAD.

- **Search Lots** by keyword, category, lot size, condition, region, auction type and seller (captured 2026-11-28: laptop matched 73 open auctions).
- **Get Lot**: current and minimum bid, buyer's premium, quantity, condition, shipping terms and seller statistics. **Get Manifest**: the items as the seller lists them, price columns keeping the seller's label.
- **Get Closed Auctions**: a seller's closed lots with final bids; the site shows no close date and ignores keywords on closed lots (captured 2026-11-28: 2,373 for Titan Electronics).
- Not available: bidder identities.

Every operation of the four resources costs 1 credit; credits_used says what was charged. McMaster-Carr Search Products carries a 300-second request timeout and Sally Beauty Get Reviews 240 seconds; the others 180 seconds. Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.105.0

**3 new resources, 16 operations:** Global Industrial, MSC Industrial Supply, Zoro. All are new resources; no existing operation changed.

**New resource: Global Industrial, 5 operations.** Global Industrial (globalindustrial.com, the US industrial-equipment and MRO supplier; Canada at globalindustrial.ca, prices in CAD with Market Canada): search, category, brand and clearance listings and one product, with the pack price, the per-piece unit price and the site's quantity breaks.

- **Search Products** by keyword, item number or manufacturer part number, optionally one brand. The site may send a keyword to a category or straight to a product page; landed_on and redirected_to say which (captured 2026-11-28: nitrile gloves 6 mil matched 13 products; nitrile gloves opened the disposable gloves category, 79 products).
- **Get Category Products** by category or department path, optionally one brand or one product group; **Get Brand Products** by brand (captured 2026-11-28: Wesco listed 438 products); **Get Clearance**, the clearance section by clearance category and brand. Listings carry up to 42 products with the full total.
- **Get Product** by link, slug, item number or part number: price, unit price, quantity breaks, availability, specs and documents (captured 2026-11-28: a Wesco drum dispenser truck at 399.95 USD).
- price is one selling unit and unit_price the price per piece. A MAP-priced item shows "See price in cart" on the site, so its price fields are null and map_pricing is true. msrp is a list price the site does not show on the page and can sit below the price.
- Not available: sorting, reviews, questions, price history.

Every Global Industrial operation costs 1 credit; credits_used says what was charged. Every operation carries a 180-second request timeout (usually 5 to 60 seconds). Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: MSC Industrial Supply, 5 operations.** MSC Industrial Supply (mscdirect.com, the US metalworking and MRO distributor), United States, prices in USD: the Web Price as shown, the per-quantity price (for example per 100), a unit price computed by Scavio, the minimum order and order multiple.

- **Search Products** and **Get Category Products**: 24 a page, pages 1 to 400, MSC's 6 sorts (captured 2026-11-28: drill bit matched 132,055 products).
- **Get Product** by MSC# or link: specs, documents, country of origin, compliance notices and alternates (captured 2026-11-28: a Hertel jobber drill bit at 1.53 USD each, minimum and multiple of 12).
- **Get Clearance**: the Clearance Specials or Web Specials list as MSC publishes it, with no end dates.
- **Get Locations**: MSC's distribution, inventory, office and affiliate locations with their business phone numbers, by type, state and country. These are not pickup stores, and MSC publishes no per-branch stock (captured 2026-11-28: 63 locations).
- Not available: review text, account pricing, delivery estimates.

Every MSC operation costs 5 credits; credits_used says what was charged. Search Products, Get Category Products and Get Product carry a 300-second request timeout (calls usually take 4 to 30 seconds); Get Clearance and Get Locations 180 seconds. Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Zoro, 6 operations.** Zoro (zoro.com, the US online industrial and business supply store, part of Grainger), United States, prices in USD: the unit price, the selling unit and pack size, and the order-multiple price, labelled.

- **Search Products**, **Get Category Products** and **Get Brand Products**: 36 a page, pages 1 to 100, in Zoro's order (captured 2026-11-28: 3m n95 respirator matched 145 products; Mcr Safety listed 2,901).
- **Get Product** by Zoro number or link: UPC, specs, documents, variants and shipping restrictions (captured 2026-11-28: MCR Safety BearKat safety glasses at 1.39 USD each, sold in multiples of 12).
- **Get Availability**: the stock status and delivery estimate the product page shows; Zoro shows no unit counts. **Get Reviews**: the rating summary and the first 5 reviews, without reviewer names (captured 2026-11-28: 4.86 from 50 ratings).
- Not available: search suggestions, filters, more review pages, price history.

Every Zoro operation costs 1 credit; credits_used says what was charged. Get Availability and Get Reviews carry a 240-second request timeout (usually 60 to 120 seconds; a failed call is not charged and can be retried); the others 180 seconds. Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.104.0

**3 new operations, no new resources:** Lojas Renner, C&A Brasil and Dafiti each gain **Get Reviews**. No existing operation changed.

- **Get Reviews** returns the customer reviews of one product as the store's product page shows them: rating, title, text, the review date, the date of the order the review is linked to, whether the customer recommends it, helpful votes, photos, the store's follow-up questions (size, fit) with the customer's answer, and the store's reply. Up to 100 per page, sorted newest or most helpful, filtered positive (ratings 3 to 5), negative (ratings 1 to 2), with photos or one star rating.
- **Lojas Renner** by product ID or link: the store's average and count (no star histogram). **C&A Brasil** by product ID: the star histogram, positive, negative and with-photo counts, and the size and colour bought where the review carries it. **Dafiti** by SKU (or product ID or link, slower): the star histogram and the same counts.
- Reviews can lag the product page by up to 4 hours. Reviewer names are never returned. No questions and answers. Captured 2026-11-28: a C&A white low-top sneaker rated 4.5 from 1189 reviews; a Dafiti Santa Lolla sneaker rated 4.7 from 477; a Lojas Renner satin shirt rated 4.6 from 742.
- Get Product on the three resources now points at Get Reviews for the reviews.

Each Get Reviews call costs 1 credit; credits_used says what was charged. Usually 2 to 20 seconds (Dafiti by product ID or link 10 to 70 seconds). Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.103.0

**6 new resources, 44 operations:** C&A Brasil, Lojas Renner, Pichau, Dafiti, Riachuelo, Petz. All are new resources; no existing operation changed.

**New resource: C&A Brasil, 10 operations.** C&A Brasil (cea.com.br, the Brazilian arm of the C&A fashion chain), Brazil only, prices in BRL: keyword search, category, brand and promotion-collection listings with the price, list price, Pix price (Pix is Brazil's instant payment) and every size's own price and capped online quantity; the filter values; search suggestions; the department tree; one product; a delivery quote by CEP; and the pickup points near a CEP.

- **Search Products**, **Get Category Products**, **Get Brand Products** and **Get Deals** (one promotion collection by ID): up to 24 a page, pages 1 to 50, the site's 8 sorts (captured 2026-11-27: vestido matched 13549 products).
- **Get Product** by product ID, size SKU, slug or URL: every size with its price, Pix price and the site's capped online quantity (a round 100, 10000 or 99999 means plenty; not a store's units), each payment method's longest plan and specifications (captured 2026-11-27: an oversized cotton t-shirt at 99.99 BRL in 5 sizes).
- **Get Shipping**: the delivery quote for one size to a CEP, with the stores near it that can hand the size over (captured 2026-11-27: free delivery to CEP 01310-100 in 6 business days, 5 nearby stores). **Get Pickup Points**: C&A stores and third-party pickup lockers (Clique Retire) near a CEP, with hours.
- **Get Facets**, **Get Search Suggestions** and **Get Categories**. Collections are returned as IDs only.
- Not available: reviews (no texts, no aggregate), EAN, store unit counts, price history.

Every C&A Brasil operation costs 1 credit; credits_used says what was charged. Listings carry a 300-second request timeout (they usually take 5 to 100 seconds); the others 180 seconds. Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Lojas Renner, 6 operations.** Lojas Renner (lojasrenner.com.br, the Brazilian fashion retailer), Brazil only, prices in BRL: keyword search, category listings and product lists with the stock level the site lists and units sold in the last 15 days; one product with per-size availability flags; one size's price; and the stores for a CEP.

- **Search Products**, **Get Category Products** and **Get Deals** (every discounted product by default, or another list): 48 a page, pages 1 to 200, the site's 8 sorts and refinement Filters (category, seller, brand, size, colour, gender, region) (captured 2026-11-27: camiseta matched 9468 products).
- **Get Product**: price, the Cartao Renner and other-card installments, the rating aggregate and every size's availability flags, not unit counts (captured 2026-11-27: a pair of trousers at 199.90 BRL, list 219.90, rated 4.4 from 21 reviews). **Get SKU Price**: one size's price and flags.
- **Get Stores**: the stores for a CEP's city or region; stores outside the CEP's state that the site returns are left out with a note (captured 2026-11-27: 5 stores for CEP 01310-100).
- Not available: review texts, shipping quotes, search suggestions, deal dates, store coordinates, price history.

Every Lojas Renner operation costs 1 credit; credits_used says what was charged. Listings are slow at the source (usually 30 to 200 seconds) and carry a 300-second request timeout; the others 240 seconds. Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Pichau, 11 operations.** Pichau (pichau.com.br, Brazil's PC-parts store), Brazil only, prices in BRL: keyword search, category, brand and deal listings with the card price, the Pix price, the list price and a running promotion's units left; one product; the same page as loaded, with FPS benchmarks and component lists; reviews; card plans; coupons; the category menu; and search suggestions.

- **Search Products** (a keyword the site sends to a category is followed, with redirected_to), **Get Category Products**, **Get Brand Products** and **Get Deals** (Black Friday, Open Box or another campaign): 36 a page, by price or name, Filters (JSON) (captured 2026-11-27: rtx 5060 matched 1385 products; Black Friday held 1467).
- **Get Product**: card, Pix and list price, the running offer with its end and units left, specs, EAN and warranty (captured 2026-11-27: an INNO3D RTX 5060 card at 3159.99 BRL by Pix, 3717.64 by card, 2 units left in a Black Friday offer ending 2026-11-30).
- **Get Product Live**: the page as a visitor sees it, with live promotion units, the FPS benchmarks shown on PCs and a prebuilt PC's or kit's components (captured 2026-11-27: 22 component groups and FPS for 14 games on a Pichau prebuilt PC). Slower: 30 to 160 seconds.
- **Get Reviews** (10 a page, by stars or with media, no reviewer names), **Get Installments** (every card plan, including the discounts on short plans), **Get Coupons**, **Get Categories** and **Get Search Suggestions**.
- Not available: shipping by CEP, stores, stock unit counts, the PC builder, price history.

Every Pichau operation costs 1 credit; credits_used says what was charged. Every operation carries a 300-second request timeout except Get Reviews (120 seconds). Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Dafiti, 6 operations.** Dafiti (dafiti.com.br, the Brazilian fashion marketplace), Brazil only, prices in BRL: keyword search, category and brand listings and the outlet; one product with every size's stock and delivery type; and every size of a product with its stock.

- **Search Products**, **Get Category Products**, **Get Brand Products** and **Get Deals** (the outlet): 48 a page plus the sponsored slots, the site's 5 sorts. The site matches searches loosely, so a search with no close match can still list related products (captured 2026-11-27: vestido matched 19233 products).
- **Get Product** by product ID, SKU or URL: Pix, card and list price, the seller by store name only, every size with its stock, the other colours and specs (captured 2026-11-27: an Asics Gel 1130 sneaker at 389.99 BRL by Pix, 4 of 11 sizes in stock).
- **Get Sizes and Stock**: faster, for a stock check. Units are exact from 0 to 10; above that the site gives "more than 10", not a count. delivery_type is Dafiti's own stock, fulfillment or drop shipping.
- Not available: review texts, shipping quotes, search suggestions, Dafiti Colombia, price history.

Every Dafiti operation costs 1 credit; credits_used says what was charged. Listings and Get Product carry a 300-second request timeout (listings usually take 15 to 160 seconds); Get Sizes and Stock 180 seconds. Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Riachuelo, 4 operations.** Riachuelo (riachuelo.com.br, the Brazilian fashion retailer), Brazil only, prices in BRL: keyword search across the whole site, category listings and campaign pages with the price, list price, discount and every colour and size with the site's sold-out flag and the units it lists; and one product with the rating summary and the reviews the page shows.

- **Search Products**, **Get Category Products** and **Get Deals**: 24 a page, pages 1 to 500, the site's 6 sorts and Filters (JSON) (size, colour, gender, subcategory, brand, category group). total includes sold-out products (captured 2026-11-27: vestido matched 1204 products; feminino held 9006).
- **Get Deals**: by default a department's Black Friday page (feminino, masculino or infantil), or another campaign page by path. Campaign pages are seasonal and carry no start or end dates (captured 2026-11-27, Black Friday week: the masculino page held 627 products).
- **Get Product** by SKU or URL: price, list price, attributes, composition, the rating summary and the reviews the product page shows, without reviewer names (captured 2026-11-27: a pair of wide-leg trousers at 79.99 BRL, list 159.99, rated 5 from 11 ratings). The product page lists no stock per size; listing items carry it.
- Not available: more review pages, shipping quotes by CEP, store stock, stores, search suggestions, price history.

Every Riachuelo operation costs 1 credit; credits_used says what was charged. Search Products carries a 300-second request timeout (keyword searches usually take 5 to 90 seconds); the others 180 seconds. Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Petz, 7 operations.** Petz (petz.com.br, the Brazilian pet store of Grupo Petz Cobasi), Brazil only, prices in BRL: keyword search, category and brand listings and the deals with the price, list price, the Assinatura Petz (repeat delivery) price, the Clubz member price and the stock Petz shows; one product with every size or variant; and the store directory.

- **Search Products**, **Get Category Products**, **Get Brand Products** and **Get Deals** (the deals page or one of its collections): 20 a page, pages 1 to 50, by relevance, price or newest. A search counts at most 1,000 products (total_capped) (captured 2026-11-27: ração golden matched 72 products; cachorro/racao held 978).
- **Get Product** by product ID or URL: prices, the Assinatura Petz price, stock_units capped at 100 (stock_capped means 100 or more), every size or variant with its own prices and stock, specs, the rating with star counts and the 3 latest reviews without reviewer names (captured 2026-11-27: a Selections For Pet dog food, 3 kg, at 46.39 BRL, list 57.99, in 3 sizes).
- **Get Stores**: every Petz store, narrowed by state and city, with address, phone, hours and whether online orders can be picked up there (captured 2026-11-27: 269 stores, 128 in SP). **Get Store**: one store's page.
- Not available: per-store stock or prices, prices by CEP, more review pages, search suggestions, Pix prices, installments, shipping, price history.

Every Petz operation costs 1 credit; credits_used says what was charged. Every operation carries a 300-second request timeout (listings usually take 50 to 150 seconds, the others 30 to 95). Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.102.0

**4 new resources, 43 operations:** Terabyteshop, Cobasi, Netshoes, Estante Virtual. All are new resources; no existing operation changed.

**New resource: Terabyteshop, 9 operations.** Terabyteshop (terabyteshop.com.br, Brazil's PC-parts store), Brazil only, prices in BRL: keyword search, category and brand listings and the deal listings with the card price, the Pix price (Pix is Brazil's instant payment), the list price and installments; one product with every card plan, warranty and a running deal's units left; reviews; the active coupons; the site's top search terms; and the Full Custom PC builder.

- **Search Products**: up to 100 a page. The site's search ignores sorting, so Scavio sorts the returned page and a note says so (captured 2026-11-27: rtx 5060 matched 162 products, the first an RTX 5060 Ti card at 4199.99 BRL by Pix).
- **Get Category Products**, **Get Brand Products** and **Get Deals** (Black Friday, Open Box, Free Shipping): 30 a page, the site's order or by price, Subcategory and spec Filters (JSON) (captured 2026-11-27: the Black Friday listing held 6767 products).
- **Get Product**: card total, Pix price, every card plan, warranty, the deal's end and units left, specs and the 5 newest reviews (captured 2026-11-27: a Gigabyte GS24F14 monitor at 549.99 BRL by Pix, 6 units left in a Black Friday offer ending 2026-11-30). **Get Reviews**: 5 a page, no reviewer names.
- **Get Coupons** (all, by coupon category or one code with the products it covers), **Get Trending Searches** and **Get PC Builder** (platforms, component groups and options with availability per distribution center; builder prices are the builder's own and can differ from the product page).
- Not available: shipping by CEP (quoted in the cart), stores (it has none), stock unit counts, price history.

Every Terabyteshop operation costs 1 credit; credits_used says what was charged. Search, product and listings carry a 240-second request timeout (they usually take 5 to 30 seconds, up to about 90); the others 120 seconds. Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Cobasi, 11 operations.** Cobasi (cobasi.com.br, the Brazilian pet store of Grupo Petz Cobasi), Brazil only, prices in BRL: keyword search, category and brand listings and the deals page; one product with every size's price and, when it can be bought on subscription, the Compra Programada price; reviews and questions; pickup and delivery for one SKU at a CEP; search suggestions; the store directory and one store.

- **Search Products**, **Get Category Products**, **Get Brand Products** and **Get Deals**: 20 a page, up to page 50, sorted and filtered (captured 2026-11-27: racao golden matched 237 products; the deals page held 1293).
- **Get Product**: each size's price, EAN, price per measure and subscription price when offered (captured 2026-11-27: a Formula Natural Fresh Meat dog food, 1 kg at 59.99 BRL, list 74.99). **Get Reviews** and **Get Questions**: 4 a page, no reviewer or asker names.
- **Get Pickup and Delivery**: the stores near a CEP that can hand the SKU over and the delivery options; flags, not unit counts (captured 2026-11-27: 11 pickup stores near CEP 01310-100, ready in 45 minutes, or delivery for 7.90 BRL in 2 business days).
- **Get Stores** (253 captured 2026-11-27), **Get Store** (hours, services) and **Get Search Suggestions**.
- Not available: Pix prices, per-store prices or stock, marketplace sellers, deal validity dates, price history.

Every Cobasi operation costs 1 credit; credits_used says what was charged. Listings, product, stores and store carry a 300-second request timeout (they take 10 to 90 seconds); the others 120 seconds. Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Netshoes, 11 operations.** Netshoes (netshoes.com.br, Brazil's sporting-goods store, part of Magalu), Brazil only, prices in BRL: keyword search and list pages; one product with every size and every seller's offer; the offers, online stock and delivery options for one size; reviews and questions; the daily deal; a marketplace seller; and the popular searches.

- **Search Products** (100 a page) and **Get List Products** (45 a page, tenis-black-friday by default): the site's 7 sorts, Brand, Gender, Size, Seller, a price range and Filters (JSON) (captured 2026-11-27: tenis corrida filtered to nike matched 214 products; tenis-black-friday held 736).
- **Get Product**: card price, the Pix price where a Pix promotion applies, every size with EAN and every seller's offer (captured 2026-11-27: an Adidas Racer TR23 at 249.99 BRL, list 499.99, in 8 sizes). **Get Offers** for one size.
- **Get Online Stock** and **Get Shipping** use the size's buy-box offer, whose price can differ by a few reais from the price Get Product shows (captured 2026-11-27: 549 units of size 38 online; free delivery to CEP 01310-100 in 3 days).
- **Get Reviews** (13 a page, by stars or with photos), **Get Questions**, **Get Daily Deal** (no prices: send its product IDs to Get Product), **Get Seller** (company name, CNPJ, business address, rating; no contacts) and **Get Popular Searches**.

Every Netshoes operation costs 1 credit; credits_used says what was charged. Search and list pages carry a 240-second request timeout (they usually take 2 to 30 seconds); the others 180 seconds. Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Estante Virtual, 12 operations.** Estante Virtual (estantevirtual.com.br, Brazil's used and new book marketplace, part of Magalu), Brazil only, prices in BRL: search, category and list pages; the book for an ISBN; one book with its lowest used and new copy; every copy of a book on sale; one copy; a delivery quote to a CEP; a sebo's (second-hand bookshop's) page, catalogue and reviews; and the sebo directory.

- **Search Books** and **Get Category Books**: 44 a page, 6 sorts, used or new, author, publisher, city, price and Filters (JSON) (captured 2026-11-27: dom casmurro matched 3915 books). **Get List Books**: black-friday by default, 42 a page.
- **Get Book by ISBN** (check digit verified, so a typo is not charged) and **Get Book** (captured 2026-11-27: 1984, ISBN 9788535914849, had 198 used and 62 new copies, from 18 BRL used and 21.90 BRL new).
- **Get Copies**: up to 50 a page, cheapest first; Include Sellers adds each copy's seller and is billed ceil((1 + copies) / 5) credits (10 copies = 3). **Get Copy** and **Get Shipping** (captured 2026-11-27: 19.34 BRL to CEP 01310-100 in 9 days).
- **Get Seller**, **Get Seller Books**, **Get Seller Reviews** and **Get Sellers** (captured 2026-11-27: 1258 in Sao Paulo city). Sellers appear by shop name with city and state, marked private or business; reviewer names are never returned.
- Not available: search suggestions, questions, stores, a was-price, Pix prices, price history.

Every Estante Virtual operation costs 1 credit except Get Copies with Include Sellers; credits_used says what was charged. Every operation carries a 240-second request timeout (most calls take 2 to 30 seconds, up to 70 when the site is busy). Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.101.0

**3 new resources, 28 operations:** Enjoei, Atacadao, Carrefour Brasil. All are new resources; no existing operation changed.

**New resource: Enjoei, 9 operations.** Enjoei (enjoei.com.br, Brazil's second-hand fashion marketplace), Brazil only, prices in BRL: listing search and department, category and subcategory listings with the price, the price before the seller's discount, size, condition and shipping type; the category tree; one listing with its make-an-offer range; a seller's shop with its counters, rating and on-time delivery history; the shop's listings on sale, sold listings and buyer reviews; and search suggestions.

- **Search Listings** and **Get Category Listings**: 30 a page by cursor (send next_cursor in Cursor), 4 sorts, Brand, clothing, waist and shoe sizes, a price range in BRL, Condition, Listed Within, Store Kind and a discount range; Enjoei's totals stop at 10000 (captured 2026-11-27: vestido farm reached the cap, the first a used FARM linen midi dress at 199 BRL). There is no colour filter: put the colour in the query.
- **Get Product**: by product ID or link; price, list price, installments, the make-an-offer range the seller accepts, sizes, brand, condition, photos and the seller's handle (captured 2026-11-27: a used FARM dress at 75 BRL, list 90, offers accepted from 45 to 74 BRL).
- **Get Shop**, **Get Shop Listings**, **Get Shop Sold Listings** and **Get Shop Reviews**: by handle; counters, rating and on-time delivery history; listings on sale; sold listings with the listed price, 40 a page, up to 50 pages, no sold date; reviews all, positive or negative with the star and feedback-tag summary (captured 2026-11-27: utstore, 706 listings on sale, 1998 sold, rated 4.7 from 809 reviews).
- **Get Categories** and **Get Search Suggestions**.
- Sellers appear by @handle only: names, avatars and cities are never returned, nor reviewer names. Not available: shipping quotes by CEP (they need a signed-in buyer), product comments, a site-wide sold search, coupons, price history.

Every Enjoei operation costs 1 credit; credits_used says what was charged. Search, category, shop listings and suggestions carry a 240-second request timeout (they usually take 10 to 40 seconds, up to about two minutes); the others 120 seconds. Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Atacadao, 10 operations.** Atacadao (atacadao.com.br, the Brazilian cash-and-carry wholesale chain of Grupo Carrefour Brasil), Brazil only, prices in BRL: keyword search and category listings priced at the store you choose, with the unit price, every quantity tier and the case size; one product by SKU, EAN, product ID, slug or link; the filter values with the store's counts; the pickup stores near a CEP or a point; the store directory; one store in full; each store's flyers as links; search suggestions; and the department tree.

- **Search Products** and **Get Category Products**: up to 100 a page, pages 1 to 50, 8 sorts, Category, Brand, Collection, a price range and Filters (JSON) from **Get Facets** (captured 2026-11-27: arroz at the Tatuape store matched 52 items, the first the Arroz Branco Camil Tipo 1 5kg at 20.29 BRL).
- Prices are the online prices of the store in Store ID (from **Get Stores Near** or **Get Stores**); without one, the site's default store (atacadaobr60, Vila Maria, Sao Paulo). price_tiers lists every quantity tier the store gives; there is no was-price (captured 2026-11-27: the Arroz Branco Namorado Tipo 1 5kg was 21.89 BRL for 1 unit and 21.39 BRL each from 6).
- **Get Stores Near**: the pickup stores near a CEP or a point, nearest first, with hours (captured 2026-11-27: 33 near CEP 01310-100, the nearest 4.9 km away). **Get Stores**: the directory by state and city. **Get Store**: services, payment methods and meal vouchers.
- **Get Flyers**: the store's current flyers with validity dates; the PDF is returned as a link, not opened (captured 2026-11-27: 6 Black Friday flyers at store 340). **Get Search Suggestions** and **Get Categories**.
- Not available: the business (CNPJ) channel, store stock and unit counts, reviews, Q&A, price history.

Every Atacadao operation costs 1 credit; credits_used says what was charged. Every operation carries a 120-second request timeout (most calls take 2 to 20 seconds). Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Carrefour Brasil, 9 operations.** Carrefour Brasil (carrefour.com.br: the Mercado grocery site and the www marketplace) through Site, Brazil only, prices in BRL, separate from the Carrefour (France) resource: keyword or EAN search, category listings and collections with the price, list price, single-payment price, seller and stamps, sponsored placements kept apart; one product with every seller and payment-method prices; delivery and pickup options to a CEP; the pickup stores; search suggestions; the coupon page; and the department menu.

- **Search Products**, **Get Category Products** and **Get Collection Products** (themed and deal lists): 15 a page, pages 1 to 50, 8 sorts, Filters (JSON) from facets and a price range in whole reais (captured 2026-11-27: the Mercado rice category held 100 items, the first the Arroz Branco Camil Tipo 1 5kg at 23.99 BRL).
- On Mercado, CEP or Store (a store_id from **Get Stores**) gives that region's prices and assortment; without them, the site's default prices (price_scope says which). www prices are national.
- **Get Product**: by item ID or link; every seller, payment_offers (the site's prices for one payment method, such as the Carrefour card or Pix, Brazil's instant payment), promotions as given, specs and variants (captured 2026-11-27: the Arroz Branco Longo-fino Tipo 1 Tio Joao 1 Kg at 6.59 BRL with a Carrefour card offer of 30% off).
- **Get Delivery Options**: one item from one seller to a CEP, with nearby pickup stores and their hours (captured 2026-11-27: 10.90 BRL delivery in 2h to CEP 01310-100, free pickup 1.15 km away). **Get Coupons**: codes, values, expiry and rules as published. **Get Stores**, **Get Search Suggestions** and **Get Categories**.
- Availability is a flag, never a unit count. Not available: reviews and questions (the site has none), flyers, a store locator with hours, price history.

Every Carrefour Brasil operation costs 1 credit; credits_used says what was charged. Every operation carries a 180-second request timeout (most calls take 2 to 25 seconds on Mercado, up to about 50 on www). Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.100.0

**10 new resources, 88 operations:** KaBuM!, Magazine Luiza (Magalu), Casas Bahia, Buscape + Zoom, Drogasil + Droga Raia, Reclame Aqui, Leroy Merlin, Natura, O Boticario + Eudora, Centauro. All are new resources; no existing operation changed.

**New resource: KaBuM!, 7 operations.** KaBuM! (kabum.com.br, the Brazilian computer and electronics retailer, part of Magalu), Brazil only, prices in BRL: keyword search and category listings with KaBuM!'s sorts and facet filters; the departments and their category trees; one product with the card and Pix prices, every payment plan, the running offer, stock, specs and the seller; delivery options to a CEP; customer reviews; and offer campaigns. See the [KaBuM! API page](https://scavio.dev/kabum-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products** and **Get Category Products**: up to 100 a page, 5 sorts, Filters (JSON) from facets, price range in BRL (captured 2026-11-27: cadeira gamer gave 648 results, the first at 433.32 BRL card / 389.99 BRL Pix; hardware/placa-de-video-vga held 459 products).
- **Get Product**: by product code or link; card price, Pix (Brazil's instant payment) / boleto price, list price, payment plans, the running offer with units left, stock, specs and the seller with business name, CNPJ and seller score (captured 2026-11-27: the Cadeira Gamer Husky Storm 100, rated 4.8 from 159 reviews).
- **Get Shipping Quote**: one unit to a Brazilian CEP (postal code), with price and arrival date per option (captured 2026-11-27: 4 options to CEP 01310-100, from 34.59 BRL).
- **Get Reviews**: newest or oldest, up to 50 a page, by stars, with KaBuM!'s own summary as given; no reviewer names. **Get Categories**: the departments or one department's tree.
- **Get Offers**: the products of a campaign (blackfriday, ofertaskabum) with offer units left and sold (captured 2026-11-27: Black Friday held 620 products).
- Prices are as a visitor who is not signed in sees them: Prime-member prices are never returned. Not available: store pickup, price history.

Every KaBuM! operation costs 1 credit; credits_used says what was charged. Every operation carries a 120-second request timeout (most calls take 2 to 15 seconds). Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Magazine Luiza, 8 operations.** Magazine Luiza (magazineluiza.com.br, Magalu, the Brazilian retailer and marketplace), Brazil only, prices in BRL: keyword search, category listings and deal selections with the card price, the Pix price, coupons and each deal's timer; one product with every payment plan, the seller's details and answered questions; reviews; search suggestions; and the physical stores with one store's address and phone. See the [Magazine Luiza API page](https://scavio.dev/magalu-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products**, **Get Category Products** and **Get Deals** (the daily deals or a campaign selection such as blackfriday2026): 40 items a page, pages 1 to 25, 8 sorts, Brand, Seller (Magalu or a marketplace seller), price range, Min Rating, Black Friday Only, Promotion and Attributes (JSON) from the facets; sponsored cards are flagged (captured 2026-11-27: geladeira frost free counted 1000 results; the Geladeira Refrigerador subcategory held 616 products; the daily deals held 353 items).
- Prices: the card price, the Pix price (Brazil's instant payment) and the regular price when a lower one applies, plus coupons and deal_starts_at / deal_ends_at as the site gives them (captured 2026-11-27: the LG Frost Free Smart Inverse 462L at 3893.68 BRL by card or 3699 BRL by Pix).
- **Get Product**: by product ID or link; every payment plan, coupons, the seller's legal name, CNPJ, score and sales, variants, specs and answered questions (no names). Availability is the site's flag, never a unit count.
- **Get Reviews**: 4 sorts, up to 50 a page, with the star distribution, aspect ratings and Magalu's own summary; no reviewer names, no star filter. **Get Search Suggestions**: up to 10 completions.
- **Get Stores** and **Get Store**: the stores in a state (UF), optionally a city, and one store's address, CEP and phone (captured 2026-11-27: 513 stores in Sao Paulo state).
- Not available: shipping by CEP, store pickup, store stock, store hours, the Full filter, GTINs, price history.

Every Magazine Luiza operation costs 2 credits; credits_used says what was charged. Search, category, deal and product operations carry a 270-second request timeout (they usually take 10 to 60 seconds, deal pages up to 161 seconds on Black Friday 2026); the others 120 seconds. Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Casas Bahia, 4 operations.** Casas Bahia (casasbahia.com.br, the Brazilian retailer of Grupo Casas Bahia) with its Extra and Ponto storefronts through Storefront, Brazil only, prices in BRL: keyword search, category, deal collection and seller lists with the storefront's sorts and filters; one product with every seller, the Pix price and every installment plan; and each storefront's category menu. See the [Casas Bahia API page](https://scavio.dev/casasbahia-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products** and **Get Category Products**: 20 items a page, pages 1 to 500, 5 sorts, Filters (facet filter values from a previous answer), Own Store Only and a price range, sponsored placements kept apart; Get Category Products also takes deal collections and seller lists (captured 2026-11-27: geladeira frost free gave 1170 results plus 8 sponsored placements; Eletroportáteis counted 10,000+ products).
- List items carry no prices: run **Get Product** with an item's SKU for the price, list price, Pix price (Brazil's instant payment), installment plans, store card plan and every seller, with availability flags, specs, variants, the rating summary with the storefront's own review summary, the 3 reviews and 3 questions on the page (captured 2026-11-27: the Smart TV 55" TCL 55P755 rated 4.9 from 759 reviews with 135 questions).
- **Get Categories**: the storefront's menu with the path each category takes (captured 2026-11-27: 8 groups and 39 categories).
- Casas Bahia, Extra and Ponto share one catalog; own-store prices and review counts can differ per storefront. No reviewer names. Not available: reviews past the page's 3, freight by CEP, store lists, unit counts, price history.

Every Casas Bahia operation costs 2 credits; credits_used says what was charged. Every operation carries a 180-second request timeout (most calls take 10 to 60 seconds). Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Buscape + Zoom, 12 operations.** Buscape and Zoom (buscape.com.br and zoom.com.br, Brazil's price comparison sites, one catalog), chosen with Site, prices in BRL: search, category and deal listings; the category tree; one product with the offers on the page and the site's price tip; every store offer; daily lowest-price history; the lowest current price; campaign landings; a store's coupons; freight estimates to a CEP; and search suggestions. See the [Buscape + Zoom API page](https://scavio.dev/buscape-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search**, **Get Category Products** and **Get Deals**: up to 100 a page, 5 sorts, Filters (JSON) from facets, price range, category IDs, marketplace and best-selling store (captured 2026-11-27: geladeira gave 4053 results, the first from 2308 BRL across 5 stores; a deals list held 305 items).
- **Get Product**: specs, the offers on the page, 40 days of prices, the site's price tip, the editors' pros and cons and up to 10 store reviews, as given; no reviewer names (captured 2026-11-27: the iPhone 16 128GB with 22 offers from 6 stores).
- **Get Offers**: every store offer, 4 sorts and variant filter, up to 50 a page (captured 2026-11-27: 54 offers from 5 stores for one refrigerator). **Get Lowest Price**: the lowest current price with its store and stock.
- **Get Price History**: the day's lowest price and its store for 40 days or 3 to 12 months (captured 2026-11-27: 5057.99 down to 4299 BRL over 40 days).
- **Get Deal Landing**, **Get Store** (cashback and the coupons the page lists), **Get Shipping Estimate** (freight per store offer to a Brazilian CEP, with State and City) and **Get Suggestions**.
- Store and coupon links are not returned. Not available: store ratings (the sites publish none), review paging.

Every Buscape + Zoom operation costs 1 credit; credits_used says what was charged. Every operation carries a 180-second request timeout (most calls take 1 to 9 seconds, page reads up to about 80). Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Drogasil + Droga Raia, 11 operations.** Drogasil and Droga Raia (drogasil.com.br and drogaraia.com.br, the pharmacy chains of RD Saude), chosen with Site, Brazil only, prices in BRL: search and category listings; the menu tree; one product with its price ladder, variants and regulatory flags as given; bulk prices; store pickup availability; stores near a CEP and the store locator; customer reviews; deals and coupons; and search suggestions. See the [Drogasil + Droga Raia API page](https://scavio.dev/rdsaude-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products** and **Get Category Products**: by keyword, product code or EAN, 24, 36 or 48 a page, 3 sorts, brand, seller, highlight, pickup store, price and Facets (JSON) filters (captured 2026-11-27: protetor solar on Drogasil gave 5583 results, the first at 84.99 BRL).
- **Get Product**: by SKU or link; price, list price, the price ladder (offers, quantity discounts, lab programs, payment discounts as given), variants, kit, the marketplace seller's business name and the regulatory flags exactly as the site gives them (captured 2026-11-27: the Kit Nivea Sun FPS 50 at 43.99 BRL). **Get Prices**: up to 48 product codes in one call.
- **Get Store Availability**: store pickup yes or no for products at stores, up to 5 checks, no unit counts. **Get Stores**: the 6 nearest stores to a Brazilian CEP (postal code). **Search Stores**: the locator (about 4,000 stores) by state, city, neighborhood or text, filtered by 24 hours, parking and Farmacia Popular.
- **Get Reviews**: up to 50 a page, by stars, with the site's own summary and tags as given; no reviewer names (captured 2026-11-27: an Episol sunscreen powder averaged 4.82 from 164 reviews).
- **Get Deals**: Oferta do Dia, % Especial, Black Friday, the running coupons or one coupon's products (captured 2026-11-27: NIVEABRAND covered 195 products). **Get Categories** and **Get Suggestions**.
- Prices are the site's default online price, the same at every store. Not available: unit counts, per-store prices, deal end dates, price history.

Every Drogasil + Droga Raia operation costs 1 credit; credits_used says what was charged. Every operation carries a 180-second request timeout (most calls take 2 to 15 seconds, the menu and the locator up to 35). Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Reclame Aqui, 8 operations.** Reclame Aqui (reclameaqui.com.br, Brazil's company complaint and reputation site), Portuguese text as published: company search; one company's reputation; a company's complaints; one complaint's thread; complaints across every company; the site-wide rankings; and segment rankings. Consumer names and contact details are never returned. See the [Reclame Aqui API page](https://scavio.dev/reclameaqui-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Companies** and **Get Company**: reputation for 5 periods (complaints, answered and solved percent, would do business again, final score, average answer time, status RA1000 to Not Recommended), main problems, segment ranking and 6 months of history (captured 2026-11-27: Nubank over 6 months had 56825 complaints, 93.2% solved, RA1000).
- **Get Company Complaints**: by Company ID or shortname, newest first, the site's status tabs, Category, Product and Problem IDs, Black Friday purchases and a keyword, 5 or 10 a page up to offset 500, with the exact total (captured 2026-11-27: Nubank had 164495 resolved complaints).
- **Get Complaint**: one complaint with company answers, consumer replies and the final evaluation. **Search Complaints**: across every company, with the companies the matches are about (captured 2026-11-27: iphone quebrado matched 3774 complaints).
- **Get Rankings**: the 11 site-wide lists of 20. **Get Segments** (165 segments, 15 main segments) and **Get Segment Ranking** (best and worst of a segment, 10 a page).
- Consumer names, emails, IPs, phones and cities are never returned; a name in a company's greeting is replaced with [nome]. Not available: consumer identities, other sort orders.

Every Reclame Aqui operation costs 1 credit, Get Company Complaints 2 by shortname (3 when the search misses it); credits_used says what was charged. Every operation carries a 120-second request timeout. Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Leroy Merlin, 13 operations.** Leroy Merlin (the home improvement retailer of the ADEO group) through Country: Brazil (BRL, prices per price region) and Italy, Spain, Portugal, Poland, Romania and France (EUR, PLN, RON), in each market's language: keyword search and category listings; Leroy Merlin Italia's offers page; one product with its price, unit, specifications and marketplace offers; exact store stock with the aisle in Brazil; stores and one store's hours; reviews; and, in Brazil, delivery quotes, CEP addresses, the price regions and the department tree. See the [Leroy Merlin API page](https://scavio.dev/leroymerlin-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search** (not France) and **Get Category Products**: Region required in Brazil, 3 sorts, Page and Filters (JSON) from filters_available in Europe; European pages carry full details for the first products only (18 of 48 in most markets, all 48 in Romania), the rest as IDs for Get Product (captured 2026-11-27: furadeira in grande_sao_paulo gave 401 results; an Italian impact drivers category held 358 products). **Get Offers**: Leroy Merlin Italia's offers page (captured 2026-11-27: 923 products).
- **Get Product**: by reference number or link (France needs the link); in Brazil the region's price, unit, package, installments and store stock per store; in Europe price excluding VAT, unit price and promotion dates as given, deliveries and marketplace offers (captured 2026-11-27: a Wap cordless drill at 129.90 BRL, in stock at 12 of 16 stores).
- **Get Store Stock**: Brazil only, exact units, the aisle and pickup at every store of a price region or one store (captured 2026-11-27: 469 units across 4 Rio de Janeiro stores). Prices are set per region, not per store.
- **Get Stores** and **Get Store**: Brazil by state, region or a point; Europe (not Spain) the 10 stores nearest a city, postcode or point (captured 2026-11-27: Milano listed 10 stores, the nearest at 9.4 km).
- **Get Reviews**: Brazil 6 a page by most helpful; Italy, Portugal, Poland and Romania 8 a page with 4 sorts and a star filter; no reviewer names (captured 2026-11-27: an Italian product averaged 4.6 from 295 reviews).
- **Get Shipping Quote**, **Get Address for CEP**, **Get Regions** and **Get Categories**: Brazil only (captured 2026-11-27: CEP 01310-100 quoted 9.90 BRL standard in 1 day and free pickup in 2 hours). **Get Suggestions**: Italy, Spain, Portugal and Poland.
- Not available: search in France, reviews in Spain and France, store stock outside Brazil, Ukraine and Greece, price history.

Leroy Merlin operations are billed on what the request spent in its market: Brazil 1 credit, Italy 1 (Get Product and Get Category Products 2), Romania 1, Spain, Portugal and Poland 2, France 5; credits_used says what was charged. Every operation carries a 270-second request timeout (Brazil search and category can take up to 240 seconds). Failed calls and refused inputs are not charged; a not-found is charged what it spent.

**New resource: Natura, 7 operations.** Natura (the Brazilian beauty brand of Natura &Co) on its own storefronts through Country: Brazil (BRL, default), Argentina (ARS), Chile (CLP), Colombia (COP), Mexico (MXN) and Peru (PEN), in each market's language: keyword search, category listings and the Black Friday campaign listing; the category menu; one product with its shades, kit contents and ingredients; search suggestions; and the physical stores in Brazil. See the [Natura API page](https://scavio.dev/natura-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products**, **Get Category Products** and **Get Deals**: up to 100 a page, pages 1 to 200, the market's own sorts (not every market offers every sort), Filters (JSON) from the facets and a price range in the market's currency (captured 2026-11-27: perfume in Brazil gave 522 results, the first at 99.95 BRL, list 199.90; maquiagem held 964 products).
- **Get Deals**: the market's campaign category (natura-friday in Brazil, Argentina, Chile and Colombia; promociones in Mexico and Peru) with the campaign's dates as the page states them (captured 2026-11-27: natura-friday held 4248 products; the page stated 16 to 27 November 2026, extended to 30 November).
- **Get Product**: by product ID or link; price, list price, discount, installments, stock flag and the low-stock badge, shades, kit contents, ingredients as written, rating and the 3 latest reviews with no names (captured 2026-11-27: the Deo Parfum Ilia Secreto 25 ml at 66.48 BRL, rated 4.7 from 109 reviews).
- **Get Stores**: Brazil only, by state, city, CEP prefix and store type (captured 2026-11-27: 1,093 stores, 102 in the city of Sao Paulo); no coordinates or hours. **Get Categories** and **Get Search Suggestions**.
- Prices are as a visitor who is not signed in sees them: no consultant prices, no regional prices by CEP. Not available: full review paging, store stock, regional prices, Natura's US store, price history.

Every Natura operation costs 1 credit; credits_used says what was charged. Every operation carries a 180-second request timeout (most calls take 2 to 30 seconds, pages of 100 up to a minute). Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: O Boticario + Eudora, 11 operations.** O Boticario and Eudora (boticario.com.br and eudora.com.br, the beauty brands of Grupo Boticario) through Brand, Brazil only, prices in BRL: keyword search, category and product-brand listings and the deal listings with the card price, the Pix price, deal badges and each item's countdown; the category menu; the promotion conditions; one product with its online stock count and every shade; bulk prices; reviews; pickup stores near a CEP; delivery and pickup for one product; and search suggestions. See the [O Boticario API page](https://scavio.dev/boticario-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products**, **Get Category Products** and **Get Deals** (Beauty Week, the site's Black Friday event, or the promotions hub, optionally one section): 36 a page, pages 1 to 100, 7 sorts, Product Brand, Line, Category, Min Rating, price range and Facets (JSON) (captured 2026-11-27: perfume gave 1823 results, the first at 434.80 BRL by card or 391.32 BRL by Pix (Brazil's instant payment); Beauty Week held 1216 items).
- **Get Product**: by SKU, slug or link; card and Pix prices, online stock count as given, seller, datasheet, every shade or size, kit components and the review summary with the site's own AI summary as given (captured 2026-11-27: the Base Liquida Cor 330 Make B. Mate Salicylic 30g at 59.90 BRL, was 99.90, 440 units online, rated 4.88 from 3860 reviews). **Get Prices**: up to 10 SKUs in one call.
- **Get Promotion Conditions**: each campaign's validity dates and coupon codes as written (captured 2026-11-27: 19 campaigns). **Get Reviews**: by SKU or product group, up to 50 a page, 3 sorts, by stars; no reviewer names.
- **Get Stores**: the stores that offer pickup near a Brazilian CEP, nearest first, with hours (captured 2026-11-27: 348 stores near CEP 01310-100). **Get Delivery and Pickup**: delivery options and whether store pickup is offered for one product at a CEP. **Get Categories** and **Get Search Suggestions**.
- Not available: per-store stock, which store holds an order, loyalty prices, price history.

O Boticario + Eudora operations cost 1 credit; search, category, categories, deals, promotion conditions and product cost 2 when the page needs a second route, and Get Prices costs 1 per 5 SKUs; credits_used says what was charged. Page operations carry a 300-second request timeout (they usually take 10 to 130 seconds), the others 120 seconds. Failed calls and refused inputs are not charged; a not-found is charged what it spent.

**New resource: Centauro, 7 operations.** Centauro (centauro.com.br, the sporting-goods retailer of Grupo SBF), Brazil only, prices in BRL: keyword search, category listings and deal lists with the price, the Pix price, badges and every colour; one product with every size; delivery and store pickup for one size to a CEP; the stores near a CEP; and search suggestions. See the [Centauro API page](https://scavio.dev/centauro-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products**, **Get Category Products** and **Get Deals** (the Black Friday hotsite, the outlet, Mega Oferta or another hotsite slug): 36 a page, pages 1 to 278 (the site caps totals at 10000), 4 sorts, Filters, Brand, Store and Seller (captured 2026-11-27: tenis corrida reached the 10000 cap, the first at 389.99 BRL, list 599.99; the Black Friday hotsite held 9257 products).
- **Get Product**: by product ID (model + colour) or link; every size with SKU, EAN, price, Pix price (Brazil's instant payment), seller and stock flag, colours, specs and up to 3 reviews with no names (captured 2026-11-27: the Tenis Masculino adidas Super U from 389.99 to 599.99 BRL by size, 11 of 12 sizes in stock).
- **Get Freight and Pickup**: delivery options and store pickup for one size SKU to a Brazilian CEP, store by store with stock flags (captured 2026-11-27: free same-day pickup to CEP 01310-100 and 18 stores holding the size). **Get Stores**: stores near a CEP with the Store filter value (captured 2026-11-27: 27 stores near CEP 20040-002). **Get Search Suggestions**.
- Not available: deal start and end dates (the site publishes none), the full review list, Q&A, unit counts, price history.

Every Centauro operation costs 1 credit; credits_used says what was charged. Listing operations carry a 210-second request timeout (they usually take 10 to 45 seconds), the others 150 seconds. Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.99.0

**5 new resources, 46 operations:** Belk, Abercrombie & Fitch, L.L.Bean, Sweetwater, Bed Bath & Beyond. All are new resources; no existing operation changed.

**New resource: Belk, 10 operations.** Belk (belk.com, the US Southern department store), US only, prices in USD: keyword search, category and deal listings with Belk's sorts and filters; one product with every colour, size and variant; one variant with its UPC, price type and sale end date; exact store stock; stores near a ZIP code and one store's hours; the department menu; and a product's newest reviews. See the [Belk API page](https://scavio.dev/belk-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search**, **Get Category Products** and **Get Deals** (Doorbusters, Super Buys, Clearance, Sale Items, Today's Offers): 60 items a page, pages 1 to 200, 7 sorts, Brand, Color, Size, Sales Promotion, Coupon Code, Min Discount, price range, Free Pickup Store ID and Filters (JSON) for any facet (captured 2026-11-27: sweater gave 7193 results; Women's Sweaters held 2334 items; Doorbusters showed 10,000+).
- **Get Product**: by product ID or link; prices, price label, Belk Rewards+ tier prices and coupons as Belk shows them to visitors who are not signed in, colours, sizes and every variant with its online units (captured 2026-11-27: the Vince Camuto Women's Dolman Sleeve Crew Neck Sweater at 29.99 USD, original 69, 147 variants).
- **Get Variant**: UPC, orin, price type, sale end date, pickup and ship flags; Include Color Prices adds every colour's price at that size (captured 2026-11-27: size M on sale until 2026-11-28).
- **Get Store Availability**: Belk's exact units and status at 1 to 10 stores for 1 to 5 variants; pass the Orins from Get Variant to skip the lookup (captured 2026-11-27: 2, 3 and 4 units at 3 stores).
- **Get Stores** and **Get Store**: every store within about 150 miles of a ZIP code, with this week's hours and the pickup location (captured 2026-11-27: 79 stores near ZIP 28202). **Get Categories**: 15 departments, 728 nodes.
- **Get Reviews**: the 8 newest reviews only, no paging, sort or star filter, no reviewer names. Coupons carry Belk's own after-code price as given, never computed. Not available: Belk's weekly ad and coupon pages, search suggestions, price history.

Belk operations are billed on actual cost: 2 credits, Get Product 2 or 4 (4 when Belk redirects to its canonical link, as a product ID alone does), Get Variant 4 with Include Color Prices, Get Store Availability 1 plus 2 per variant without an orin; credits_used says what was charged. Every operation carries a 120-second request timeout (most calls take 2 to 15 seconds). Failed calls and refused inputs are not charged; a not-found is charged what it spent.

**New resource: Abercrombie & Fitch, 10 operations.** Abercrombie & Fitch Co. through Brand (abercrombie.com: Abercrombie & Fitch, abercrombie kids, YPB; hollisterco.com: Hollister, Gilly Hicks) and Storefront (16: US, Canada, UK, Europe in six languages, Hong Kong, Japan, worldwide): keyword search and category listings with the price and the member price the site shows to every visitor; one product with every color and size SKU and its online units; exact store units per SKU near a US ZIP code or a point; stores and one store's dated hours; the category tree; the banner offers; the 8 newest reviews; and search suggestions. See the [Abercrombie & Fitch API page](https://scavio.dev/abercrombie-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products** and **Get Category Products**: 6 sorts and Facets (facet ID:value from a previous answer); search 48 a page, categories 1 to 90 (captured 2026-11-27: baggy jeans on the US storefront gave 1219 results, the first at 90 USD with a 67.50 USD Black Friday Price; Men's Jeans held 86 products).
- **Get Product**: every color with every size (and length) SKU, online units, price, member price, fabric, care, measurements and the rating summary with fit (captured 2026-11-27: the Baggy Jean in 15 colors and 480 SKUs, rated 4.8 from 3822 reviews). No UPC is published.
- **Get Store Stock**: 1 to 10 SKUs, exact units and status per store (captured 2026-11-27: two SKUs near ZIP 10001 in stock at 10 stores). **Get Stores** and **Get Store**: by US ZIP code or coordinates (Store Country for stores outside the US), this week's or dated hours.
- **Get Categories** and **Get Promotions**: the storefront's category tree (IDs are per region) and its banner offers with terms and dates as given.
- **Get Reviews**: the 8 newest, on the US, Canada, UK, Europe and Europe in German storefronts, with the rating summary and fit; no paging, sort or star filter, no reviewer names. **Get Search Suggestions**: completions for a few letters.
- Worldwide storefronts show the site's own conversion from USD with usd_price alongside. Mexico, Saudi Arabia, Qatar, Indonesia and Taiwan are not offered (franchise partners' own sites). Not available: UPCs, store prices, price history.

Every Abercrombie & Fitch operation costs 1 credit, Get Reviews 2 without a Product URL; credits_used says what was charged. Every operation carries a 180-second request timeout (Get Reviews takes 15 to 60 seconds). Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: L.L.Bean, 11 operations.** L.L.Bean (llbean.com, the US outdoor apparel and gear retailer), on the US storefront (USD), llbean.ca (CAD) and global.llbean.com for 12 countries in local currency, through Market and Country: keyword search, category and Sale lists; one product with every SKU's price and stock state; exact store units per SKU; US stores; written reviews with fit data; L.L.Bean's own review summary; the standard delivery date to a ZIP code; the department menu; and search suggestions. See the [L.L.Bean API page](https://scavio.dev/llbean-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search**, **Get Category Products** and **Get Deals**: us, ca or intl, 6 sorts, 48 a page, Filters (JSON) from facets; Get Deals also by % Off on us (captured 2026-11-27: fleece jacket gave 24 results on us and 73 on ca, the first at 159 CAD; Sale at 40% and up held 204 products).
- **Get Product**: on us every SKU with price, full price, sale price, stock flag and status as given; on ca and intl the variant's price, was price, availability and offer text (captured 2026-11-27: the Boat and Tote, Zip-Top had 97 SKUs from 34.99 to 69.95 USD).
- **Get Store Stock**: exact units per SKU at up to 20 US stores or every store (captured 2026-11-27: the Boat and Tote Medium held 506 units at store 0040). **Get Stores**: by ZIP code, coordinates, city and state, IDs or all, with 7 dated days of hours.
- **Get Reviews**: 4 sorts, up to 100 a page, filtered by stars, height or weight band or words, with fit data and rating statistics; no reviewer names. **Get Review Summary**: L.L.Bean's own summary as given.
- **Get Delivery Estimate**, **Get Categories** and **Get Search Suggestions** (us and ca).
- Prices are as a visitor who is not signed in sees them: member and card prices are never returned. Not available: store stock, reviews and delivery dates outside the US storefront, sale end dates, price history.

Every L.L.Bean operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout (most calls take 2 to 15 seconds). Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Sweetwater, 6 operations.** Sweetwater (sweetwater.com, the US online music instrument and pro audio retailer), US only, prices in USD: keyword search with price, rebates and units on hand, available and on order; category listings with the site's sorts and facet filters; one product with was price, stock text, shipping weight, dimensions and specs; the serial-numbered units of a guitar or bass; customer reviews; and the Deal Zone. See the [Sweetwater API page](https://scavio.dev/sweetwater-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products**: free-text keywords show 42 results in Sweetwater's relevance order on one page; a keyword that opens a category answers that category's listing with Sort and Page applied (captured 2026-11-27: boss delay pedal gave 20 results, the first the Boss DD-8 Digital Delay Pedal at 168.88 USD with 204 units available).
- **Get Category Products**: by ID, path or link, 42 a page, 7 sorts and Facets (JSON) from a previous answer; listings count at most 5,000 products (captured 2026-11-27: Solidbody Guitars from 149 USD sorted by price).
- **Get Product**: by item ID or link (open-box units have their own ID); price, was price, price drop, availability and stock text, backorder date, warehouse flags, shipping weight, dimensions and specs (captured 2026-11-27: the Boss DD-8 at 168.88 USD, was 197.99).
- **Get Serial Units**: each serial-numbered unit with its serial number, shipping weight and photos (captured 2026-11-27: a Fender American Ultra II Stratocaster HSS at 2359.99 USD listed 6 units).
- **Get Reviews**: filtered by Stars, 4 sorts, up to 100 a page, with the star breakdown; no reviewer names (captured 2026-11-27: the Shure SM58 averaged 4.7 from 372 reviews).
- **Get Deals**: the Deal Zone or one Deal Page, 9 sorts, with the sale window as given (captured 2026-11-27: guitar deals held 8,493 items under the Black Friday event to 2026-11-30).
- Not available: Gear Exchange (used gear listings), unit counts by location, price history.

Every Sweetwater operation costs 1 credit; credits_used says what was charged. Every operation carries a 180-second request timeout (most calls take 2 to 15 seconds). Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Bed Bath & Beyond, 9 operations.** Bed Bath & Beyond (bedbathandbeyond.com, the US online home goods store), US only, prices in USD: keyword search and category lists in the site's sorts with sale and compare-at prices, promo badges and sponsored tiles kept apart; the department menu; one product with every in-stock option's price and exact online stock; delivery dates to a ZIP code; customer reviews and questions; the stores of the Bed Bath & Beyond family; and the deals page and deal lists. See the [Bed Bath & Beyond API page](https://scavio.dev/bedbathbeyond-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search**: by Query or a facet link from an earlier answer, 7 sorts, up to 84 pages, organic and sponsored items apart, matching categories and the category or product a keyword redirects to (captured 2026-11-27: bath towels gave 7835 results, the first a towel set from 63.98 USD against an MSRP of 157.50).
- **Get Category Products** and **Get Categories**: by Slug + Category ID or a /c/ link, 6 sorts, Attributes (JSON), price range, rating, brands, promotions, fast delivery and expedited filters (captured 2026-11-27: bedding/bedding-sets counted 4548 products; the menu held 13 departments and 541 links).
- **Get Product**: by product ID or link; every in-stock option with price, was or MSRP price, sale window and qty_on_hand as exact online stock (captured 2026-11-27: 26 of 49 options listed, the Ash Grey set at 74.25 USD with 97 units). **Get Delivery Estimate**: one option to a US ZIP code (captured 2026-11-27: free Standard shipping to 10001 on 2026-11-30).
- **Get Reviews** (4 sorts, star filter, text search, up to 50 a page) and **Get Questions** (20 a page); no reviewer or screen names.
- **Get Stores**: by ZIP code, state, coordinates or all, filtered by banner (Bed Bath & Beyond / The Container Store, Kirkland's, The Container Store) (captured 2026-11-27: 16 of 333 stores within 50 miles of ZIP 75201).
- **Get Deals**: the deals page with its sale countdown and doorbusters, or the Black Friday, On Sale, Doorbusters and Holiday Brand Deals lists with sorts and pages (captured 2026-11-27: the Doorbusters list held 1133 products).
- Online stock only: no store stock or store prices. Not available: UPCs, price history.

Every Bed Bath & Beyond operation costs 1 credit; Search, Get Category Products and the deal lists of Get Deals 2 (a product occasionally 2); credits_used says what was charged. Every operation carries a 120-second request timeout. Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.98.0

**5 new resources, 48 operations:** QVC + HSN, Barnes & Noble, ThriftBooks, U-Haul, Williams-Sonoma. All are new resources; no existing operation changed.

**New resource: QVC + HSN, 10 operations.** QVC (qvc.com, qvcuk.com, qvc.de, qvc.it, qvc.jp) and HSN (hsn.com, US), the video shopping networks of QVC Group, through Site and Market: keyword search with the current price, QVC's everyday price, the special price code and window, Easy Pay or FlexPay instalments, rating and stock flags; one product with every color and size; up to 20 QVC products in one call; today's special; what is on air now; the TV program guide; the items HSN presented in one show hour; QVC category grids; search suggestions; and the first page of a product's reviews. See the [QVC + HSN API page](https://scavio.dev/qvc-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products**: QVC 7 sorts, 1 to 96 a page, Filters (facet tokens from a previous answer, us, uk and de); HSN 6 sorts, 60 a page and a Department (captured 2026-11-27: blender on QVC US gave 102 results, the first at 99.98 USD against a QVC price of 159.99; ring on HSN gave 687).
- **Get Product**: by item number or link; QVC variants carry a stock flag (QVC publishes no unit counts), HSN variants units_left when HSN shows low inventory (captured 2026-11-27: the GE Profile Opal Mini Pro Nugget Ice Maker at 279.98 USD, a Today's Special Value to 2026-12-01).
- **Get Products**: up to 20 QVC item numbers in one call (US and Italy). **Get Today's Special**: QVC's Today's Special Value with its window, or HSN's Today's Special and list. **Get On Air Now**: the item on air on each QVC channel.
- **Get Program Guide**: one day of QVC (every channel or one, 4 US time zones, 14 days back to 17 ahead) or HSN / HSN2 hourly; **Get Recently Aired Items**: the items of one HSN show hour. Show names as listed; no host or guest names.
- **Get Category Products**: QVC category and collection grids, 96 a page (captured 2026-11-27: the QVC Clearance Sale held 8551 items). HSN categories are not offered yet.
- **Get Reviews**: the first page only, as the product page shows it (QVC 8 newest, HSN 12 highest rated), with the rating summary and questions; no paging, sort or star filter, no reviewer names.

Every QVC + HSN operation costs 1 credit; credits_used says what was charged. Every operation carries a 180-second request timeout (reviews take 20 to 60 seconds). Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Barnes & Noble, 10 operations.** Barnes & Noble (barnesandnoble.com, the US bookseller), US only, prices in USD: keyword search and collection pages with the site's sorts and filters; one title by EAN or ISBN with format, publisher, online stock flags and one EAN per format; store pickup flags near a ZIP code, city or store number; stores and one store's hours; search suggestions; the bestseller lists; the header navigation; and the deals pages. See the [Barnes & Noble API page](https://scavio.dev/barnesandnoble-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search** and **Get Category Products**: 7 sorts and Filters (JSON) for format, availability, price band, subject, age and language; the 24 results the site shows with its own total and facets, no page 2 (captured 2026-11-27: project hail mary gave 3101 results; books/mystery-thrillers counted 188000 titles).
- **Get Product**: by EAN / ISBN-13 or ISBN-10; price, original price, online stock flags, rating, the member offer text as given, a short overview excerpt (at most 300 characters) and one EAN per format (captured 2026-11-27: Project Hail Mary in hardcover at 32 USD, rated 4.6 from 287 ratings, 6 formats). Review text is not available.
- **Get Store Availability**: Barnes & Noble's own pickup flags (eligible, available) at the stores near a ZIP code, city or store number; not unit counts (captured 2026-11-27: available at 28 of 28 stores near ZIP 60611).
- **Get Stores** and **Get Store**: by ZIP code, city and state or coordinates, with hours by day, holiday hours and services (captured 2026-11-27: 44 stores near ZIP 10001).
- **Get Bestsellers** (Bestsellers, Bestselling Books, The New York Times Best Sellers, B&N Stores Bestsellers), **Get Categories**, **Get Suggestions** and **Get Deals** (captured 2026-11-27: the Black Friday and Cyber Monday page held 21 shelves with 165 titles).
- Member prices are not shown to visitors and are not returned. Not available: review text, unit counts, deeper result pages, price history.

Every Barnes & Noble operation costs 1 credit; credits_used says what was charged. Every operation carries a 180-second request timeout (collection, bestseller, deal and navigation pages take 8 to 35 seconds). Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: ThriftBooks, 8 operations.** ThriftBooks (thriftbooks.com, the US online used-book seller), prices in USD: search or browse the catalog with the Bestsellers, Deals and New Releases presets; look a book up by ISBN; a work's price for each format and condition; one edition with its copies for sale; every edition of a work; customer reviews; and search suggestions. See the [ThriftBooks API page](https://scavio.dev/thriftbooks-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Books**: Query or the whole catalog, List (Bestsellers, Deals, New Releases), 7 sorts, formats, conditions, languages, Genre IDs from facets, price range and collectible, signed, first edition and large print flags; up to 50 works a page, Page x Page Size within 10000. ISBNs go to Look Up ISBN (captured 2026-11-27: project hail mary gave 3 works, the first with 27 editions from 17.25 to 29.99 USD).
- **Look Up ISBN** and **Get Work Prices**: the format x condition table, price, list price, quantity and copy details for New, Like New, Very Good, Good and Acceptable (captured 2026-11-27: ISBN 9780593135204, the hardcover New at 23.92 USD, list 32).
- **Get Edition** and **Get Copies**: one edition with its copies for sale; description is the short overview excerpt the page gives.
- **Get Editions**: 25 a page, filtered by format and condition, 5 sorts, in stock only by default (captured 2026-11-27: The Hunger Games had 33 editions in stock).
- **Get Reviews**: 10 a page, no reviewer names. **Get Search Suggestions**: title and author completions.
- A New quantity of 500 means 500 or more. Prices are as a visitor who is not signed in sees them. Not available: price history, checkout.

Every ThriftBooks operation costs 1 credit; credits_used says what was charged. Every operation carries a 120-second request timeout. Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: U-Haul, 8 operations.** U-Haul (uhaul.com, the US and Canada truck rental and self-storage company), US (USD, miles) and Canada (CAD, km), in English, Spanish or French: U-Haul's own truck rental rates for a move, read from its public quote form; locations near a place for trucks, trailers, moving supplies or self-storage; one location with its Canadian rate card; self-storage facilities with starting rates and features, and one facility with every unit type and vacant units; U-Haul's own customer reviews; place suggestions; and moving supplies prices. See the [U-Haul API page](https://scavio.dev/uhaul-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Get Truck Quote**: Pickup, optional Drop-Off (empty for in-town) and Pickup Date (up to 330 days ahead); every truck with rate, availability, per-mile or per-km rate and the truck + labor estimate (captured 2026-11-27: Dallas, TX to Austin, TX included 2 days and 229 miles, the 10' Truck at 212 USD). A price quote, never a reservation: nothing is reserved and no pickup location is returned. Trailer, towing and U-Box quotes are not covered.
- **Find Locations** and **Get Location**: 6 locations a page where U-Haul pages, by service; one location with hours, payment and, in Canada, its rate card in CAD (captured 2026-11-27: location 848027 in Toronto, ON listed the Pickup Truck at 19.95 CAD a weekday day plus 0.99 CAD a km).
- **Search Storage** and **Get Storage Facility**: up to 18 facilities sorted by distance, starting rate or rating and filtered by features; one facility with every unit type, monthly rate and vacant units (captured 2026-11-27: facility 741065 in Dallas, TX held 43 unit types with 139 vacant units).
- **Get Reviews**: U-Haul's own reviews filtered by service and stars, sorted and paged; no reviewer names.
- **Get Moving Supplies**: by category or product link, USD or CAD (captured 2026-11-27: the Medium Moving Box as low as 1.99 USD, 3.21 CAD in Canada).
- The market follows the place; Language picks www, es or fr.uhaul.com. Not available: trailer and U-Box quotes, reservations, price history.

Every U-Haul operation costs 1 credit; credits_used says what was charged. Every operation carries a 180-second request timeout (Get Truck Quote takes about 25 seconds). Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Williams-Sonoma, 12 operations.** One resource for the Williams-Sonoma, Inc. brands (Williams Sonoma, Pottery Barn, Pottery Barn Kids, Pottery Barn Teen, West Elm, Rejuvenation, Mark and Graham; Brand), in the US (USD), with Get Product also on the Canadian sites (CAD): one product with every SKU's price, stock state and delivery services; the fabric configurator of a made-to-order Pottery Barn piece; delivery dates to a ZIP code; online stock ranges; store pickup; stores and floor samples; category trees and Pottery Barn category listings; Williams Sonoma and Pottery Barn search; popular searches; and Williams Sonoma reviews. See the [Williams-Sonoma API page](https://scavio.dev/williamssonoma-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Get Product**: by Brand + product ID or a product link (the link sets brand and market); up to 500 SKUs with price, regular price, stock state (on hand, back ordered, not available), delivery and pickup services (captured 2026-11-27: the WÜSTHOF Classic Chef's Knife had 19 SKUs from 99 to 200 USD, rated 4.81 from 564 reviews; a West Elm rug on westelm.ca ran 524 to 1274 CAD). Ratings exist on Williams Sonoma only.
- **Get Configurator**: Pottery Barn made-to-order pieces by base SKU, product ID or link; price range across fabrics, lead time and every fabric (captured 2026-11-27: the Gabrielle Sofa offered 50 fabrics from 1999 to 2899 USD).
- **Get Delivery Estimate**, **Get Online Stock** and **Get Store Pickup**: dates to a US ZIP code (captured 2026-11-27: a Gabrielle sofa to 94103 as a special order, 2027-02-26 to 2027-03-12); national unit ranges per SKU such as 1-10 or 401+; pickup true or false at up to 10 stores, no unit counts.
- **Find Stores** and **Get Floor Samples**: by ZIP code or coordinates across every brand with stores (captured 2026-11-27: ZIP 60611 gave 10 stores across 6 brands within 25 miles). Mark and Graham has no stores.
- **Search Products** (Williams Sonoma and Pottery Barn; West Elm search is not served) and **Get Category Products** (Pottery Barn, 5 sorts): page 1, 20 products, with total and facets.
- **Get Reviews**: Williams Sonoma only, newest first, 8 on page 1 and 30 on pages 2 to 5; no sort or star filter, no reviewer names.
- Prices are the brand's online prices, the same at every ZIP code and store. Not available: unit counts per store, deeper search pages, UPCs, price history.

Every Williams-Sonoma operation costs 1 credit, Search Products and Get Category Products 5; credits_used says what was charged. Every operation carries a 180-second request timeout. Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.97.0

**8 new resources, 72 operations:** Academy Sports + Outdoors, Bath & Body Works, Gap Inc., Rakuten, BJ's Wholesale Club, Zappos, Newegg, REI. All are new resources; no existing operation changed.

**New resource: Academy Sports + Outdoors, 9 operations.** Academy Sports + Outdoors (academy.com, the US sporting goods retailer, stores in 21 states): keyword search, category and deal listings (Hot Deals, Clearance, Black Friday and its sub-shops, the Flash Sale) with price, was price, saving, cart-only pricing, promotions, rating and Academy's deal badges; one product with every variant; exact units of each variant at one store for pickup; stores near a ZIP code or point; store details; the category navigation; and search suggestions. Academy has no public API. See the [Academy Sports + Outdoors API page](https://scavio.dev/academy-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products**, **Get Category Products** and **Get Deals**: up to 29 organic results a page with sponsored placements flagged apart, 6 sorts, Facets (JSON) from a previous answer and a price range (captured 2026-11-26: yeti tumbler gave 140 results over 5 pages; the Black Friday shop listed 1262 items with 9 sub-shops).
- **Get Product**: by slug or link, every variant with UPC, price, was price, saving, availability and online units; is_firearm, is_ammo and Academy's own notices and warnings as given (captured 2026-11-26: The YETI DuraCoat Rambler 20 oz Tumbler, 19.97 to 40 USD, 24 variants, rated 4.7 from 29355 reviews).
- **Get Store Availability**: Part Number, Store ID and Store State; exact in-store units per variant, ship-to-store units and the nearest store with stock (captured 2026-11-26: 14 of 24 variants in stock at store 19, Houston, TX, 51 units in all).
- **Find Stores** and **Get Store Details**: by ZIP code or coordinates (50 miles by default, up to 250), or 1 to 20 store IDs, with hours by day and services.
- Prices are national (the same at every store), in USD. Review text is not available (rating and count only).
- Not available: price history, a weekly ad, per-item deal end dates, checkout.

Every Academy Sports + Outdoors operation costs 1 credit; credits_used says what was charged. Every operation carries a 120-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Bath & Body Works, 10 operations.** Bath & Body Works (bathandbodyworks.com, the US body care and home fragrance retailer, and bathandbodyworks.ca in English, CAD): search and category pages with price, promotion callouts, rating and fragrance; one product in full with fragrance notes, ingredients and UPC; a product's promotions with their dates and terms; the current offers; whether a store takes a pickup order for a product; the store directory and one store's hours; and a review summary. See the [Bath & Body Works API page](https://scavio.dev/bathandbodyworks-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products** and **Get Category Products**: sorted by relevance, price, top rated or new arrivals and filtered by fragrance names, fragrance families and product types; the 48 results the site shows with its own total (captured 2026-11-26: a top-rated search for candle among 3-Wick Candles gave 48 of 123, the first at 26.95 USD).
- **Get Product**: every size is its own product ID (captured 2026-11-26: the Champagne Toast 3-Wick Candle at 24.95 USD, 26.95 CAD in Canada, rated 4.75 from 3789 reviews).
- **Get Promotions**: start and end times (UTC) and terms as given (captured 2026-11-26: the Into the Night Gift Set carried 3 promotions).
- **Get Store Availability**: store_orderable and the pickup purchase limit the store sets (0-24); not a count of what the store holds, which the site does not publish. Prices are national.
- **Get Stores** lists store IDs only (114 in Canada, captured 2026-11-26); **Get Store** reads one store's address and hours. No store search by ZIP.
- **Get Reviews Summary**: rating, review count and up to 4 newest reviews, no reviewer names.

Every Bath & Body Works operation costs 1 credit; credits_used says what was charged. Every operation carries a 120-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Gap Inc., 11 operations.** One resource for Gap, Old Navy, Banana Republic, Athleta, Gap Factory and Banana Republic Factory (Brand), in the US (USD) and Canada (CAD, English or French): search and category pages with list price, price shown and price type; one product with every color and SKU; prices for up to 100 colors at once; stores, one store and pickup stock as in stock, low stock or out of stock; suggestions, trending searches and current promotions. See the [Gap Inc. API page](https://scavio.dev/gap-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products**: filtered by department, sale type, color family, price, minimum rating, pickup store and any facet (Other Filters), 5 sorts, up to 200 per page (captured 2026-11-26: a Gap search for jeans gave 713 results, the first at 35 USD shown against a list price of 89.95 USD).
- **Get Category Products**: by Category CID from Get Categories or a category link, with each color's online unit count as given (captured 2026-11-26: Old Navy clearance held 2481 colors).
- **Get Product**: every variant, color and SKU with list price, price shown, discount, stock status and UPC; the SKU IDs are what Get Store Stock takes.
- **Get Prices**: up to 100 colors in one call as brand:pid, banners mixed (captured 2026-11-26: 5 colors across 5 banners in one call).
- **Get Store Stock**: up to 10 stores, up to 20 SKUs or every SKU of a style; in_stock, low_stock or out_of_stock, no unit counts and no per-store price.
- Brand, Market and Language are sent only when they differ from Gap, United States and English, so a product or category link sets its own banner and market.
- A checkout code discount is never applied to a price; Get Deals words promotions as the site does, with no end dates.

Every Gap Inc. operation costs 1 credit; credits_used says what was charged. Every operation carries a 120-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Rakuten, 9 operations.** Rakuten (rakuten.com, the cashback site, formerly Ebates) in the US (rakuten.com, USD), the UK (rakuten.co.uk, GBP) and Canada (rakuten.ca, CAD, English or French): every store's current cash back rate as Rakuten writes it, with the was rate when Rakuten has raised it, the in-store rate, category rates and terms; a store's coupons and deals; up to 100 stores' rates in one call; search, suggestions, categories, the Black Friday and Cyber Monday pages and the card-linked in-store offers. See the [Rakuten API page](https://scavio.dev/rakuten-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Get Stores**: the store directory, 36 a page; US filters by category and sorts by cash back, recommended or A to Z; Canada filters by department and flag (increased rate, top, new, Canadian, buy now pay later) (captured 2026-11-26: the US list held 3208 stores over 90 pages).
- **Get Store**: one store by slug, link or ID with its online and in-store rates, category rates, terms, posting time, first coupons and review summary (no reviewer names) (captured 2026-11-26: Macy's on rakuten.com at 12% Cash Back, was 2%, plus 10 USD in-store; Argos on rakuten.co.uk up to 0.82% Cashback; Best Buy on rakuten.ca in French up to 6%, was 1%).
- **Get Rates**: up to 100 store IDs in one call, the cheap batch check for rate changes (US and UK).
- **Get Store Coupons**: every coupon and deal of one store, 18 a page (US and UK; captured 2026-11-26: Macy's had 100 over 6 pages).
- **Search**, **Get Suggestions**, **Get Category Stores**, **Get Deals** and **Get In-Store Offers** (the last four US only; captured 2026-11-26: Electronics held 258 stores, the in-store list 84 offers).
- Rakuten publishes no end dates for cash back rates: poll and store the answers to track changes. Rakuten's shopping-trip links are never returned. Rakuten Japan is not offered.

Every Rakuten operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: BJ's Wholesale Club, 7 operations.** BJ's Wholesale Club (bjs.com, the US warehouse club), US only, prices in USD: keyword search and category listings with the online price, sale price and dates, the price of the club BJ's assigned to the visit, availability and fulfillment flags; one product in full with every variant, offer dates and fulfillment per item number; the category tree; customer reviews with BJ's own review summary; the guest coupon book; and the club directory by state. See the [BJ's Wholesale Club API page](https://scavio.dev/bjs-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search** and **Get Category Products**: up to 40 results (BJ's ignores its own page parameter, so there is no deeper paging) with total, departments or subcategories and facets (captured 2026-11-26: coffee gave 125 results; TVs held 162 products, priced for the Jersey City, NJ club).
- **Get Product**: by product ID or link; price (online), regular price, savings and offer dates, variants with GTIN, fulfillment per item number (captured 2026-11-26: Scotch-Brite 420-Sheet Lint Rollers, 4 pk. at 9.99 USD, regular 12.99).
- **Get Reviews**: 10 a page, newest first, with summary, BJ's own AI review summary and questions with answers; no reviewer, asker or answerer names (captured 2026-11-26: 2967 reviews for a paper towel product, average 4.81).
- **Get Categories**, **Get Coupons** (captured 2026-11-26: 268 of 567 offers as the page loads them) and **Get Clubs** (captured 2026-11-26: 50 clubs in New York).
- Member-only items: member_only_price is true and the answer carries the list price only, never a member price. Club-only items have price null. The club cannot be chosen: there is no price, stock or availability for a club you pick and no club finder by ZIP code.

Every BJ's operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout (search, category, reviews and coupons take 15 to 100 seconds). Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Zappos, 7 operations.** Zappos (zappos.com, the US shoe and clothing store, an Amazon company) and 6pm (6pm.com, the Zappos outlet site, through Site): keyword search or the whole catalog with one value per facet, 7 sorts and a sale mode; one product in full with every color and size and the exact units in stock per size, width and color; customer reviews with comfort, look and fit ratings; customer questions with Zappos staff answers; the lowest price of each color as Zappos gives it; the category tree with item counts; and search suggestions. See the [Zappos API page](https://scavio.dev/zappos-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products**: Query (or empty for the whole catalog), Facets (JSON) with ONE value per facet (brand, gender, department, category, subcategory, size, width, color, price band, on sale), Mode All or Sale, 7 sorts, up to 100 a page (captured 2026-11-26: "running shoes" on zappos.com gave 7142 items over 715 pages).
- **Get Product**: Look Up By product ID, style ID, stock ID or ASIN; every color with price, original price and percent off, every size with exact units on hand, UPC and ASIN (captured 2026-11-26: Brooks Adrenaline GTS 25 had 22 colors and 512 sizes, 114 in stock with 5995 units in all). on_hand is Zappos' warehouse stock: Zappos sells online and has no stores.
- **Get Reviews**, **Get Questions** and **Get Lowest Prices** exist on zappos.com only. Reviews and questions carry no reviewer, asker or answerer names (captured 2026-11-26: HOKA Bondi 9 had 2558 reviews over 103 pages).
- **Get Lowest Prices** gives each color's lowest price as Zappos gives it; Zappos does not state the period it covers, so it is not a 30-day low.
- A color or size out of stock has no price on the site: price is null with a price_note.

Every Zappos operation costs 1 credit; credits_used says what was charged. Every operation carries a 200-second request timeout. Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: Newegg, 10 operations.** Newegg (newegg.com, the US computer and electronics store), newegg.ca and 9 Newegg Global storefronts (UK, Australia, New Zealand, Japan, Philippines, Singapore, South Korea, Thailand, Mexico; local currency, part of the catalog): keyword search, category listings and the newegg.com category tree; one item in full with price after instant rebate, promo code apart, Newegg's 30-day lowest price, stock, seller, specs and warranty; every seller's offer on an item; customer reviews; Shell Shocker and Black Friday deals; marketplace seller stores and their listings; and search suggestions. See the [Newegg API page](https://scavio.dev/newegg-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products**, **Get Category Products** and **Get Seller Products** share Filters (sold_by_newegg, in_stock, new, recertified, used, open_box, lowest_price_30_days, 40_percent_off or a facet option ID, separated by commas), 6 sorts and Page (captured 2026-11-26: "rtx 5070" gave 4556 results on newegg.com, 279 on newegg.ca and 43 on the UK storefront in GBP). Category IDs differ per storefront.
- **Get Product**: by item number (captured 2026-11-26: AMD Ryzen 7 9800X3D at 439.99 USD on newegg.com, 549.99 CAD on newegg.ca). When Newegg's own unit is unavailable the page serves a marketplace offer: buy_box_changed is true, requested_item is the item number asked for and served_item the offer's. Prices are as the page shows them on that request; there is no separate live price check.
- **Get Offers**: every seller's offer, all, new or used (captured 2026-11-26: 28 offers on the same item, 26 new from 418.99 USD). Seller names are marketplace store names.
- **Get Reviews**: takes the Group ID and Subcategory ID from Get Product's review_params; one review pool across storefronts, no reviewer names.
- Markets: Search Products, Get Category Products, Get Product and Get Reviews on every storefront; Get Offers, Get Deals, Get Seller, Get Seller Products and Get Search Suggestions on US and Canada; Get Categories on US.

Every Newegg operation costs 2 credits; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls and refused inputs are not charged; a not-found is charged.

**New resource: REI, 9 operations.** REI (rei.com, the US outdoor co-op): keyword search, category listings and the Deals and REI Outlet listings with price, compare-at price, percent off, sale, clearance and outlet flags and REI's dated promo text; one product with every SKU, specs, the review summary and customer questions; reviews with star filters; store pickup status of one SKU at the nearest stores; stores near a ZIP code with special hours; one store with services and rentals; and search suggestions. REI has no public API. See the [REI API page](https://scavio.dev/rei-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Products**, **Get Category Products** and **Get Deals**: 30 or 90 a page, 9 sorts, Facets (JSON) from a previous answer and a Store Number filter (captured 2026-11-26: rain jacket gave 285 results over 10 pages; REI Outlet listed 3654 items).
- **Get Product**: by product ID or link, every SKU with price, compare-at, price type, savings and availability; member_reward_estimate is REI's estimate of the co-op member reward, not a member price (captured 2026-11-26: Half Dome 2 Tent with Footprint, 329 USD, 3 SKUs, 62 reviews averaging 4.23).
- **Get Reviews**: 10 a page, 5 sorts, a star filter; no reviewer names or locations.
- **Get Store Stock**: one SKU at the 4 to 10 stores nearest a ZIP code, a city and state, or coordinates: in stock, ship to store or unavailable (captured 2026-11-26: SKU 2437020001 in stock at 8 of 9 stores near ZIP 98101). These are REI's pickup flags: REI publishes no unit counts.
- **Find Stores** and **Get Store Details**: up to 10 stores within 100 miles by default (up to 250), with upcoming special hours, services, rentals and departments.
- Not available: unit counts, member prices, used gear (REI does not sell it online), price history, checkout.

Every REI operation costs 2 credits; credits_used says what was charged. Every operation carries a 120-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.96.0

**11 new resources, 68 operations:** Movoto, HotPads, Apartment List, Compass, AffordableHousing.com, Lennar, Extra Space Storage, Public Storage, EstateSales.net, Goodreads, Expedia. All are new resources; no existing operation changed.

**New resource: Movoto, 5 operations.** Movoto (movoto.com, the US home search site owned by Lower): homes for sale, sold homes and rentals in any US city, ZIP code, county, neighborhood or school zone with Movoto's filters and sorts; one home in full with price and tax history, schools, local scores and Movoto's area-based estimate; the market trends Movoto publishes for a city or ZIP code; place suggestions; and one school with its ratings and the homes zoned for it. See the [Movoto API page](https://scavio.dev/movoto-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Homes**: Search By City, ZIP Code, County, Neighborhood or School Zone; Status For Sale, Sold or Rentals; property types, bed, bath, price, size, lot, year-built, HOA and days-on-market ranges, garage spaces, pool, sold window and for-sale flags, 8 sorts, 50 a page up to 99 pages (captured 2026-11-26: homes for sale in Austin, TX gave 5885 over 99 pages).
- **Get Property**: by link or path; price and tax history, features, schools with GreatSchools ratings, local scores, nearby homes and Movoto's area-based estimate (the area's price per square foot times the home's size; not an appraisal) (captured 2026-11-26: 12901 Sherbourne St, Austin, TX at 649029 USD, estimate 542780 USD).
- **Get Market Trends**: a city (City and State) or a ZIP code; today, one month ago and one year ago only, plus Movoto's daily statistics for a ZIP code (captured 2026-11-26: Los Angeles, CA median list price 1049000 USD, down 4.6% year over year).
- Sold prices are null where the sale price is not public (non-disclosure states such as Texas).
- No listing-agent names, phones, emails or license numbers are returned; brokerage company names are.
- Not available: street-address suggestions, parent school reviews, a monthly market series.

Every Movoto operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged, and a page past the last one is an empty page with a note (charged).

**New resource: HotPads, 5 operations.** HotPads (hotpads.com, Zillow Group's rental search site): apartments, houses, condos, townhomes, rooms, sublets and for-rent-by-owner listings in any US city, neighborhood, borough or ZIP code; one listing in full with floor plans, units, pet policies and HotPads' comparison with area averages; the rent history HotPads publishes for a listing; the costs and fees the property manager lists; and location suggestions. See the [HotPads API page](https://scavio.dev/hotpads-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Rentals**: Area (a Get Suggestions resource_id or a place such as Austin, TX) and Type; beds (exact or minimum), baths, rent, square feet, pets, in-unit laundry, one amenity, keywords, 4 sorts, 40 buildings a page (captured 2026-11-26: for-rent-by-owner listings in dallas-tx gave 775 units in 600 buildings, from 750 USD a month).
- **Get Listing**: by link or building ID; floor plans with their units, rents and availability, pet policies, popularity and area comparison (captured 2026-11-26: Lincoln at Bankside, Bronx, NY, 350 units across 54 floor plans at 2687 to 5667 USD a month).
- **Get Price History**: Listing Alias and Model ID from Get Listing price_history (set only where HotPads publishes a history; captured 2026-11-26: 22 events for listing alias 5759ydyqtn49h).
- **Get Costs and Fees**: move-in and monthly totals, base rent, required and optional fees, usage fees.
- US only (including DC and Puerto Rico); HotPads Canada is not offered. Landlord and agent names, phones and emails are not returned.

Every HotPads operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Apartment List, 6 operations.** Apartment List (apartmentlist.com, the US rental search site): rentals in any US city, neighborhood or ZIP code with the rent range, rent by bed count, floor plans and their units, units available and rent specials; one listing in full with fees, pet policies, parking, requirements, lease terms and its review summary; average rents by bed count with a listings summary; the monthly rent report Apartment List publishes for a city; resident-review summaries for every listing in a city; and location suggestions. See the [Apartment List API page](https://scavio.dev/apartmentlist-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Rentals**: City and State, a Location Slug from Get Suggestions (city, neighborhood or ZIP code) or a ZIP Code; beds, baths, rent range, move-in date, amenities, occupancy types and 4 sorts, 20 a page. Without filters or sort the answer is fast and in Apartment List's map order; filters and sort (city or ZIP code only) can take up to about 2 minutes (captured 2026-11-26: Austin, TX gave 2197 listings and 20223 units; 1-bedroom rentals in Chicago up to 2000 USD by lowest price gave 442, the first from 660 USD a month).
- **ZIP Code**: read under its city: the city's listings inside the ZIP code's bounding box, and the city's summary.
- **Get Listing**: floor plans with every unit's price, base price, total price and required fees, specials, fees, pet policies, parking, income and screening requirements, lease terms, office hours, phone (apartment communities only) and the resident review summary (captured 2026-11-26: The Asher in Austin, TX, 377 units, 40 available, from 1381 USD for 1 bedroom).
- **Get Rent Report**: Apartment List's own rent estimates as its monthly report publishes them, growth as a fraction (captured 2026-11-26: Chicago, IL median 1723 USD for 1 bedroom and 1875 USD for 2, +3.37% on the year).
- No reviewer names are returned.
- Not available: tours or applications, price history beyond the rent report, homes for sale.

Every Apartment List operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Compass, 3 operations.** Compass (compass.com, the US real estate brokerage): homes for sale, rentals and homes sold in the last 90 days in any US area with price, beds, baths, size, status, the listing brand and open houses; one listing in full with pricing, dates, history, details, schools, building, rental terms and tax; and Compass's search box suggestions. See the [Compass API page](https://scavio.dev/compass-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Listings**: Area (a Compass slug from Get Suggestions, or "City, ST") and Mode For Sale, For Rent or Sold (last 90 days); highest price, fewest beds, baths and square feet, property type, open house this weekend, coming soon, 3 sorts, 41 a page up to 9 pages. Compass pages through the first 369 results: reachable says how many (captured 2026-11-26: homes for sale in manhattan-ny up to 2000000 USD with 2 or more bedrooms gave 1219, 369 reachable).
- **Get Listing**: by link or listing ID; pricing, dates, days on market, listing and public-record sale history, details, schools, building, rental terms, tax and source MLS (captured 2026-11-26: 77 Bleecker Street, Unit 121, Manhattan, NY at 1875000 USD, 24 days on market).
- Compass does not apply a minimum price, a maximum bedroom count, year built or lot size, so they are not offered.
- No agent names, emails, phones, license numbers or photos are returned; the listing brand is.

Every Compass operation costs 2 credits; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: AffordableHousing.com, 6 operations.** AffordableHousing.com (affordablehousing.com, the US affordable and Section 8 rental site run by Affordable Housing Network): affordable and Section 8 rentals in any US state, city, county or ZIP code; one listing in full with its models and units, fees, the utilities split, amenities and accessibility; open Section 8 and public housing waiting lists; one housing authority with its waiting list status, voucher count, programs and public office contact; the housing authorities of a state; and place suggestions. See the [AffordableHousing.com API page](https://scavio.dev/affordablehousing-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Listings**: State required, then a City, a City and ZIP Code (a ZIP code is searched within its city), a County or the whole state; beds, baths, property type, rent range, pet friendly, Section 8, utilities included, age restricted, accessibility and 9 sorts, 42 a page. Premium and spotlight listings come first; the sort applies within each tier (captured 2026-11-26: Section 8 listings in Houston, TX gave 1183, the first a 1-bedroom apartment at 1000 USD a month).
- **Get Listing**: models with their units and availability, subsidized units, move-in, monthly and one-time fee totals, application and pet fees, what the tenant pays and what the owner pays, amenities and accessibility.
- **Get Waiting Lists**: open lists nationwide or for one state (captured 2026-11-26: 753 nationwide, 50 in Texas), with the agency URL Get Housing Authority takes.
- **Get Housing Authority**: waiting list status, voucher count, Section 8 inventory, programs, jurisdiction and the agency's public office phone, fax and website (captured 2026-11-26: Somerville Housing Authority, 1193 vouchers, 12 waiting lists). No staff contact details.
- Private landlords are never named and their contact details are never returned; phone numbers and email addresses are cut out of listing text.
- Not available: payment standard or fair market rent numbers, applications, waiting list sign-up.

Search Listings and Get Suggestions cost 2 credits; the other operations 1. credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Lennar, 11 operations.** Lennar (lennar.com, the US homebuilder): new homes and communities in any Lennar market with the price, the was price, beds, baths, square feet, homesite availability and offer flags; one community in full with its plans, homesites, HOA fee, tax rate and sales center hours; one floor plan; one homesite with its closing cost incentive and estimated move-in date; master-planned communities; every market with its cities, feature codes and school districts; the market-wide promotion as Lennar shows it; Lennar's payment calculator for a homesite; place suggestions and a link resolver. For new-home price tracking, incentive monitoring and market comparisons. See the [Lennar API page](https://scavio.dev/lennar-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search**: Mode Homes (homesites and floor plans) or Communities; Search By Market Code, State, City, Text, Coordinates (with a radius) or Map Box; beds, baths, price and square-foot filters, home types, community types (active adult, lifestyle), homesite availability (quick move-in, under construction, coming soon, future release), community status, feature codes and school filters, 7 sorts, 1 to 200 a page (captured 2026-11-26: homes in Dallas / Ft. Worth by lowest price gave 890 homesites, the first a 1-bed, 661 sqft homesite in Princeton at 117499 USD).
- **Get Markets** and **Get Market**: 104 markets in 32 states (captured 2026-11-26); one market's cities and the feature codes and school districts the Search filters take.
- **Get Community**, **Get Plan** and **Get Home**: community number, plan number and lot ID from Search answers; Resolve Link turns a lennar.com link into those IDs (captured 2026-11-26: Kresston in Montgomery, TX from 339990 USD, its Melrose II homesite at 384990 USD, was 424990).
- **Get Promotions**: offers, incentives and legal copy exactly as Lennar shows them, or null when none runs (captured 2026-11-26: Dallas / Ft. Worth ran "Black Friday Deals!" with up to a $20,000 price reduction).
- **Get Payment Estimate**: Lennar's calculator with a down payment and an interest rate as a decimal (0.065 for 6.5%); amounts are the calculator's, not a quote.
- No sales consultant names are returned; the sales office phone is Lennar's public business number.
- Not available: price history, reservations or contact forms.

Every Lennar operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Extra Space Storage, 5 operations.** Extra Space Storage (extraspace.com, the US self-storage REIT): self-storage facilities near any US ZIP code, city, place or point with Starting at prices by size class, promotion and rating; one facility in full with every unit class, its in-store price and web rate, availability and promotions, plus Extra Space's own price stats; the Google reviews shown on a facility page; a US city's storage prices from Extra Space's city page; and the cities Extra Space lists. See the [Extra Space Storage API page](https://scavio.dev/extraspace-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Facilities**: a ZIP code, "City, ST" or place, or Coordinates; up to 120 facilities nearest first with no further pages, filtered by climate control, drive-up, indoor, RV parking, enclosed vehicle storage, 24-hour access and unit sizes, sorted by distance or Starting at price (captured 2026-11-26: ZIP 90012 gave 120 facilities, the nearest 0.44 miles away from 69 USD a month).
- **Get Facility**: by facility ID (store_id, not the store number in the name) or link; units with in-store price and web rate as the facility page labels them, available count, features and promotions; Include Unavailable adds classes with nothing to rent now (captured 2026-11-26: facility 1934 in Knoxville, TN, a 10' x 15' climate-controlled unit at 98 USD web rate against 172 in store).
- **Get Reviews**: 4 sorts, a star filter, up to 100 a page over the facility's full set; no reviewer names.
- **Get City Prices**: City and State from Get Locations; the city page's own price sentences and price stats per size; city pages can take up to about 3 minutes.
- Not available: reservations or rentals, price history.

Every Extra Space Storage operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Public Storage, 3 operations.** Public Storage (publicstorage.com, the largest US self-storage operator, now also in Canada): self-storage facilities near a ZIP or postal code, a city or an address with each facility's distance, hours, starting price, features and unit prices (In-Store Rent, Online price, promotion, move-in cost); one facility in full; and every customer review shown for a US facility. See the [Public Storage API page](https://scavio.dev/publicstorage-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Facilities**: a Location (ZIP or postal code, city with state or province, or a street address; not latitude / longitude) or, for page 2 and later of a ZIP search, the Search Slug page 1 returned; 3 sorts and filters for climate controlled, drive-up, 24/7 access, business, vehicle, RV and boat storage and a unit size, 9-19 facilities a page (captured 2026-11-26: ZIP 75201 by lowest price gave 10 facilities on page 1 of 2, the first 0.5 miles away from 32 USD).
- **Market and Language**: United States (USD, miles) or Canada (CAD, km); French returns Public Storage Canada's French pages (captured 2026-11-26: Toronto, ON gave 18 facilities).
- **Get Facility**: every unit with In-Store Rent, Online price, promotion, move-in cost, admin fee and lock charge, plus hours, amenities and (US) rating and review count (captured 2026-11-26: store 2044 in Dallas, rated 4.7 from 422 reviews, its 5'x5' unit at 66 USD in store and 39.60 USD online). Promotions can vary between visits; Public Storage does not publish occupancy.
- **Get Reviews**: every review shown for a US facility, newest first, optionally one star rating; no reviewer names (captured 2026-11-26: store 2223 had 819 five-star reviews).
- Not available: reviews for Canadian facilities, a review sort, reservations.

Every Public Storage operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: EstateSales.net, 6 operations.** EstateSales.net (estatesales.net, the US estate sale directory run by Vintage Software): estate sales, auctions and moving sales near any US ZIP code or in a city's metro area with their dates, sale type, distance and pictures; one sale in full with its schedule, terms and description; every estate sale company listed for a metro area and one company's public page with its upcoming sales; keyword search over sales and marketplace items; and one marketplace item with its current bid, buy-now price, shipping and pickup. See the [EstateSales.net API page](https://scavio.dev/estatesales-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Get Sales**: a ZIP Code, or City and State (the city's metro area); When (today, tomorrow, starting within 15 days), Sale Types and 5 sorts apply to the first 20 sales the page lists, nearest first; total_count and filtered_count are the site's own counts (captured 2026-11-26: around ZIP 75201, Dallas, TX, the site counted 164 sales and listed 20, the nearest 2.13 miles away).
- **Get Sale**: by sale ID or link, with local and UTC times for every sale day, terms, description and pictures; a company-run sale's street address is given once its show-address time has passed.
- **Get Companies** and **Get Company**: every company listed for a metro area (captured 2026-11-26: Dallas-Fort-Worth-Arlington, 226 companies) and one company's page with its current and upcoming sales; testimonials carry no author names.
- **Search Sales and Items**: 24 a page, pages 1 to 4 (captured 2026-11-26: lamp gave 1057 results over 45 pages). Get Item reads one marketplace item with its bids, buy-now price, shipping and pickup; no bidder identity is returned.
- Private sellers are never identified: a private sale gives its city, state and ZIP only. Company names, phones, websites and addresses are their public business contact.
- Not available: sales past the first 20 of an area, search pages past 4, bidding or buying, price history.

Every EstateSales.net operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout (Get Company and Search Sales and Items can take 10 to 50 seconds). Failed calls are not charged; a not-found is charged.

**New resource: Goodreads, 14 operations.** Goodreads (goodreads.com, Amazon's book community): book, list and quote search; one book in full by ID, link or ISBN with its rating distribution, genres, series, awards and Kindle price as Goodreads shows it; reader reviews with Goodreads' own sorts and star, language and edition filters; authors with their books and series; every edition of a work; Listopia lists, the lists a book is on and list search; quotes; a genre's most shelved and most read books; and new releases by genre or month. Goodreads retired its official API (no new developer keys since 2020). See the [Goodreads API page](https://scavio.dev/goodreads-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search**: books (by title, author or ISBN), lists or quotes, 20 a page up to page 100; Goodreads search has no sort or field filter (captured 2026-11-26: dune gave over 111k books, the first Dune by Frank Herbert, rated 4.29 from 1732454 ratings).
- **Get Book**: by Book ID or URL, or by ISBN (checksum verified). Returns work_id (what Get Editions and Get Quotes take), genre slugs (what Get Genre Books takes), awards, Kindle price (USD, as given) and the first 30 reviews in popular order.
- **Get Reviews**: 30 a page, Sort (popular, newest, oldest), Stars, Language, Edition Only, and Pages 1 to 4 (up to 120 reviews of one view per call; Goodreads has no jump to a deeper page). Sorted, filtered or multi-page views take 15-60 s, up to about 2 minutes.
- **Get Genre Books**: Popular (the first 50 of the genre's shelf, most shelved first) or Most Read This Week; one page per genre. **Get New Releases**: by Month (YYYY-MM, the first 15 Goodreads shows) or by Genre.
- Reviewer names, avatars and profile links are never returned (profile links are cut out of review text); a list's creator is not returned.
- Not available: user shelves and profiles, reading challenges, groups, ratings history.

Every Goodreads operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Expedia, 4 operations.** Expedia (expedia.com, Expedia Group's travel booking site) in 50 Expedia market-languages: hotel and stay search by place or region ID for your dates and adults, with the large price as Expedia shows it, the nightly price, the total for the stay, the was price, Expedia's fees line, deal and scarcity badges and the guest rating; one property page in full with every amenity group, fees, policies, what is nearby and FAQs; Expedia's price calendar for one property; and Expedia's destination suggestions. See the [Expedia API page](https://scavio.dev/expedia-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Market**: 50 market-languages from the United States (default, USD) to Saudi Arabia (SAR), each in its own language and currency. Get Property and Get Price Calendar are not available in the United Kingdom, Brazil, Hong Kong (all three languages), Malaysia and the Philippines, where Expedia answers hotel pages with another country's site; Search Properties and Get Suggestions work there.
- **Search Properties**: Destination or Region ID plus Check-In and Check-Out (at most 28 nights), adults (one room), 4 sorts, star rating, amenity and guest rating filters. The top results of Expedia's first page: 3 on most requests (partial: true), up to 10 on some; no further page can be fetched (captured 2026-11-26: Las Vegas, NV for 2027-01-20 to 2027-01-23 with 2 adults gave 10 of 24 matched properties, the first at 1297 USD for 3 nights).
- **Get Property**: read without dates; rooms, dated rates and review texts are not offered (use Search Properties for dated prices).
- **Get Price Calendar**: the price Expedia shows for each day from today to about 10 months ahead, labelled by Expedia "Lowest prices in the past 24 hours" (captured 2026-11-26: property 17117062 in New York, 241 days, 232 with a price). Send the property path from Search Properties where you can.
- Not available: review texts, results past Expedia's first page, flights, cars, booking.

Every Expedia operation is billed on what it cost: 2 credits for most pages, 1 on some New Zealand, Korea and Indonesia pages; credits_used says what was charged. Every operation carries a 240-second request timeout (a call can take up to about 4 minutes). Failed calls and another market's page are not charged; a not-found is charged.

## What changed in 0.95.0

**8 new resources, 50 operations:** Rent.com, Trulia, StreetEasy, RentCafe, Vrbo, TrueCar, Edmunds, Kelley Blue Book. All are new resources; no existing operation changed.

**New resource: Rent.com, 6 operations.** Rent.com (rent.com) and Apartment Guide (apartmentguide.com, the same rentals), the US rental listing sites run by Redfin: rentals by city and state, ZIP or neighborhood with the listed rent, rent by bed count, units available, rent specials and price drops; one rental in full with floor plans and their units, fees, pet policies, parking and amenities; the unit listings in one building; Rent.com's average rent per bed count with its year-on-year change and monthly series; search-box suggestions; and the cities of a state. See the [Rent.com API page](https://scavio.dev/rentcom-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Rentals**: City and State (optionally a Neighborhood) or a ZIP Code; property type, beds, baths, monthly rent range, minimum square feet, pets, cheap or luxury, rent specials, up to 8 amenities, 6 sorts; 30 a page on Rent.com, 50 on Apartment Guide (captured 2026-11-26: 2-bed apartments in Austin, TX by lowest price gave 1819 listings and 20380 available units, the first from 624 USD a month).
- **Site**: Rent.com (default) or Apartment Guide on Search Rentals, Get Listing and Get Suggestions. Apartment Guide takes City and State (with one Beds value) or a ZIP Code, and Page; every other filter is Rent.com only.
- **Get Listing**: floor plans with their units, fees, pet policies, parking, amenities, office hours, rent specials, price drops, lease terms, schools, nearby places and walk score. Apartment Guide's 5898701 and Rent.com's lc5898701 are the same listing.
- **Get Rent Trends**: the current average rent per bed count with its year-on-year change and the monthly series as Rent.com publishes it on the page; series_range says which months it covers, and it can end well before today (captured 2026-11-26: Los Angeles, CA, 2024-04 to 2025-05).
- No phone number, email or agent or landlord name is returned; the management company is given only for listings a property manager pays to list.
- Not available: rental applications or tours, price history beyond the listed price drops, homes for sale.

Every Rent.com operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged, and a page past the last one is an empty page with a note (charged).

**New resource: Trulia, 5 operations.** Trulia (trulia.com, Zillow Group's home and neighborhood site): one neighborhood with Trulia's "What Locals Say" survey results and safety statements, resident reviews, homes for sale and for rent, the commute, amenities, schools and Trulia's market snapshot; homes for sale, for rent or recently sold; one home or rental building in full; one school with its GreatSchools ratings; and place suggestions. See the [Trulia API page](https://scavio.dev/trulia-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Get Neighborhood**: survey results and safety statements with their percentages, resident reviews (up to 40 shown; the total and category counts cover all), facts, amenities, schools and (on by default, same credit) the market snapshot and median sale price history with the scope Trulia gives them (captured 2026-11-26: Upper East Side, New York, 1480 survey responses, 277 resident reviews, average sale price $1.47M in October 2026). Crime data is no longer on Trulia.
- **Search Homes**: a ZIP code, "City, ST" or "Neighborhood, City, ST"; for sale (default), for rent or recently sold; bed, bath, price, square-foot, year-built and HOA filters, property types, keyword, pets on rentals, 7 sorts, 40 a page up to page 50 (captured 2026-11-26: homes for sale in Austin, TX gave 2146).
- **Get Property**: a home by zpid, a rental building by building ID, or either by link: Zestimate and Rent Zestimate as Trulia shows them, price and tax history, payment estimate, the neighborhood's location ID, and for buildings floor plans with units, fees and special offers.
- **Language**: English or Spanish where Trulia publishes Spanish pages: rental searches, buildings and neighborhoods.
- No listing-agent names, phones, emails or license numbers and no reviewer names are returned; brokerage company names are.
- Not available: crime data, agent profiles, more than 50 pages of one search.

Every Trulia operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: StreetEasy, 5 operations.** StreetEasy (streeteasy.com, Zillow Group's New York City real estate site, covering NYC's five boroughs and North New Jersey): homes for sale, rentals and past sales with StreetEasy's own filters and sorts, net effective rent and months free on rentals, one listing in full with its price changes, monthly charges and the unit's past listings, one building with its policies and per-bedroom inventory, the building directory of an area, and the monthly market data StreetEasy publishes for New York City. StreetEasy publishes no public API for its listings. See the [StreetEasy API page](https://scavio.dev/streeteasy-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Area** is required on Search Listings and Get Buildings: a borough, a neighborhood, a North NJ city, nyc, or a StreetEasy area ID (captured 2026-11-26: rentals in Jersey City gave 2927 listings).
- **Search Listings**: Mode For Sale, For Rent or Sold; price, bedrooms, bathrooms, size, home type, sale type, year built, amenities, pets, ZIP, by owner (rent), in contract (sale), 7 sorts, up to 100 pages. Featured and sponsored cards come first, with their placement.
- **Get Listing**: by link or path, or by ID with a Listing Type (sale or rent). Price changes, monthly maintenance, taxes and common charges, net effective rent and months free, move-in fees, the unit's past listings and the area's recent-listing prices for that bedroom count (captured 2026-11-26: a one-bedroom at 99 Provost Street, Jersey City, at 4730 USD a month, net effective 4336 USD with 2 months free).
- **Get Market Data**: New York City only (New Jersey areas have no published series); sales by home type or rentals by bedrooms, monthly from 2010-01 (captured 2026-11-26: Williamsburg median sale price 1450000 USD in 2026-10).
- No agent or private landlord names, emails, phones or photos are returned; the brokerage is.
- Not available: agent profiles, reviews (StreetEasy has none), search suggestions, the Hamptons.

Every StreetEasy operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: RentCafe, 6 operations.** RentCafe (rentcafe.com, Yardi's US and Canada rental listing site): rental search in any US or Canadian city, ZIP code, neighborhood or state, rents in USD or CAD, English or French pages; one listing in full with every floor plan, its fees and pet policy, amenities and RentCafe's own renters summary; every unit of a floor plan with its base rent and move-in date; resident reviews; location and property suggestions; and the rent trends RentCafe publishes for US cities. See the [RentCafe API page](https://scavio.dev/rentcafe-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Rentals**: by Location (austin-tx, 78704-tx, downtown-toronto-toronto-on, a state), City and State, or ZIP Code and State; property type, ONE Filter per search (beds, rent specials, short-term, furnished, utilities included or an amenity) plus price range and pet-friendly, 5 sorts, 25 a page (captured 2026-11-26: 2-bedroom apartments in austin-tx gave 4228 listings; toronto-on 8559 in CAD).
- **Market and Language**: United States (USD) or Canada (CAD), read from the location when left as is; French returns RentCafe's French pages with the same listings and prices.
- **Get Property**: floor plans with their units and rents, policies (deposit, application and pet fees), amenities, category ratings, RentCafe's renters summary and reviews (captured 2026-11-26: Bridge At Indigo in Austin, 1130 to 2880 USD across 9 floor plans, rated 4 from 39 reviews). Get Floor Plan Units lists every unit of one floor plan with its base rent and move-in date.
- **Get Reviews**: 10 a page in RentCafe's order; RentCafe offers no review sort or star filter. No reviewer names.
- **Get Rent Trends**: US cities only (captured 2026-11-26: Austin, TX averaged 1643 USD, 1664 a year earlier); a city without a rent trends page is a not-found, not charged.
- Not available: tours, contact or application forms, price alerts, price history.

Every RentCafe operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged (except Get Rent Trends).

**New resource: Vrbo, 3 operations.** Vrbo (vrbo.com, Expedia Group's vacation rental site) in 20 vrbo.com market-languages: vacation-rental search by place or region ID for your dates and guests, with the nightly price, the total for the stay, the was price, Vrbo's fees line and refund deadline, the guest rating and Premier Host badges; one property in full with every amenity group, house rules, highlights, photos and what is nearby; and Vrbo's destination suggestions. Vrbo's own API (Expedia Group's partner program) is for approved partners, not self-serve. See the [Vrbo API page](https://scavio.dev/vrbo-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Market**: United States (default, USD), United Kingdom (GBP), Canada in English or French (CAD), Mexico (MXN), Brazil (BRL), Spain, Italy, Portugal, Netherlands, Austria, Greece, Finland (EUR), Denmark (DKK), Sweden (SEK), Norway (NOK), Japan (JPY), Singapore (SGD), Australia (AUD), New Zealand (NZD), each in its own language and currency. abritel.fr, fewo-direkt.de, stayz.com.au and bookabach.co.nz are separate sites and are not covered.
- **Search Properties**: Destination or Region ID plus Check-In and Check-Out (at most 90 nights); adults, children's ages, 5 sorts and Vrbo's filters (property type, amenity, house rule, pets, location type, Premier Host, minimum bedrooms). The first 50 results only: Vrbo's results pages carry no further page. Vrbo sometimes answers with a 3-result page; Scavio asks again (up to 4 attempts) and returns those 3 with partial: true if that is all Vrbo gives (captured 2026-11-26: Destin, Florida for 2027-01-15 to 2027-01-18 with 2 adults gave 50 of 394 matched properties, the first at 264 USD a night, 792 USD for 3 nights).
- **Get Property**: read without dates; default_price is the site's own default stay, not a quote. Host: Premier Host flag and languages only (no host name, biography or photo).
- Not available: reviews, the availability calendar, dated prices on a property (use Search Properties), results past the first 50, booking.

Get Property and Get Suggestions cost 2 credits; Search Properties costs 2 per attempt, 2 to 8 (usually 2 to 6). credits_used says what was charged. Every operation carries a 240-second request timeout (a search can take about 3 minutes). Failed calls are not charged; a not-found is charged.

**New resource: TrueCar, 9 operations.** TrueCar (truecar.com, the US car-buying marketplace): new and used dealer inventory around any US ZIP with the price, MSRP, TrueCar's own price label and rating as given, mileage, history counts and the dealer; one listing in full by VIN or link with TrueCar's price summary, dealer fees, specs, warranties and history flags; TrueCar's model overviews with trims, starting MSRP and the starting market average; owner reviews per generation; dealer profiles and one dealer's lot; makes, models and suggestions. TrueCar has no public API. See the [TrueCar API page](https://scavio.dev/truecar-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **ZIP Code** is required on Search Vehicles (US only, USD; captured 2026-11-26: a used Toyota RAV4 around 10001 gave 2440 vehicles, the first a 2017 RAV4 Hybrid XLE at 16485 USD with 125334 miles, 5.8 miles away). TrueCar also lists far-away vehicles offered with delivery: read distance_miles.
- **Search Vehicles**: make and model (names or slugs), 30 a page, TrueCar's ten sorts, radius, year, price, maximum mileage, trim, body style, drivetrains, colours, fuel types, accident-free and certified pre-owned; total is capped at 10,000 by TrueCar. Get Dealer Inventory lists one dealer's lot the same way.
- **Get Listing**: by VIN or truecar.com listing link. The VIN is an input only and is never returned: Search Vehicles and Get Dealer Inventory carry no VIN or listing link, so their results cannot be passed to Get Listing.
- **Get Model Overview**: trims with starting MSRP and TrueCar's Starting Market Average as labelled (captured 2026-11-26: 2026 Toyota RAV4 LE from 33495 USD MSRP, starting market average 32766.12 USD, owner rating 4.38 from 5069).
- **Get Owner Reviews**: grouped by generation as TrueCar groups them, star and text filters, up to 100 a page in TrueCar's own order; no reviewer names, initials or states.
- Not available: keyword search, a mileage minimum, private sellers, a review sort, dealer reviews, delivery quotes, payment estimates, price history.

Every TrueCar operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Edmunds, 8 operations.** Edmunds (edmunds.com, the US car research and shopping site owned by CarMax): new and used car listings around any US city with the price, price change, MSRP and Edmunds' own local and national deal rating as given; one listing in full with dealer fees and price history; owner reviews per model year; dealer pages with sales and service ratings and reviews; a model year's research page with Edmunds' expert review; MSRP, invoice and Edmunds Suggested Price per trim; and Edmunds' used-car values per condition. Edmunds' own API is for partners and dealers only. See the [Edmunds API page](https://scavio.dev/edmunds-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **City and State** are required on Search Listings (US only, USD); a ZIP is not accepted, because Edmunds places a search by its own city pages (captured 2026-11-26: a used Toyota RAV4 around New York, NY gave 3124 listings, among them a 2015 RAV4 Limited at 7995 USD with 157526 miles, rated Great against Edmunds' local estimate of 13201 USD).
- **Search Listings**: make and model or every make (used), radius 10-500 miles, 5 sorts, year, price and mileage ranges, trim, drivetrain, exterior colour, body type, deal rating and no accidents, 21 a page.
- **Get Listing**: by VIN with make, model and year, or by its edmunds.com link. The VIN is an input only and is never returned anywhere; listing photos are not returned.
- **Get MSRP and Price** and **Get Appraisal Values**: Edmunds computes its Suggested Price and its used-car values for a place of its own and names it (suggested_price_near, values_near); read it with the figures (captured 2026-11-26: 2025 Toyota RAV4 XLE, Edmunds Suggested Price 30140 USD near Paramus, NJ 07652). Appraisal values are Edmunds' estimates, not an offer.
- **Get Consumer Reviews** and **Get Dealer**: no reviewer names; names are also taken out of dealer replies. Private sellers show city and state only.
- Not available: ZIP-based search, a VIN-specific appraisal, stock numbers, listing photos.

Every Edmunds operation costs 2 credits; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Kelley Blue Book, 8 operations.** Kelley Blue Book (kbb.com, Cox Automotive's car value and research site): a car's Kelley Blue Book values by make, model, year, trim, condition and mileage, every price type KBB gives (17 for a used car) with KBB's adjustments, optionally for a US ZIP code; one model year's trims, depreciation, specs and rankings; cars for sale around a ZIP with KBB's deal rating; one listing in full; owner reviews; dealers near a ZIP and one dealer's inventory; and KBB's make and model directory. KBB's own data feed is a business contract, not a self-serve API. See the [Kelley Blue Book API page](https://scavio.dev/kbb-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Get Car Value**: Make, Model (KBB's slug), Model Year and Trim (trim slug from Get Model Year, vehicle ID or a unique trim name); Intent, Condition, Mileage and ZIP Code are optional. Without a ZIP code the values are for KBB's default location; ZIP Code needs Mileage and works for Buy Used and Trade In or Sell, not Buy New (captured 2026-11-26: a 2021 Toyota RAV4 LE Sport Utility 4D at 40000 miles in good condition had a Fair Purchase Price of 25950 USD at KBB's default ZIP 92620 and 25410 USD at ZIP 10001).
- **Search Cars for Sale**: ZIP Code required; used, new or all, make and model (never widened to the whole make), radius, 4 sorts, year, price and mileage ranges, drivetrain, exterior colour, dealer or private seller, 25 or 100 a page (captured 2026-11-26: used Toyota RAV4 around 10001 gave 574 listings).
- **Get Reviews**: 8 a page, pages 1 to 10, 3 sorts and a star filter; no reviewer name, nickname or location.
- **Find Dealers**: up to 50 nearest a ZIP code; no paging, so narrow with Radius or Make. Dealer details are the dealer's public business details.
- No VIN or stock number is returned; private sellers carry city, state and distance only.
- Not available: dealer reviews (rating and count only), a VIN lookup, review pages past 10, Kelley Blue Book Canada or Brazil.

Every Kelley Blue Book operation costs 1 credit; Get Car Value with a ZIP code costs 2 (up to 6), and Get Reviews past page 1, with another sort or a star filter 1 or 5. credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.94.0

**14 new resources, 114 operations:** Space NK, Lookfantastic, Cult Beauty, YesStyle, Notino, Douglas, Boots, RockAuto, Cars.com, Autotrader, CarGurus, CarMax, Carvana, Bring a Trailer. All are new resources; no existing operation changed.

**New resource: Space NK, 9 operations.** Space NK (spacenk.com, the London-based luxury beauty retailer, owned by Ulta Beauty): product search, category and brand lists with Space NK's ten sorts, price next to the struck-through price and Space NK's badges, the online stock count of a shade or size, customer reviews with star distribution and skin context, the UK stores near a postcode with in-store and Click & Collect flags for one product, and the gifts with purchase on the offers page. Space NK has no public API. See the [Space NK API page](https://scavio.dev/spacenk-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Market**: United Kingdom (default, GBP), Ireland (EUR), Netherlands (EUR, Dutch copy) or Australia (AUD), each in its own currency as Space NK prices it. The US is not offered (Space NK's US path shows UK prices).
- **Search Products, Get Category Products, Get Brand Products**: 36 a page, 10 sorts, a Brand filter (not on Get Brand Products); Fill All Products returns all 36 in full instead of the first 12 plus 24 IDs.
- **Get Reviews**: takes the product ID starting with M (not a shade or size ID); up to 100 a page, 4 sorts, star filter, text search; one English review pool on every market; no reviewer names.
- **Get Stores**: UK only; one product plus a full UK postcode, or latitude and longitude; Space NK's in-store and Click & Collect flags, not counts.
- **Get Offers**: UK or Ireland only (the Netherlands and Australia pages show the UK offers in GBP); the page's own validity line.
- Not available: the US market, a price filter (the site ignores it; sort by price instead), store stock counts, price history, cart or checkout.

Every Space NK operation costs 1 credit; Search Products, Get Category Products and Get Brand Products with Fill All Products cost up to 5 (one extra call per product filled). credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Lookfantastic, 7 operations.** Lookfantastic (lookfantastic.com, THG's beauty retailer with 10 country sites): price, RRP as Lookfantastic gives it and the site's offer text per product, every shade or size with its own price, stock and barcode (EAN), the 10 latest reviews, the current offers with their end times, and the same SKU priced on each site and in each currency the site offers. Lookfantastic has no public API; its product feeds are for approved affiliate publishers only. See the [Lookfantastic API page](https://scavio.dev/lookfantastic-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Market**: UK and International (lookfantastic.com, default), Germany, France, Spain, Italy, Netherlands, Poland, Austria, Ireland or the EU site, each in its own language and prices.
- **Currency**: on lookfantastic.com one of 22 (GBP default, USD, EUR, AUD, CAD, JPY and more); Poland PLN (default) or EUR; the other sites EUR. Nothing is converted.
- **Search Products**: keywords (in the site's language) or a SKU, up to 40 a page, 7 sorts, filters by brand, skin type, concern, SPF band, key ingredient, formulation, price, rating, discount and any other site filter (Other Filters), facets on request. A mapped keyword returns the page Lookfantastic sends it to, reported in resolved_from.
- **Get List Page**: any list page by path or link: a category, brand (/brands/cerave) or offer page (/black-friday), up to 200 a page (captured 2026-11-26: PIXI Glow Tonic 250ml at 12.6 GBP, RRP 18, on lookfantastic.com and 14.49 EUR on lookfantastic.fr).
- **Get Offers**: the end time Lookfantastic states (ends); no start date.
- Not available: full review paging (only the 10 latest via Get Product), cart or checkout prices, price history, offer start dates.

Every Lookfantastic operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Cult Beauty, 7 operations.** Cult Beauty (cultbeauty.co.uk, THG's beauty retailer): price, RRP as Cult Beauty gives it and the site's offer text per product, every shade or size with its own price, stock and barcode, the 10 latest reviews, the current offers with their end times, and the same SKU on the UK and international sites in 12 currencies. Cult Beauty has no public API; its product feeds are for approved affiliate publishers only. See the [Cult Beauty API page](https://scavio.dev/cultbeauty-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Market**: UK (cultbeauty.co.uk, default, GBP) or International (cultbeauty.com, EUR), both in English.
- **Currency**: the same 12 on both sites (GBP, EUR, USD, AUD, CHF, AED, SAR, ILS, HKD, SGD, JPY, CNY), each with its own price list; nothing is converted.
- **Search Products and Get List Page**: up to 40 (search) or 200 (list) a page, 7 sorts, filters by brand, skin type, concern, SPF content, key ingredient, formulation, a brand's range, price, rating, discount and any other site filter (Other Filters), facets on request.
- **Get Offers**: UK only; International has no voucher-codes page (a 400, not charged). The end time Cult Beauty states (ends); no start date.
- Captured 2026-11-26: PIXI Glow Tonic 250ml at 12.6 GBP (RRP 18) on cultbeauty.co.uk and 14.21 EUR on cultbeauty.com.
- Not available: full review paging (only the 10 latest via Get Product), cart or checkout prices, price history, offer start dates.

Every Cult Beauty operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: YesStyle, 9 operations.** YesStyle (yesstyle.com, the Hong Kong-based online store for Asian beauty and fashion, shipping to 150+ countries): YesStyle's own price, list price and discount for the shipping country in that country's currency, flash-sale and Black Friday labels, the site coupon with its tiers and expiry, every shade and size with its own price, ingredients, brand satisfaction and customer reviews with skin type and photos (no reviewer names). YesStyle has no public API; its affiliate programme runs through Commission Factory and Awin. See the [YesStyle API page](https://scavio.dev/yesstyle-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Country**: search, category, brand, deals and product serve 39 shipping countries (Brazil is held back); Get Reviews and Get Suggestions take any of the 153 countries YesStyle ships to. Language defaults to the country's own on YesStyle (11 languages).
- **Prices per country**: YesStyle keeps regional price lists, and every answer is checked for its country (captured 2026-11-26: COSRX Advanced Snail 96 Mucin Power Essence 100ml at GBP 10.96 in the United Kingdom and JPY 2,497 in Japan).
- **Search Products, Get Category Products, Get Brand Products, Get Deals**: 100 a page, seven sorts, YesStyle's Featured filters (in stock, flash sales, Black Friday, clearance, Korean / Japanese brands, cruelty-free, vegan ...), price band and any facet as JSON; Type, Region and Ingredients on category, brand and deals.
- **Get Product**: sale end date and deal claimed share, availability, ingredients, bestseller ranks, packs, shipping and returns; Include Variants adds every shade and size with its own price.
- **Get Reviews**: 15 a page, four sorts, star, positive, negative, photo and video filters, with the star counts and satisfaction summary.
- Not available: stores, a currency other than the country's, cart or checkout, price history, EAN / UPC.

Search Products, Get Category Products, Get Brand Products, Get Deals and Get Product cost 2 credits (Get Product with Include Variants 3); Get Brands, Get Reviews, Get Suggestions and Get Markets cost 1; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls and a page that came back for another country are not charged; a not-found is charged.

**New resource: Notino, 10 operations.** Notino (notino.com, the Brno-based online perfume and cosmetics store with 27 country shops): every size and shade with its own price, EAN, the lowest price of the last 30 days Notino shows under EU price rules, the RRP where a storefront shows one and the stock level; the voucher code, discount and discounted price on every listed item; promo lists with their terms; customer reviews (no reviewer names); and Notino's stores in 8 countries. Notino has no public API; its affiliate programme runs on the CJ network. See the [Notino API page](https://scavio.dev/notino-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Market**: 27 storefronts (default Germany), each in its own language and currency with its own prices; a product or listing link picks its own storefront. The United Kingdom storefront costs more per call.
- **Get Product**: every variant with price, EAN, lowest_price_30d and stock (captured 2026-11-26: DIOR Sauvage Eau de Parfum 200 ml at 180 EUR on notino.de, 30-day low 170, and 805 PLN on notino.pl), plus deliveries, gift campaigns and the same product on other storefronts.
- **Search Products, Get Category Products, Get Brand Products, Get Promo Products**: 24 a page, six sorts, facet filter IDs; each item carries its deal (e.g. the Black Friday code black with the discounted price). Sorted by relevance, Notino stops a search near 500 products.
- **Get Reviews**: 8 a page, five sorts and a star filter, with rating buckets and per-storefront counts.
- **Find Stores / Get Store**: Czech Republic, Slovakia, Poland, Austria, Hungary, Romania, Bulgaria and Croatia, by city, with 7 days of opening hours.
- Not available: per-store stock (a store count per variant only), postcode store search, cart or checkout prices, price history.

Every Notino operation costs 1 credit (2 on the United Kingdom storefront); a paged, sorted or filtered category, brand or promo list costs 3 (4 on gb), as does a search Notino answers with a brand or category page that drops the page, sort or filters; credits_used says what was charged. Every operation carries a 250-second request timeout (review views past the first page can take up to about 4 minutes). Failed calls are not charged; a not-found is charged.

**New resource: Douglas, 10 operations.** Douglas (douglas.de, the Dusseldorf-based beauty retailer with about 1,960 stores in Europe), on 15 storefronts in 13 countries: the price, Douglas' struck-through price, the discount, the 30-day lowest price Douglas shows beside a reduction and the RRP / UVP, per product and per variant, in each storefront's own currency and language. Douglas has no public API; its affiliate programme runs on Awin. See the [Douglas API page](https://scavio.dev/douglas-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Market**: Germany (default), Austria, Switzerland (German or French, CHF), Netherlands, Belgium (Dutch or French), Spain, Italy, Poland (PLN), Czechia (CZK), Slovakia, Hungary (HUF), Romania (RON) and Lithuania, on every operation. Prices and assortment differ per storefront.
- **Search Products, Get Category Products, Get Brand Products**: 48 a page, 6 sorts, brand codes, the sale badge and any facet of the page (Filters as JSON); redirected_to when Douglas sends a keyword to a category or brand page.
- **Get Deals**: the sale department, the Beauty / Black Friday list or any category's sale-badged products, with the storefront's promotions and their legal text (Germany, Austria, Switzerland, Poland). Captured 2026-11-26: Beauty Friday on Germany listed 2,670 products.
- **Get Product**: price, was_price, discount, lowest_price_30d, rrp, unit price, EAN, ingredients, scent notes and every variant; Variant EANs adds each variant's EAN (captured 2026-11-26: Yves Saint Laurent Libre Eau de Parfum 30 ml at 52.99 EUR, was 59.99, 30-day low 52.99, RRP 87).
- **Find Stores, Get Store, Get Review Summary, Get Suggestions, Get Brands**: stores near a city or postcode with opening and holiday hours, Douglas' own review summary, search suggestions and the brand index (about 1,890 brands on Germany).
- Not available: review texts, review paging, per-store stock, store reservation, price history, cart or checkout; Portugal, Croatia, Slovenia, Latvia, Estonia, Bulgaria and France (Nocibe) are not offered.

Every Douglas operation costs 1 credit, 2 on Italy (Find Stores and Get Store stay 1); Variant EANs adds 1 credit per variant looked up (2 on Italy), up to 10; credits_used says what was charged. A listing page takes 5 to 210 seconds, so every operation carries a 250-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Boots, 4 operations.** Boots (boots.com, the UK health and beauty retailer with over 1,800 stores, and boots.ie in Ireland): one product with the price, Boots' was price and Save amount, unit price, every shade or size, the offers and promo codes on the page and the Advantage Card offers, in GBP or EUR, and whether the stores near a place have it. Boots search is not available yet: start from a Boots product link or its 8-digit product ID. Boots has no public API; its affiliate programme runs on Awin. See the [Boots API page](https://scavio.dev/boots-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Market**: United Kingdom (boots.com, GBP, default) or Ireland (boots.ie, EUR: its own prices, and some UK products are not sold there), on every operation; a product link sets the market itself.
- **Get Product**: by link or product ID; returns the catentry_id and each shade or size's item_code that Get Store Stock takes (captured 2026-11-26: CeraVe AM Facial Moisturising Lotion SPF30 52ml at 11.62 GBP on UK and 13.50 EUR on Ireland).
- **Get Store Stock**: in stock or out of stock at the stores near a full UK postcode or a latitude and longitude (Ireland: coordinates, from Find Stores with a town), nearest first; no unit counts. An empty answer is charged.
- **Find Stores, Get Store**: stores near a postcode or town with their services; one store by page slug, store number (UK) or exact name, with opening and pharmacy hours.
- Not available: search, category, brand and deal lists, reviews, ratings, type-ahead, stock counts, price history.

Every Boots operation costs 1 credit; 2 when Boots answered only on a second attempt (3 for two-step lookups: a product by ID, a store by number or name); credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: RockAuto, 11 operations.** RockAuto (rockauto.com, the online auto parts catalog based in Madison, Wisconsin): every brand's listing for one part type on one vehicle with RockAuto's price, tier, fitment notes, pack prices, core charge and closeout flags, part number and OE / interchange search across brands, one part's specifications, OE numbers and warranty, the tools and universal parts catalog, and RockAuto's manufacturer rebates with their printed end dates. RockAuto has no public API. See the [RockAuto API page](https://scavio.dev/rockauto-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme). Pair a part number with the AutoZone and O'Reilly resources for the same part at US store chains.

- **Vehicle chain**: Get Vehicles walks make, year, model and engine; each engine carries its carcode. Get Vehicle Categories and Get Vehicle Parts take make, year, model, engine and carcode together as Get Vehicles answers them (a carcode that answers another vehicle answers 400, not charged). Get Suggestions and Resolve Vehicle also return vehicles with a carcode.
- **Currency and Language**: one US catalog; 15 display currencies (USD default, as RockAuto converts them) and English, Spanish, French or German pages. Get Part is English in every language.
- **Get Vehicle Parts**: captured 2026-11-26, brake pads for the 2010 HONDA ACCORD 2.4L L4 listed 114 items, from 10.23 USD; NGK spark plug 97390 was 4.79 EUR each, or 4.57 EUR each in a pack of 4.
- **Search Part Number**: matches across brands, OE and interchange numbers included (captured 2026-11-26: BOSCH BP1084 at 29.79 USD, or 583.71 MXN in Spanish).
- **Get Promotions**: offers and rebates with the printed expiry, its date and the read date; RockAuto publishes no coupon codes.
- Not available: sort or paging on lists (RockAuto's own order), shipping costs (priced per warehouse in RockAuto's cart), checkout, price history.

Every RockAuto operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout (large part listings can take 80-100 seconds). Failed calls are not charged; a not-found is charged.

**New resource: Cars.com, 8 operations.** Cars.com (cars.com, the US car marketplace run by Cars Commerce): new, used and certified car listings around a US ZIP with Cars.com's sorts and filters, one listing with its price breakdown, deal rating, good deal range and price history, dealer profiles, inventories and customer reviews, owner reviews of a model year, a dealer locator and Cars.com's research pages. Cars.com has no public API for reading listings. See the [Cars.com API page](https://scavio.dev/carscom-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme). Pair a listing with the OfferUp resource for local private-party asking prices on the same model and year.

- **Search Listings**: ZIP and radius, 24 a page up to page 417, Cars.com's 11 sorts, filters for make, model, year, price, mileage, trims, drivetrain, color, deal rating, body style, seller type and keyword; facets on request. total is Cars.com's count, capped at 10,000. Captured 2026-11-26: Ford F-150 around 75201 (Dallas) sorted by lowest price gave 4401 listings, the first a 2005 F-150 XL at 3900 USD.
- **Get Listing**: price breakdown (vehicle price, listed fees, all-in price), Cars.com's deal rating and good deal range as stated, price history, features, vehicle history and CPO terms (captured 2026-11-26: a used 2018 Toyota RAV4 XLE at 21799 USD, rated a good deal, listed at 22399 and dropped twice).
- **Dealers**: Find Dealers by ZIP, make, minimum rating and name; Get Dealer, Get Dealer Inventory (24 a page) and Get Dealer Reviews (10-40 a page, 4 sorts).
- **Get Model Reviews**: owner reviews of one model year, 10-200 a page, with rating, recommend percent and category ratings (captured 2026-11-26: 2019 Toyota RAV4, 4.4 from 458 reviews).
- **Privacy**: no VINs, stock numbers, private-seller names or contact details, reviewer names or towns, or dealer employee names; the dealer's business details are kept.
- Not available: a star filter on reviews (the site has none), sold prices, messaging or checkout.

Every Cars.com operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Autotrader, 5 operations.** Autotrader (autotrader.com, the US car marketplace run by Cox Automotive): new, used and certified cars for sale around any US ZIP code with Autotrader's own deal label next to the Kelley Blue Book Fair Purchase Price range as given, dealer fees and price history per listing, dealer and private-seller listings, dealers near a ZIP with their inventory, and each make's models with the price range per model year. Autotrader has no public API for reading listings. See the [Autotrader API page](https://scavio.dev/autotrader-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Listings**: around a US ZIP (required) with a radius, by make, model and trim code, 5 sorts, filters by model year, price, mileage, body style, drivetrain, colours, dealer or private seller, new / used / certified, fuel, transmission, vehicle history, Good or Great deal, a feature, doors and seats; 25 or 100 a page up to page 100, with price / mileage / year stats for the whole result set.
- **Deal label**: deal_label is Autotrader's own label (Great, Good), based on the Kelley Blue Book Fair Purchase Price range, returned as given in kbb_fair_purchase_price (captured 2026-11-26: a used 2018 Honda Civic LX around Los Angeles at 18881 USD, labelled Great against a KBB Fair Purchase Price of 19440, range 18690-20140).
- **Get Listing**: description, features, specifications, warranties with what remains, Kelley Blue Book owner rating, price history, dealer fees, and the dealer's address, phone, website and hours.
- **Find Dealers** and **Get Dealer**: the first 50 dealers near a ZIP, nearest first (the finder does not page: narrow with radius or make); one dealer with rating, hours, home services, listing count and the first page of its inventory.
- Private sellers: city, state and distance only (no name, phone or street address). No VINs or stock numbers. Not available: dealer reviews (rating and rating count only), autotrader.co.uk or autotrader.ca (separate sites).

Every Autotrader operation costs 2 credits; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: CarGurus, 8 operations.** CarGurus (cargurus.com, the car marketplace run by CarGurus, Inc., in the US, Canada and the UK): car listings around a ZIP, postal code or postcode with CarGurus' own deal rating and expected price next to the asking price, dealers with their reviews and inventory, CarGurus' price trends, model-year research pages and expert reviews. CarGurus has no public API for reading listings. See the [CarGurus API page](https://scavio.dev/cargurus-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Market**: United States (default; cargurus.com, USD, miles), United States in Spanish, Canada (cargurus.ca, CAD, km), Canada in French, United Kingdom (cargurus.co.uk, GBP, miles); data in the market's language and currency. Find Dealers takes the US site only; Get Price Trends and Get Expert Reviews take US, Canada, UK; Get Research Page reads the US site.
- **Search Listings**: around a ZIP / postal code / postcode (required) with the site's radii or nationwide, 11 sorts, filters by year, price, mileage, drivetrain, colour, body type, condition, seller type, deal rating, fuel, transmission, single owner, no accidents, price drops and other CarGurus filter keys; 24 tiles a page up to page 500.
- **Deal rating**: deal_rating, deal_rating_label, deal_score and expected_price are CarGurus' own price analysis, as CarGurus labels it (captured 2026-11-26: a 2024 Toyota RAV4 LE AWD around New York at 27000 USD against an expected 27763, rated Good Deal).
- **Get Price Trends**: the CarGurus Index, a make or a model, with averages with and without fees and the change against 30, 90 and 365 days ago (captured 2026-11-26: US CarGurus Index 28289 USD).
- **Get Dealer**: address, phones, hours, rating, the reviews the page embeds (no reviewer names) and the dealer's inventory, filtered like Search Listings.
- No listing detail operation: each listing already carries the price, expected price, deal rating, mileage, options and specs. No VINs, stock numbers or private-seller details.

Every CarGurus operation costs 1 credit, also when a make or model name is resolved with a first page; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: CarMax, 12 operations.** CarMax (carmax.com, the largest US used-car retailer, with 263 stores in 42 states and no-haggle prices): used-car inventory within a radius of any US ZIP or nationwide, with the price, CarMax's price drops, mileage, features, the store holding the car and the shipping fee and dates to that ZIP; one car in full with CarMax's history callouts and warranties; every photo; the stores and one store's lot; owner reviews per model-year; and the recent CarMax instant offers for a model-year as CarMax shows them. CarMax publishes no public API or affiliate feed for its inventory. See the [CarMax API page](https://scavio.dev/carmax-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **ZIP Code** is required on Search Cars and Get Store Inventory (US only, USD): CarMax prices each car's shipping fee and dates to it (captured 2026-11-26: Ford F-150 within 100 miles of 75201 gave 49 cars, among them a 2026 F150 STX at 44998 USD with 1971 miles and a 49 USD shipping fee).
- **Search Cars**: make and model (F-150 and F150 both work), body type, keyword, up to 8 facet filters, year, price and mileage ranges, max shipping fee, radius 5-500 miles or nationwide, 8 sorts, up to 100 cars a page, facets on request. Get Store Inventory takes the same filters for one store's lot (no keyword, no radius).
- **Get Listing**: price, previous price and price-drop text as CarMax words it, accident and owner counts and CarMax's callouts as given, warranties, features, specifications. Shipping is not part of it: use Search Cars with a ZIP.
- **Get Car Value**: what CarMax offered for cars of that model-year, not an appraisal of any one car; offer_range and the page's headline_range can differ (captured 2026-11-26: 2019 Ford F150, 10 recent offers from 11000 to 20000 USD, headline $16,400-$25,400).
- **Get Reviews**: owner reviews per model-year, 10 a page, 5 sorts and an exact star filter, with no reviewer name or identity. No VIN is returned anywhere.
- Not available: a deal rating or price analysis (CarMax prices are no-haggle), private sellers, store reviews, price history beyond the previous price and drop date, a trim filter.

Every CarMax operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout (a 100-car page can take CarMax about 80 seconds). Failed calls are not charged; a not-found is charged.

**New resource: Carvana, 6 operations.** Carvana (carvana.com, the US online used-car retailer): its national used-car inventory by make and model with Carvana's price, previous price and the Kelley Blue Book value it shows next to the price, Carvana's own tags, shipping cost to a Carvana city page, one vehicle in full with its inspection checklist, imperfections and warranty, and Carvana's model-year guides, trim guides and model lineups. Carvana has no public API. See the [Carvana API page](https://scavio.dev/carvana-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Search Vehicles**: by make and model, 24 a page, 6 sorts, filters by model year, price, maximum mileage, trims, drive types, colours, body styles, fuel types, Carvana's tags (Great Deal, New Price, No Reported Accidents, Single Owner, Recently Added, Low Miles Per Year) and free shipping (captured 2026-11-26: Ford F-150 from 2019 tagged Great Deal, lowest price first: 578 vehicles; a 2019 F-150 XLT at 21990 USD next to a KBB value of 23600).
- **Location**: no ZIP targeting. City takes one of Carvana's own city pages (new-york-ny) and works only without filters or a sort; otherwise the location is the one Carvana sets for the visit. Inventory is national: the location changes shipping costs and delivery flags only.
- **Get Vehicle**: price, previous price, KBB value, powertrain, warranty and what remains, prior use, recalls, the inspection checklist, imperfections with photos, features and packages. No VIN.
- **Get Model Year Guide**, **Get Trims**, **Get Lineup**, **Get Makes**: Carvana's research pages, trim guides, model lineups and in-stock counts per make.
- Not available: keyword search, a minimum-mileage filter, new vehicles, delivery or shipping quotes for an address, monthly payments, taxes and fees.

Every Carvana operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

**New resource: Bring a Trailer, 8 operations.** Bring a Trailer (bringatrailer.com, the online collector-car auction site owned by Hearst): completed auction results with the sale price or the high bid of a lot that ended under its reserve, a model's or make's full price history with sell-through rate and median sold price per currency, one auction in full with its bid history and comments, every live auction, and the make, model and location pages. Bring a Trailer has no public API. See the [Bring a Trailer API page](https://scavio.dev/bringatrailer-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Currency**: amounts are in each lot's own currency as the site shows it (USD, EUR, GBP and others), before the site's buyer's fee (captured 2026-11-26: a 1988 BMW M3 sold for 80000 USD after 29 bids; a Euro 1994 BMW 850CSi sold for 109000 EUR).
- **Search Auction Results**: keywords (or none), 4 sorts, sold or reserve not met, recency, model years, max bid, category, origin, era, no reserve or Premium (not both), and one make, model ID or location ID; up to 60 a page through the first 10,000 results of a query.
- **Get Price History**: every completed result of one model (or a model family's IDs) or make in one call, with sell-through rate and min, max, median and average per currency, capped at 10,000 results (captured 2026-11-26: BMW E30 M3 over the last year, 70 results, 58 sold, median sold price 59250 USD).
- **Get Listing**: sold price or high bid, bid count, views, watchers, location (no ZIP), seller type, the full bid history and paged comments, without usernames, member profile links, chassis numbers / VINs or seller ZIP codes.
- **Get Live Auctions**: every live auction (about 1,000) in one call that takes 20 seconds to 3 minutes, filtered by keyword, make, country, ending within N hours, no reserve and Premium.
- **Get Make / Get Model / Get Location / Get Suggestions** return the make name, model IDs and location ID that Search Auction Results and Get Price History take.

Every Bring a Trailer operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.93.0

**New resource: PC Express, 7 operations.** PC Express (Loblaw's online grocery for Real Canadian Superstore, No Frills, Loblaws, Zehrs, Fortinos, Valu-mart, Your Independent Grocer, Wholesale Club, Provigo and Maxi; Loblaw operates 2,504 stores per its 2025 annual report): what each Loblaw banner charges for the same product code at its default store on one date, with the deal end date and the PC Optimum offer as shown. PC Express has no public API. See the [PC Express API page](https://scavio.dev/pcexpress-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme). For national brands, pair it with the Walmart resource on the Walmart.ca (Canada) domain.

- **Banner** on every operation: Real Canadian Superstore (default), No Frills, Loblaws, Zehrs, Fortinos, Valu-mart, Your Independent Grocer, Real Canadian Wholesale Club, Provigo, Maxi. **Language**: English, or French on Provigo (French only) and Maxi (French by default, English too).
- Prices are each banner's default online store's; choosing a store is not offered, and every answer says which store priced it (store.requested false). The same product code is priced per banner: captured 2026-11-26, No Name Large Size Eggs 12 Pack (20812144001_EA) was 3.93 CAD at Real Canadian Superstore's default store 1033 and 4.17 at Maxi's default store 8976.
- **Search Products**, **Get Category Products** and **Get Collection** (deals-centre, black-friday, no-name, pc-value ...): 48 a page, five sorts, brand codes (No Name, President's Choice), deal types (price reduction, PC Optimum points, multi-buy, member-only price, $1-$5), price band, Prepared in Canada, dietary and aisle filters, Include Facets. Deals carry the end date as shown (expiry_date), no start date; member_only_price is the price the site shows publicly on the item.
- **Get Product**: GTIN, ingredients, nutrition, comparison prices and stock status as given; when the product page does not answer, the item comes from the search listing (source search) at 1 credit. **Find Stores**: a banner's pickup stores by city, postal code start or province, or nearest a latitude and longitude. **Get Store**: 7 dated days of store, pharmacy, clinic and optical hours. **Get Search Suggestions**: the terms PC Express suggests.
- Not available: choosing a store, review text (rating and count only), the printed flyer, Shoppers Drug Mart, Atlantic Superstore, City Market and T&T, cart or checkout, PC Optimum prices behind a login, price history (poll and store the answers).

Credits: 1 per operation; Get Product 5 (1 from the search listing); Get Store 5. credits_used says what was charged. Get Product, Get Store, Find Stores and Get Search Suggestions can take up to 2 minutes, so every operation carries a 240-second request timeout. Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.92.0

**New resource: RONA, 9 operations.** RONA (rona.ca, the Canadian home improvement retailer: RONA+ and RONA stores, about 425 corporate and affiliated dealer stores per RONA inc.): store prices in CAD for up to 60 article numbers at one store in one call, with the regular price, rebate and exact store units, so the same lumber, panels or tools can be priced store by store and next to Home Depot Canada; keyword search, category and weekly deals lists priced at the store you choose; one product with the sale end RONA shows; the 403 stores on RONA's store locator; one store's hours; and which stores near a store have an article. RONA has no public API. See the [RONA API page](https://scavio.dev/rona-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme). Pair a RONA item with the Home Depot resource and Country Canada for Home Depot Canada in the same city: match the same grade and length, or the same model.

- **Get Store Prices**: up to 60 article numbers (comma-separated) at one Store ID: price, regular price, rebate, on sale, exact units, DC and parcel units, aisle, UPC and model. RONA prices some goods per store: captured 2026-11-26, 2-in x 4-in x 8-ft SPF Select Lumber (0971073) was 4.35 CAD at store 41460 (Quebec), 4.22 at 55130 (Ontario) and 4.19 at 62860 (Alberta), while the DEWALT 20 V MAX Brushless Compact Drill/Driver Kit on sale (00277649) was 118 at all three.
- **Search Products**, **Get Category Products** and **Get Deals**: without a Store ID the prices and units are for the store RONA's site picks for the visit (store.requested false); with a Store ID they are that store's. Sorts (not on Get Deals), RONA's filters from Include Facets, On Sale Only, Clearance Only, 24, 48 or 96 a page.
- **Get Product**: sale_ends_text as RONA shows it ("until Dec 10th, 2026") and sale_ends as an ISO date only when unambiguous; units, aisle, nearby stores with units; rating and review count only.
- **Find Stores**: RONA+ and RONA stores, corporate and dealer, by province, city and banner, or nearest a latitude and longitude. **Get Store Stock**: which stores near a store or a point have one article; RONA offers no nearby-store list for some articles (lumber), and the list can come back empty now and then (run it once more).
- units are exact store units; null means RONA showed no count, not zero. Article numbers keep their leading zeros. Language: English (default) or French on every operation.
- Not available: review text, search suggestions, postal-code store lookup (use a latitude and longitude, or a city or province), the printed flyer, cart or checkout, price history (poll and store the answers).

credits_used says what was charged. Answers can take up to about a minute, so every operation carries a 240-second request timeout. Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.91.0

**Sephora Canada on the Sephora resource, 6 new operations.** Sephora Canada (sephora.com/ca, Sephora's Canadian store: 152 stores per its store list on Nov 25, 2026): Canadian beauty prices in CAD (The Ordinary, Dior, Rare Beauty, Supergoop and the rest of the catalogue) with sale prices and dated offers. Sephora publishes no public product or store API. See the [Sephora API page](https://scavio.dev/sephora-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme). For the same product at other Canadian retailers use the Dermstore (Country Canada), Amazon (Amazon.ca) and Walmart (walmart.ca) resources; match on brand, name and size.

- **Country** on Search Products, Get Category Products and Get Product: United States (default, sephora.com, unchanged: a US workflow sends the same request as before) or Canada. Canada Options on the two listings: Sort By, Brand, On Sale Only, New Only, Clean at Sephora Only, Minimum Rating, Minimum and Maximum Price (CAD), Facet Filters (JSON), Include Facets and Language (English or French: the same product and SKU IDs and CAD prices, French names and descriptions). ZIP Code is US only.
- **Same product and SKU IDs as sephora.com**, with CAD prices as Sephora Canada gives them (French prices such as 33,00 $ are read as 33.00). Get Product returns every SKU with price, list and sale price, in stock and only few left, the 10 latest reviews without reviewer names, and Sephora's own AI-generated summary of customer reviews, labelled as Sephora's (read it as Sephora's summary, not as a fact). Captured 2026-11-26: Dior Sauvage Eau de Parfum (P428500), the 3.4 oz / 100 ml SKU 2038131 at 200 CAD, in stock; the Sephora Collection Oil Infusion Hydrating Lip Oil (P518068) at a sale price of 10.50 CAD (list 15.00).
- **New, Canada only:** Get Brand Products (one brand's products with the Canada listing options), Get Brands (the A-Z brand directory), Get Search Suggestions, Get Offers (eligibility, promo code, threshold and the end date as given, no start date; app-only offers flagged; 26 offers on 2026-11-26, among them 30% off Sephora Collection ending 2026-11-30 23:59 PT), Find Stores (152 stores on the store list, by province) and Get Store (address, phone, coordinates, weekly and holiday hours, services; public business data, returned as captured).
- Not available for Canada: stock per store, a store finder by postal code, the full review list with its sorts or a star filter, UPC, Beauty Insider prices, cart or checkout, price history (poll and store the answers).

Credits are the same in both countries: 1 per call, Get Product and Get Offers 2. credits_used says what was charged. Failed calls and refused inputs are not charged; a not-found is charged for Canada. Every Sephora operation now carries a 240s timeout.

## What changed in 0.90.0

**Best Buy Canada on the Best Buy resource, 1 new operation.** Best Buy Canada (bestbuy.ca, Best Buy's Canadian store: 142 stores across Canada per Best Buy's FY2026 10-K, plus a marketplace of third-party sellers): Canadian electronics prices with exact units per store, sale end dates and the environmental handling fee (EHF) by province. Best Buy's developer API (developer.bestbuy.com) covers bestbuy.com only. See the [Best Buy API page](https://scavio.dev/bestbuy-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme). For the same model at other Canadian retailers use the Amazon (Amazon.ca), Walmart (walmart.ca), Costco (costco.ca) and Canadian Tire resources; match on brand and model.

- **Country** on all nine Best Buy operations: United States (default, bestbuy.com, unchanged: a US workflow sends the same request as before) or Canada. Canada Options on Search Products, Get Category Products and Get Deal of the Day: Page Size 1-100, four sorts (Best Match, Price, Customer Rating), the US filters plus Minimum Rating, Sold By, Seller, In Stock Online Only and Facet Filters (JSON), Province and Language (English or French: the same SKUs and CAD prices, French names and links). Results are capped at the first 2,000 of a query (results_capped).
- **Prices are national** (the same in every province and store); only the EHF varies by province. Get Product returns the UPC, sale start and end (UTC), ehf_by_province, and the Geek Squad open-box, open-box and refurbished SKUs with their own prices; its rating and review count are null for Canada (use Get Reviews or Get Prices).
- **Get Availability** for Canada: exact units per store for up to 20 SKUs at the stores nearest a postal code (Max Stores 1-50) or up to 50 store IDs. Captured 2026-11-25: the Apple MacBook Air 13.6" (2026, M5, 16GB / 512GB, SKU 19791103) at 35 units in the Centreville store in Montreal (store 651), at 1589.99 CAD (regular 1789.99, sale ending 2026-12-03 07:00 UTC). A store with no stock record comes back status unknown with units null, never out of stock.
- **Get Deal of the Day** for Canada lists a deal collection instead (Best Buy Canada has none): Black Friday, Top Deals, Clearance, Open Box or Refurbished, with dates_text when the collection's page states its dates ("Sale kicking off November 19 and running until December 3" on Black Friday).
- **Find Stores** for Canada: near a postal code (Radius 1-100 km), in a city, or near a latitude and longitude, with 7 dated days of hours. **Get Reviews** for Canada: Page Size 1-100, Verified Purchases Only, With Photos Only, French-only reviews; no reviewer names.
- **New, Canada only: Get Questions**: customer questions about one product, each with its answer count and top answer, most answered or newest; no asker or answerer names.
- Not available for Canada: per-store prices (the price is national), a Deal of the Day, results past 2,000 per query, review photos hosted off Best Buy, cart or checkout, price history (poll and store the answers).

Every Best Buy Canada operation costs 1 credit; US credits are unchanged. credits_used says what was charged. Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.89.0

**Home Depot Canada on the Home Depot resource, 8 new operations.** Home Depot Canada (homedepot.ca, The Home Depot's Canadian store: 182 stores in 10 provinces): Canadian home improvement prices per store, so the same item's price and exact units at stores in different provinces, and a store's price next to the online price. Home Depot Canada has no public API. See the [Home Depot API page](https://scavio.dev/homedepot-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme). For the same item at other Canadian retailers use the Canadian Tire resource and the Walmart (walmart.ca) and Amazon (Amazon.ca) resources; match on brand and model.

- **New for both countries:** Find Stores (US: near a ZIP code, city or address, up to 20; Canada: near a postal code or city, or latitude and longitude, up to 50, with 7 dated days of hours) and Get Availability (US: price, promotions and pickup stock at a store and delivery to a ZIP code, either or both; Canada: Store ID required, the store's price with exact units and aisle and bay). **Get Delivery Quote** (US only): every delivery option to a ZIP code for a quantity; not available for Home Depot Canada. US credits: Find Stores 2, Get Availability 2, Get Delivery Quote 4.
- **Country** on Search Products, Get Product, Get Reviews, Find Stores and Get Availability: United States (default, homedepot.com, unchanged: a US workflow sends the same request as before) or Canada. Canada Options: Store ID (default store 7274; data.store says which), Page Size 1-40, four sorts (Home Depot Canada has no Top Sellers), Deals (Special Buy, New Lower Price, Savings), Filters (JSON) from an earlier response's facets (Include Facets), Category ID and Language (English or French: the same IDs and CAD prices, French names and links). With a Category ID or Deals the query is optional.
- **Get Product** with a Store ID: price is that store's price (price_source store) and online_price the online price, which can differ, with store_units (exact units), aisle and bay. Captured 2026-11-25: the 2-inch x 4-inch x 8-ft SPF Premium Stud (1000112108) at store 7128 (ST-HENRI, QC) at 4.14 CAD with 2858 units in aisle 19, bay 001, next to an online_price of 6.58. Prices can differ by store (lumber does; the tools, Christmas tree and fridge sampled had one price everywhere).
- **Get Reviews** for Canada: the first 8 reviews per language and the first page of questions; no reviewer names.
- **New, Canada only:** Get Category Products (a category or collection page, priced at a store), Get Categories (the department tree and the current event pages), Get Store Stock (exact units of one item at every store near a postal code or city, no prices), Get Store (one store with 7 dated days of hours and nearby stores) and Get Search Suggestions.
- When Home Depot Canada has no store record for an item that exists, Get Product returns the online price with store_price_returned false, and Get Availability and Get Store Stock answer an unbilled 502.
- Not available for Canada: UPC or barcodes (Home Depot Canada shows none), structured sale end dates (the price badge and Home Depot's promotion text only), reviews past the first 8 per language, delivery quotes, the flyer, cart or checkout, price history (poll and store the answers).

Every Home Depot Canada operation costs 1 credit; the US stays at 2 (Get Delivery Quote 4). credits_used says what was charged. Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.88.0

**New resources: SportChek and Mark's, 8 operations each.** SportChek (sportchek.ca, Canada's sporting goods retailer, a Canadian Tire Corporation banner) and Mark's (marks.com, the Canadian workwear, casual clothing and footwear retailer, a Canadian Tire Corporation banner; L'Equipeur in French): prices in CAD with the was price, sale label and the sale's posted end date each banner shows, filters from the site's own facets, one product's sizes and colours with online units and the units at the store the site assigns, SportChek customer reviews, Mark's customer questions, search suggestions, one store's hours and nearby stores, and the brand and category lists. Neither banner has a public API. See the [SportChek API page](https://scavio.dev/sportchek-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) and the [Mark's API page](https://scavio.dev/marks-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme). Pair a product with the Amazon and Walmart resources for the same model at Amazon.ca and Walmart.ca (match on brand, model, colour and size).

- **Search Products** and **Get List Page** (a category or deals page path from Get Categories, or a sale, clearance or Black Friday page): 24 products a page (12 on Mark's category pages), sorts, Brand, Deals and Filters (JSON) from an earlier response's facets (Include Facets). Deals on a deals page is a 400, not charged.
- **was_price** is the site's was price as given, only where the site shows one; **footnote** is the site's own sentence on it ("Was price reflects the last national regular price this product was sold for.", English pages). A percent off is not returned: compute it from price and was_price and label it computed. **sale_ends** is the sale end date the site shows, as given.
- **Get Product**: variants with their own price, was price and sale_ends, units_at_store and units_online. units_at_store are the units at the store the site assigns to the request's region (assigned_store); a caller cannot choose a store. In our checks prices were the same at every store sampled.
- **Get Reviews** (SportChek): a summary, then page 1 the first 8, pages 2-4 the next 30 each; no reviewer names. **Get Questions** (Mark's): the newest 10 with answers; no asker names.
- **Language** (Mark's): French reads L'Equipeur (lequipeur.com) on Search Products, Get List Page, Get Product, Get Brands and Get Categories: the same product codes and CAD prices, French titles. SportChek is English only.
- Not available: choosing a store for price or stock, stores near a postal code, the flyer, Triangle Rewards or CT Money prices, price history (poll and store the answers), UPC or barcodes (the site shows none), cart or checkout.

Every SportChek and Mark's operation costs 1 credit; credits_used says what was charged. Answers take about 10-90 seconds, so every operation carries a 240-second request timeout. Failed calls and refused inputs are not charged; a not-found is charged.

## What changed in 0.87.0

**New resource: OfferUp, 5 operations.** OfferUp (offerup.com, the US local marketplace for buying and selling used items, cars and trucks): asking prices around any US ZIP code, so the same item's asking prices in different US metros, with the area OfferUp resolved the ZIP to; cars and trucks filtered by dealer or private seller, make, model year and mileage; one listing in full with condition, posted date and vehicle details (no VIN); the category tree; and a seller's public profile numbers. OfferUp has no public API for reading listings; OfferUp for Business (OfferUp Motors, Storefronts) is seller-side tooling that syncs a dealer's own inventory into OfferUp. See the [OfferUp API page](https://scavio.dev/offerup-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme). Pair a listing with the Amazon and Walmart resources for the same item's new price and with Mercari's sold search for sold prices (match on model and title).

- **ZIP Code** is required on Search Listings and Get Category Listings (US only, USD). location.resolved is the area OfferUp named for the ZIP and radius_miles the radius it applied (captured 2026-11-25: 98101 resolved to Seattle, 60601 to Chicago).
- **Search Listings**: keywords, radius, 5 sorts plus newest model year and lowest mileage for vehicles, filters by asking price, condition and category, and in Cars & Trucks by seller type (dealer or private), make, year range and max mileage. About 48 a page up to page 50, has_more, no total count. filters_not_applied lists any filter OfferUp did not apply; Seller Type limits a search to Cars & Trucks (category ID 5.1). Promoted OfferUp listings are marked sponsored.
- **Get Listing**: asking price, original price, firm, status, condition, posted and updated dates, description, photos, attributes, vehicle details (no VIN), local pickup and the seller's public numbers. Listings from search carry no posted date or condition.
- **Get Seller**: seller type, rating, rating count, items sold, joined, response time, last active, badges and the first 20 listings; dealer and business accounts also name, website and opening hours.
- Prices are asking prices, not sold prices. No seller names for individuals (a dealer or business account's name only), usernames, avatars, phone numbers, emails, street addresses, coordinates or VINs; phone numbers, emails and VIN-like codes in titles and descriptions read [removed].
- Not available: sold listings or sold prices (OfferUp does not show them publicly), shipping (OfferUp ended nationwide shipping in 2025; listings are local pickup), search suggestions, a total result count, a seller's listings past the first 20, messaging or offers.

Every OfferUp operation costs 1 credit; Get Listing is 1, or 2 when the listing needs a second, costlier fetch; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.86.0

**New resource: Dermstore, 7 operations.** Dermstore (dermstore.com, the US skincare and beauty retailer, shipping to the US and Canada): price, RRP as Dermstore gives it and Dermstore's offer text per product and per brand, every shade, size or strength with its own price and stock, UPC, auto-replenish discounts, the 10 latest reviews, the current offers with their end times, and US vs Canada prices for the same SKU. Dermstore has no public API; its affiliate programme runs on Awin and offers product feeds to approved publishers. See the [Dermstore API page](https://scavio.dev/dermstore-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme). Pair a product with the Sephora, Ulta Beauty and Amazon resources for the same product and size elsewhere (match on UPC, or brand + name + size).

- **Country**: United States (default, USD) or Canada (Dermstore's own Canadian dollar prices, not converted), on every operation.
- **Search Products**: keywords or a SKU, up to 200 a page, 7 sorts, filters by brand, skin type, concern, SPF band, key ingredient, preference, gender, price, rating and discount, facets on request. A mapped keyword (sunscreen, retinol, eltamd) returns the page Dermstore sends it to, reported in resolved_from.
- **Get List Page**: any Dermstore list page by path or link: a category, brand, /sale, an offer page (/shop/black-friday/30-off), /gift-sets or an ingredient page.
- **RRP and discount**: rrp is Dermstore's RRP as given; discount_percent is computed by Scavio from price and RRP, only when the RRP is above the price. offer is Dermstore's own promotion text, as given; code rates differ by brand (captured 2026-11-25: EltaMD UV Clear SPF 46, 1.7 fl. oz., at 46 USD and 65.78 CAD; SkinCeuticals offered "Earn 10% Back + $25 Gift", double points as Dermstore states it).
- **Get Offers**: the end time Dermstore states (ends); Dermstore gives no start date.
- Not available: a full review feed or review paging (only the 10 latest via Get Product), Q&A, member (VIP) prices, cart or checkout prices, price history, offer start dates.

Every Dermstore operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.85.0

**New resource: Nellis Auction, 4 operations.** Nellis Auction (nellisauction.com, the liquidation auction marketplace with pickup warehouses in Las Vegas, Phoenix, Houston, Philadelphia, Denver and Dallas): a lot's current bid and bid count next to Nellis's own Estimated Retail Price, the buyer's premium percent, open and close times, Nellis's condition grade, the pickup warehouse, the bid history without bidder names, and a sold lot's final price by ID. Nellis Auction has no public API. See the [Nellis Auction API page](https://scavio.dev/nellis-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme). Pair a lot with the Amazon and Walmart resources for the same item's new price and with eBay for sold prices (match on title and brand: Nellis shows no UPC).

- **Shopping Location**: Las Vegas (default), Phoenix, Houston, Philadelphia (pickup in Delran, NJ), Denver and Dallas (run by Lots Of Auctions), with 13 pickup warehouses in all (Get Locations, with opening hours).
- **Search Lots**: open auctions only, as Nellis's own search shows; 48, 120 or 240 a page, 9 sorts, filters by category, brand, pickup warehouse, condition stars, estimated retail range, auction event, color and size, with Nellis's counts (facets).
- **Get Lot**: one lot by ID or link, open, closed or sold. A sold lot's final_price is the winning bid before Nellis's buyer's premium and tax (captured 2026-11-25: a sold lot, ID 141100004, Estimated Retail Price 9.99, closed at 6 after 5 bids). bid_history gives time, amount and Winning or Outbid, with no bidder names.
- **Estimated Retail Price**: retail_price is Nellis's own estimate, as Nellis labels it, not an MSRP. The buyer's premium is, in Nellis's words, "typically 15% but may vary based on the auction event" (buyer_premium_percent per lot).
- Not available: closed or sold lots in search, search suggestions, shipping (pickup only), UPC or model numbers, buy-now, reserve prices, live bid updates, bidding, watchlists, checkout.

Every Nellis Auction operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.84.0

**New resource: Vevor, 11 operations.** VEVOR (vevor.com, the tools and equipment seller with storefronts in 13 countries): VEVOR's price on each storefront in its own currency, the was price only while a VEVOR deal is active (with VEVOR's deal start and end), every variant with its own price and stock, the shipping fee and delivery date by US state or Canadian province, and the same SKU on all 13 storefronts in one call. VEVOR has no public product API (it runs an affiliate programme through Awin and other networks; the Pro Member, Dealer & Distributor and dropshipping programmes are sign-up forms, not APIs). See the [Vevor API page](https://scavio.dev/vevor-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).

- **Country and Language**: United States (www.vevor.com, USD; English or Spanish), Canada (www.vevor.ca, CAD; English or French), United Kingdom (GBP), Australia (AUD), Germany, France, Spain, Italy, Netherlands (EUR, each in its own language), Poland (PLN), Mexico (MXN, Spanish), Norway (www.vevor.co.no, EUR) and Other Europe (eur.vevor.com, EUR; English, Swedish, Danish, Finnish, Norwegian, Portuguese, Czech, Greek, Slovak, Hungarian or Romanian). Each storefront language has its own search index: send the search term in that language.
- **Price per storefront**: measured 2026-11-25, one SKU (GYQXJBMQJQYPKEO1LV0) was 195.01 USD on www.vevor.com, 233.90 CAD on www.vevor.ca, 175.90 GBP on www.vevor.co.uk, 170.90 EUR on www.vevor.de, 261.99 EUR on www.vevor.co.no and 721.90 PLN on www.vevor.pl. Get Prices Across Storefronts returns all 13 in one call (3 credits) and takes the SKU only.
- **Shipping by state**: price and stock do not change by ZIP; Get Shipping needs State on the US storefront and Province on the Canadian one, which drive the fee and delivery date (a welder to Alaska, AK 99501, had a $130 fee; contiguous states were measured free).
- **Was price**: given only while a VEVOR deal is active (deal start and end as VEVOR gives them) or when VEVOR's page shows its own strikethrough price, otherwise null; never compute a discount from it.
- **Lists**: 60 items a page; totals are exact up to 100, then "100+" (total_is_lower_bound).
- **Reviews**: one pool shared across storefronts and a product's variants, so they come in many languages; up to 100 a page, sorts, star and photo filters; no reviewer names.
- Not available: coupon codes (VEVOR shows them only after a claim), the pickup store, Pro or bulk prices, financing, the ships-from warehouse, VEVOR's listings on other marketplaces (use the Amazon, Walmart, Home Depot, Tractor Supply, TikTok Shop or eBay resources), price history, checkout.

Every Vevor operation costs 1 credit except Get Prices Across Storefronts (3); credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.83.0

**New resource: Discount Tire, 15 operations.** Discount Tire (discounttire.com, the US tire and wheel retailer, America's Tire in parts of CA, PA, NJ and NY): the price of a tire at a named store, the same tire at other Discount Tire and America's Tire stores, the tires that fit a vehicle with the original-equipment tire flagged and staggered front / rear sets, and the exact units at the stores near a ZIP; plus tires by size, wheels, models with every size, promotions with their end dates, categories, search suggestions, stores, store hours, tire and store reviews, and the read-only appointment calendar. Discount Tire has no public product API (it runs an affiliate programme through CJ, and fleet customers use an account portal). See the [Discount Tire API page](https://scavio.dev/discounttire-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme). Pair it with the Walmart, Sam's Club and Amazon resources for the same tire (match on manufacturer part number or GTIN), and with AutoZone and O'Reilly Auto Parts for parts.

- **Country**: United States only (www.discounttire.com, USD); Discount Tire and America's Tire are one catalog.
- **Prices are per store**: Search Tires by Size, Get Tires for Vehicle, Get Product, Get Model, Get Wheels and Browse Tire Models take Price At: a store code (Find Stores lists them) or a ZIP code (the nearest store is used), and the response names the store used. Price can differ between stores and is not different at every store: measured 2026-11-25, Michelin Defender 2 225/65R17 (item 108547) was $206 a tire at 9 stores in 8 states and $205 at an America's Tire store in New Jersey; across 45 tires, the stores measured in Texas, Florida and Washington showed no differences, a California store 1, a Michigan store 3 and the New Jersey store 13 of 32.
- **Per tire, not per set**: price is per tire or wheel; Discount Tire publishes no set-of-four price, so 4 x price is arithmetic, not a Discount Tire price. Promotions are Discount Tire's own title and text with its end date (ISO 8601 UTC and as given); no start date.
- **Vehicle fitment**: Get Vehicle Fitment is one step per call (years, makes, models with vehicle_id, trims with trim_id, size options with assembly_id, then the fitment). The 2022 Ford F-150 XLT Crew Cab 2WD is vehicle_id 17361, trim_id 52455, assembly 0000E28B (245/70R17). Get Tires for Vehicle and Get Wheels take the same three IDs; staggered vehicles come back as front / rear sets, each tire with its own per-tire price (a set is 2 front + 2 rear). Ranking Treadwell adds Discount Tire's Treadwell ranking fields, Discount Tire's own estimates, as given.
- **Get Store Stock** gives the exact units of 1-4 items at the stores near a ZIP (5 stores per page, 10-150 miles); a store with 0 units can still say "Available as soon as" with a date.
- **Reviews**: Discount Tire's own tire and store reviews with sorts, a star filter and full paging; no reviewer names.
- **Get Appointment Availability** is read only (Scavio never books); slot start and end are the store's local time (YYYY-MM-DDTHH:MM, no time zone).
- Not available: the deals page text, road hazard and certificate prices, financing, installation and fee amounts, the Treadwell chat, fleet accounts, Tire Rack, price history, checkout and booking.

Every Discount Tire operation costs 1 credit; credits_used says what was charged. Every operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.82.1

**Dollar Tree response shape.** split_case is {available, multiple} (available computed as minimum_quantity < case_pack; fee and store_brand removed), Get Product adds split_case_fee (raw, not a fee) and banner_code (DT or FD), and Get Store Stock replaces ship_to_home.units with max_order_units and adds dc_number to ship_to_home and ship_to_store.

## What changed in 0.82.0

**New resource: Dollar Tree, 10 operations.** Dollar Tree (dollartree.com, the US and Canada discount variety store chain): an item's online case price next to its unit price, case pack, minimum order and split-case multiple as Dollar Tree gives them, and the units of one item at a Dollar Tree store plus its nearby stores; plus search, categories, brands, sale, clearance, New Arrivals and More Choices listings, stores with hours and services, and reviews. Dollar Tree has no public API for its catalog, prices or store stock (suppliers work through its vendor portal and EDI). Pair it with the Dollar General, Walmart, Target and Instacart resources for a price check on the same item.

- **Country**: every operation is United States only (www.dollartree.com, USD) except Get Store, which also takes Canada (Dollar Tree Canada store pages, English, no prices). Dollar Tree Canada has no shopping site.
- **Prices** are Dollar Tree's online unit prices from one national online price list (the same at every store and ZIP measured); Dollar Tree notes that prices and availability may vary between stores and online, and in-store shelf prices are not published online. Online orders are by the case: item 221159 (9-in. White Paper Plates, 40-ct. Packs) was $1.50 a unit, case_pack 30, case_price $45.00, minimum_quantity 5 (captured 2026-11-24). A case pack or case price Dollar Tree gives as 0 is null; stores sell single units.
- **Get Store Stock** needs a store number (Find Stores gives the store numbers near a ZIP; a ZIP alone does not pick a store) and returns the units at that store, up to about 63 nearby stores by store number, ship-to-home cases and the most units orderable for delivery (max_order_units) with an ETA, and ship-to-store with its distribution centre and ETA: item 221159 showed 116 units at store 5126 (New York) and 63 nearby stores, 59 of them with stock.
- **Search Products** matches item numbers, not UPCs. **Get Deals** lists Sale, Clearance, New Arrivals or More Choices (Dollar Tree's multi-price assortment); Dollar Tree publishes no validity dates and no weekly ad.
- **Get Reviews** returns the newest English reviews (up to about 98 per call), many syndicated from brand sites and flagged; no other sort, no star filter, no Q&A, no reviewer names.
- Not available: search suggestions, the weekly ad, deal validity dates, Quick Order / bulk ordering, gift cards, Canada products and prices, price history, checkout.

Every Dollar Tree operation costs 1 credit except Find Stores (5); credits_used says what was charged. Every operation carries a 240-second request timeout, and Get Store Stock, Find Stores and Get Reviews (usually 10-35 s, up to about 2.5 minutes) 300 seconds. Failed calls are not charged; a not-found is charged.

## What changed in 0.81.0

**New resource: Staples, 12 operations.** Staples (staples.com, the US office supply retailer; Staples Canada at staples.ca): an ink cartridge's price next to Staples' own cost per page and the stated page yield, copy paper per ream, and the units of one item at the Staples stores near a ZIP exactly as Staples reports them; plus search, categories, On Promotion and Clearance deals, coupons with Staples' own end dates, stores, reviews with full paging, customer Q&A and trending searches. Staples has no public API for its catalog, prices or store stock (Staples Business Advantage connects contract buyers' purchasing systems). Pair it with the Amazon, Walmart, Target and Best Buy resources for a price check on the same item.

- **Country** is United States (www.staples.com, USD, the default) or Canada (www.staples.ca, Staples Canada, CAD) and **Language** English or French (Canada only), on Search Products and Get Product; every other operation is US only. Canada search returns Staples Canada's top matches (about 5, no paging, sort or filters).
- **Prices** are national: the ZIP changes delivery availability and dates, the store changes pickup units, neither changes the price. Hammermill Copy Plus (item 122374, 10 reams) was $49.99 next to Staples' Regular $83.19, at "$5.00/Ream", with "Offer Expires on 11/28/2026"; the HP 64XL Black High Yield cartridge (item 2724258, "Prints Up to 600 Pages") carried Staples' own "$0.10 Cost Per Page" (captured 2026-11-24).
- **Get Store Stock** lists only the stores near a US ZIP that have the item for pickup, with units as Staples reports them and the pickup text (Ready in 30 mins): the same HP 64XL showed 7 stores near ZIP 60540 with 63 units in all. An empty list means no nearby store has it or it is not offered for store pickup. Staples returns a threshold value beside the units; it is passed through as given.
- **Get Product** adds page_yield, sheets_per_ream, promotions and offer_expires (Staples' own texts and expiry), coupon codes and ream / carton variants. staples.com publishes no UPC (model is the manufacturer part number); Staples Canada products carry a barcode.
- **Get Reviews** pages up to 100 a page with sorts, star and photo filters and verified and incentivized flags; **Get Questions** returns 10 a page with their answers. No reviewer names.
- Not available: the weekly ad, search suggestions, print and tech service prices, ink recycling rewards, Rewards member prices, price match requests, Staples Business Advantage contract prices, price history, checkout.

Every Staples operation costs 1 credit (credits_used says what was charged) and carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.80.0

**New resource: Nike, 8 operations.** Nike (nike.com, including Jordan Brand): Nike's sale price next to its own full price and discount percent as Nike gives them, every size with its GTIN, and Nike's launch calendar with price, release start, method and a per-size level for each launch item; the same style code priced on 62 storefronts in 42 countries, each in its own currency. Plus search, listings, Jordan / ACG / SB, the Sale listing and review summaries. Nike has no public API for catalog, prices or launches. Pair it with the Foot Locker, Dick's Sporting Goods, Amazon and eBay resources for a price check on the same style code.

- **Country** picks the storefront (United States by default; China is www.nike.com.cn) and **Language** the storefront language where a country has several (Switzerland, Belgium, Luxembourg, Canada, the United States, Japan, Spain and others). Get Releases and Get Release are not offered on Vietnam, China or Japan in English; Get Reviews is not offered on China.
- **Prices** are per storefront and differ between markets, also inside the euro zone: the same Nike Dunk Low (style color DD1503-103) was $78.97 next to a $120 full price (34%) on www.nike.com, £54.99 next to £109.99 (50%) on nike.com/gb, €59.99 next to €119.99 (50%) on nike.com/fr and ¥17,050 on nike.com/jp (captured 2026-11-24). promotions carry Nike's offer text with its dates.
- **Lists** (Search Products, Get Category Products, Get Brand Products, Get Deals) return Nike's first page only: the 24 product groups Nike's page shows first. Filter tokens come from an earlier response's facets.
- **Get Product** lists every size with its GTIN and Nike's status: sizes, not stock levels. **Get Releases** and **Get Release** carry method (LINE or DRAW, as Nike labels it) and a per-size level (HIGH, MEDIUM, LOW or OOS as Nike gives it) for launch items; before a launch Nike can show LOW on every size. Read-only data: no entry or purchase.
- Not available: store locator, in-store or pickup stock, stock levels for regular products, review paging or Q&A (Get Reviews is the summary and the 3 newest reviews), search suggestions, pages past the first, member prices, gift cards, Nike Factory store prices, Converse, checkout.

Every Nike operation costs 1 credit (credits_used says what was charged) and carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.79.0

**New resource: Michaels, 11 operations.** Michaels (michaels.com), the US and Canada arts and crafts retailer: units of one SKU at the Michaels stores near a ZIP or postal code exactly as Michaels reports them, units of up to 30 SKUs at one store, a product with every colour and size, its price next to Michaels' own "Reg." label and its promotions with Michaels' own start and end dates; plus search, categories, brands, deals (Sale, New, Clearance, Great Buy), stores and search suggestions. Pair it with the Walmart and Amazon resources for a price check on the same item.

- **Country**: United States (www.michaels.com, USD, default) or Canada (canada.michaels.com, CAD), in English or French (Canada). Find Stores, Get Categories and Get Search Suggestions are United States only. With Canada a category is a code path (search facets list them).
- **Prices** are national per country: the store does not change them, it matters for stock. The same Cricut Explore 5 bundle (SKU 10816737) was $199.00 next to "Reg.$249.00" on www.michaels.com and CAD 269.99 next to "Reg.$349.99" on canada.michaels.com. discount_percent is arithmetic on the two prices.
- **Get Store Stock** returns units of one SKU at the stores near a ZIP or postal code as Michaels reports them (not a promise); pop-up stores appear with 0 units and virtual true. **Get Store Inventory** returns units of up to 30 SKUs at one store (Soft Classic Solid Yarn, SKU 10228177: 85 units at store 1191, New York). online_stock on Get Product is Michaels' online stock, not a store's.
- **Lists** mix Michaels items and Marketplace items (seller_type); Marketplace items carry a seller id, no seller name. A UPC search answers with the product group's lead SKU.
- Not available: review or Q&A text (rating and count only), the weekly ad, coupons, classes and events, aisle locations, Marketplace seller names, custom framing, price history (schedule a workflow to track changes), checkout.

Every Michaels operation costs 2 credits (Get Category Products and Get Deals 4 with a /shop/ category; credits_used says what was charged) and carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.78.0

**New resource: Tractor Supply, 12 operations.** Tractor Supply (tractorsupply.com), the US rural lifestyle retailer: an item's price at the store you pick (named in priced_for with the store's price zone), one item's price at up to 25 stores in one call, exact units per store with in-transit stock and its pickup date, and pickup and delivery options for a ZIP; plus search, categories, brands, deals, promotions with dates and store details. Pair it with the Ace Hardware, Walmart and Chewy resources for a price check on the same item.

- **Country**: United States only; no operation takes a country.
- **Prices**: Tractor Supply prices by store, so Search Products, Get Product, Get Category Products, Get Brand Products and Get Deals need a **Store Number** or a **ZIP Code** (Price For; the nearest store Tractor Supply lists for the ZIP is used). Every price answer carries priced_for (store_id, zone, city, state). Tractor Supply's terms note that prices may vary in different geographic markets, and the same item can be priced differently at different stores: the same 50 lb bag of Producer's Pride 16% Layer Pellets (item 2340147) was $14.49 at store 1933 Glendive MT (zone 81) and $20.19 at store 1923 Port Orchard WA (zone 92). Some items carry a manufacturer's minimum advertised price (mapp), reported as given; flagged items can still show different prices at different stores.
- **Get Store Prices** returns one item's price at up to 25 stores, or at the stores nearest a ZIP, with each store's zone and the price range. **Get Store Stock** returns units per store as Tractor Supply reports them, with in-transit units and their pickup date. **Get Fulfillment** returns pickup units and the delivery options (standard, same day, ship to store) with dates for one item at one store and a ZIP.
- **Item numbers** are 7 digits (item_number from a list, e.g. 2340147). **Find Stores** lists the stores nearest a ZIP with hours, price zone, services and dated store events.
- Not available: review or Q&A text (rating and count only), search suggestions, the weekly ad, a clearance list, price history (schedule a workflow to track changes), Neighbor's Club member prices, live chick availability, Petsense, checkout.

Every Tractor Supply operation costs 1 credit (Get Product 2 on the first call for a store not yet looked up; Get Store Prices 1 per 5 lookups, 25 new stores 11; credits_used says what was charged) and carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.77.0

**New resource: Ace Hardware, 11 operations.** Ace Hardware (acehardware.com), the US hardware cooperative: Ace Hardware prices by store. An item's price at the Ace store you pick (named in priced_for), exact units on hand at that store and its 25 nearest, and that store's weekly ad; plus search, categories, brands, deals with promo codes, store details and Ace's paint colours. Pair it with the Home Depot and Lowe's resources for a local hardware price check on the same item (brand + model).

- **Country**: United States only; no operation takes a country.
- **Prices**: Ace stores are independently owned and operated, and the same item can be priced differently at different stores (Ace's terms: pricing varies by location). **Get Product** with a **Store Number** returns the price as Ace shows it for that store, with priced_for (store_id, price_list); without one, priced_for names the price list Ace used (CORP is Ace's online price). msrp is reported as Ace gives it and can be below a store's price. Listing prices (Search Products, Get Category Products, Get Brand Products, Get Deals) are the price Ace shows in its listing, not a store's price.
- **Store numbers**: 5 digits (e.g. 18250 or 03085), shown in every Ace store page link (acehardware.com/store-details/NUMBER). There is no store search by ZIP or city; **Find Nearest Stores** lists the 25 stores Ace names as nearest to one store.
- **Get Store Stock** returns exact units on hand (units_in_stock, soft_units, shelf location_code, regional distribution centre units) at 1-25 stores, or at one store and its 25 nearest (Nearby). Ace answers 0 for a store number or product it does not know, exactly as for one out of stock. **Get Weekly Ad** returns one store's circular with valid_from / valid_to and the ad's own price text.
- Not available: review or Q&A text (rating and count only), search suggestions, ZIP or city store search, pickup or delivery dates, price history (schedule a workflow to track changes), Ace Rewards member prices, Ace Handyman, rentals, Ace-licensed stores outside the US, checkout.

Every Ace Hardware operation costs 1 credit (Search Products 2, or 3 when Ace redirects the search to a category and the list options are applied to it; Get Product 2; Get Store Stock 1 per 5 stores, Nearby 6; Find Nearest Stores with details 1 lookup per store, 25 stores 6; an occasional call costs 2 instead of 1, and credits_used says what was charged) and carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.76.0

**New resource: O'Reilly Auto Parts, 14 operations.** O'Reilly Auto Parts (oreillyauto.com), the US auto parts retailer: O'Reilly part-number cross-reference with prices. Another brand's, AutoZone's or an OE part number in, O'Reilly's matching parts out with price, core charge, rebates and pickup near a ZIP; plus the parts that fit a vehicle, VIN decode, store stock near a ZIP, full product detail with the rating and the 10 most recent reviews, the store directory (US and Mexico), rebates and deals. Pair it with the AutoZone resource for a two-store parts price check on the same part.

- **Country**: United States on every operation; Mexico (O'Reilly's Mexican store directory, in Spanish) on Find Stores and Get Store only. Mexico shows no prices.
- **Prices**: every price is O'Reilly's price for the store O'Reilly assigns to the request, named in priced_for. O'Reilly prices differ by store; there is no store or ZIP input for prices. core_charge is the refundable deposit O'Reilly adds on parts like batteries until the old part is returned.
- **Cross-Reference Part Number** maps another brand's or an OE part number to O'Reilly's parts (it can return 0 matches); when several manufacturers use the number, it answers the lists to choose from first. **Base Vehicle ID** (from Get Vehicles with Level Resolve) limits Search Products, Get Category Products and Get Brand Products to one vehicle at year / make / model level; Level VIN decodes a VIN. On Get Product, vehicle_fit.fits is true or null, never false.
- Lists return 24 a page and O'Reilly serves 20 pages. **Get Store Stock** reports availability states (in store now, store pickup, pickup time), not unit counts. **Get Product** returns the 10 most recent reviews, no paging.
- Not available: unit counts in store stock, a chosen store for prices, reviews past the 10 most recent, Q&A, Mexico prices or catalog, Canada, license-plate lookup, the weekly ad, repair guides, O'Reilly Pro / First Call Online pricing, price history, checkout.

Every O'Reilly operation costs 2 credits (Get Product by line code and part number 4; Cross-Reference Part Number 4 with only one of part type ID and manufacturer or when several manufacturers use the number, 6 with neither; the brand index 4; Get Store Stock and Find Stores by ZIP 4; Get Deals 4) and carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.75.0

**New resource: Instacart, 11 operations.** Instacart (instacart.com), the US and Canada grocery delivery and pickup marketplace: Instacart prices by store at a ZIP. Every store delivering to a ZIP with its pricing label, one product priced at every one of those stores, one query across up to 10 stores, and delivery, pickup or in-store prices side by side; plus a store's search, aisles, deals, pickup locations, suggestions and product reviews.

- **Country**: United States by default on every operation; Canada (instacart.ca, CAD, a postal code as ZIP) on every operation except Search Across Stores and Get Reviews. **Language** French (Canada) returns names, aisles and price text as Instacart shows them in Quebec; Get Suggestions is English only.
- **Prices**: every price is Instacart's price for that store, ZIP and service type, named in priced_for with the retailer's pricing label as Instacart shows it. Retailers set their Instacart prices, which can be above their in-store prices, so an Instacart delivery price is not the store's shelf price; Service Type In-Store returns Instacart's in-store prices where it shows them. Get Retailers marks no_markups (Instacart's "No markups" label) and EBT per store.
- **Compare Prices Across Stores** prices one product at every store delivering to the ZIP (Instacart delivery prices, low to high; no unit price or stock). Product IDs are the same at every store. **Search Across Stores** (US) prices one query at up to 10 stores, up to 20 items each.
- **Get Product**: ingredients, warnings / allergens as given, key nutrients as Instacart lists them, images, the store's price block and rating summary. **Get Deals**: the store's Sales collection (no coupons). **Find Pickup Stores**: pickup locations with 7 days of hours for the 5 nearest. **Get Reviews** (US): 15 a page, no reviewer identity.
- Not available: delivery and service fees or order minimums as numbers (Instacart shows them at checkout), coupons, Instacart+ member prices, account, order or cart data, price history.

Every Instacart operation costs 1 credit (Search Products 3, or 2 when the page fits in Instacart's first answer; Search Across Stores 3 for up to 5 stores, 4 for 6 to 10) and carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.74.0

**New resource: AutoZone, 12 operations.** AutoZone (autozone.com), the US auto parts retailer: AutoZone parts prices by vehicle, the parts that fit a year / make / model in a part type, with price, was price, deal price, core charge, warranty and pickup availability for the store AutoZone prices the request for; part-number cross-reference; full product detail with ratings; every review; the store directory; clearance and mail-in rebates; plus search, product and store stock at a chosen store on AutoZone Brazil.

- **Country**: United States by default on every operation; Brazil (BRL, Portuguese text) on Search Products, Get Product, Get Store Stock, Get Vehicles, Find Stores, Get Store and Get Categories; Mexico on Get Vehicles, Find Stores, Get Store and Get Categories only. Get Category Products, Get Brand Products, Get Reviews, Get Clearance and Get Rebates are US only.
- **Prices**: every price is AutoZone's price for the store AutoZone assigns to the request, named in priced_for. AutoZone prices differ by store, core charges too; there is no store or ZIP input in the US. core_charge is the refundable deposit AutoZone adds on parts like batteries until the old part is returned.
- **Get Category Products** with a vehicle year, make and model (names as Get Vehicles lists them) returns the parts that fit at year / make / model level; items AutoZone ties to an engine read NEEDS_BASE_VEHICLE. **Search Products** takes keywords, AutoZone part numbers and other brands' part numbers (cross-reference). Lists return the first 24 results with AutoZone's total, no paging: narrow with one filter, a price range or a sort.
- **Get Reviews** (US): 10 a page, full depth, sorts, a star filter, AutoZone's review summary, no reviewer identity. **Find Stores** walks states, cities and a city's stores; there is no stores-near-a-ZIP search. **Get Store Stock** is Brazil only.
- Not available: results past the first 24, stores near a ZIP, stock at a chosen US or Mexican store, search suggestions, VIN lookup, engine-level fitment, repair guides, AutoZonePro pricing, Mexico prices, price history, checkout.

Every AutoZone operation costs 1 credit (2 on Brazil Search Products and Get Product, and on Get Store Stock) and carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.73.0

**New resource: HEMA, 13 operations.** HEMA (hema.com), the Dutch variety store: HEMA store stock, the sellable units HEMA's store service reports per store for up to 12 articles near a city or postcode, with the stock level (full, regular or limited), in the Netherlands, Belgium, France, Germany, Luxembourg and Austria; each article's dated price schedule with upcoming promotions as HEMA writes them (e.g. 2+1 gratis); plus search, categories, new arrivals, sale, weekly offers, Christmas and Sinterklaas campaigns, suggestions, stores and HEMA's own product reviews.

- **Country** picks the webshop (Netherlands by default, Belgium, France, Germany), with a **Language** for Belgium (Dutch or French). Luxembourg and Austria have HEMA stores but no webshop: Get Store Stock, Find Stores and Get Store serve them. Prices come in EUR; names, labels and promotion texts in the market's language, as HEMA writes them. Article numbers are the same in every market and prices are set per market; HEMA notes that online prices can differ from store prices.
- **Get Store Stock** answers, per store, the sellable units and stock level as HEMA's store service reports them (not a promise that the shelf has it), with shelf locations, hours and distance. **Get Product** returns the EAN, variants and the dated price schedule, upcoming promotions included. **Get Weekly Offers** (Netherlands, Belgium) returns HEMA's validity label, the ISO date, the week and the promotion cards. **Get Reviews** reads HEMA's own reviews (the Netherlands, France and Germany share the Dutch pool; Belgium has its own), with no reviewer identity.
- No brands operation (HEMA sells its own brand). Not available: price history, checkout or ordering, the photo service and cake ordering, other countries.

Every HEMA operation costs 1 credit and carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.72.0

**New resource: Action, 16 operations.** Action (action.com), the European non-food discount store, on 19 storefronts in 16 countries: this week's Action deals with their validity dates and week id, the same article's price on each storefront (one article number everywhere, priced per market), and the stores near a city or postcode with opening hours; plus search, products, categories, own brands, new arrivals, seasonal collections (Black Friday included), suggestions, reviews and the shop.action.com webshop.

- **Country** picks the storefront (Netherlands by default, Belgium, France, Luxembourg, Germany, Austria, Switzerland, Italy, Spain, Portugal, Poland, Czechia, Slovakia, Romania, Croatia, Slovenia), with a **Language** for Belgium (Dutch or French) and Switzerland (German, French or Italian). Prices come in the market's currency (EUR, CHF, PLN, CZK, RON), never converted; titles and labels in the storefront's language, as Action writes them.
- **Get Weekly Deals** returns week_id (e.g. Promo2026Week47), Action's validity label and ISO valid_from / valid_to dates; a deal week runs Wednesday to Tuesday and the assortment changes weekly. Belgium adds Action Plus loyalty-card deals. **Get Products by Article Number** prices up to 60 article numbers on one market per call: run it once per country to compare.
- **Find Stores** answers the 20 nearest stores (they may cross a border) with 7 dated days of opening hours. Action does not publish store stock. **Get Reviews** serves the Netherlands, Germany, France and Poland only, with Local, International or All scope and no reviewer identity. **Search Webshop** and **Get Webshop Product** read shop.action.com (Netherlands and Belgium): EAN, online stock level (not store stock), order limit and shipping cost.
- Not available: store stock, price history, leaflets, checkout, other countries.

Every Action operation costs 1 credit and carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.71.0

**New resource: Media Expert, 13 operations.** Media Expert Black Week prices, the Omnibus 30-day low and store stock (mediaexpert.pl, Poland, PLN): for any product the price, the old price, the lowest price of the last 30 days that Media Expert shows next to a promotion (EU Omnibus Directive) and the code price with its code and dates, plus Media Expert's stock indicator at the stores nearest a Polish city or postcode; and search, categories, brands, promotions (Black Weeks included), outlet, marketplace sellers, reviews, stores and suggestions.

- **Get Store Stock** takes a product ID (items[].product_id, not the offer ID) and a Polish city, town or postcode, and answers up to 40 stores, nearest first, with stock_level (Media Expert's stock indicator, a bucket such as 0, 2, 9 or 20, not a unit count), in_stock, collect_in_1h (pickup within an hour) and order_to_store_day when the item is not on the shelf. Marketplace items are never stocked in stores (a charged 400).
- Billed on actual cost, 1 to 3 credits per call (credits_used reports each one). There is no Country: one Polish store. Names, specifications, labels and reviews are in Polish, as Media Expert writes them.
- **Search Products** and the list operations return 30 per page by default (up to 50), up to page 100; Media Expert stops counting at 5,000 (total_capped). Price sorts are Media Expert's own order, which follows promotional and code prices. There is no price filter.
- **Get Reviews**: Media Expert's own reviews by SKU, product ID or link, up to 100 per page, six sorts, a star range and a verified-purchase filter, with verified_purchase and incentivized (a review from a Media Expert promotional campaign) flags; no reviewer identity. Not available: Q&A (Media Expert has none), leaflets, price history, unit counts, checkout prices.

Every Media Expert operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged. Also in 0.71.0: the Argos Trusted Seller delivery copy (delivery fields are null; the seller sets delivery).

## What changed in 0.70.1

Argos descriptions follow the API: delivery `later` is Argos's "Delivery within N days", with the new days field; Search Products, Get Category Products and Get Deals return total_capped (Argos stops counting at 10,000); store types are defined (a collection point is collect-only, inside_sainsburys is an Argos counter inside a Sainsbury's store); product rating is null without reviews and badges come one per code; phones read +44...; a postcode that does not exist ends in an unbilled 502 after about 50 seconds; Trusted Seller items carry null delivery fields (the seller sets delivery and Argos shows no charge). Nothing else changed.

## What changed in 0.70.0

**New resource: Argos, 10 operations.** Argos store stock, prices and reviews (argos.co.uk, UK, GBP): which Argos stores near a UK postcode can hand over one or more products and whether they can be delivered to a postcode, next to price, was price, offers and badges; plus search, categories, deal collections, product detail, reviews, Q&A and stores. Every operation costs 2 credits. Nothing else changed.

- **Get Store Stock** takes 1 to 10 product ids and a UK postcode (up to 10 stores within 50 miles). Each store answers a state per product: collect_now, collect_today, collect_tomorrow, collect_later, out_of_stock or not_available, with available_from; delivery answers same_day (Fast Track), next_day, later, out_of_stock or not_available. Availability states, not unit counts. **Delivery Postcode** (default: Postcode) is where delivery is checked. Trusted Seller items are never stocked in stores.
- Prices are numbers in GBP as Argos shows them: price, was_price, save (computed by Scavio as was_price - price), offer_text (the site's own words) and badges as given. seller is argos or trusted_seller (Argos's marketplace). There is no Country: one UK store (Argos Ireland closed in 2023).
- **Search Products**, **Get Category Products** and **Get Deals** return 24 per page, pages 1 to 200; Top 100 is 2 pages of 60. Tu Clothing items are left out and counted in tu_clothing_excluded.
- **Get Reviews**: up to 100 per page, five sorts and a star filter, syndicated reviews flagged with their source, and Argos's own AI-generated review summary labelled as such; no reviewer names, locations, ages or genders. Not available: unit counts, price history, a brand directory (brand is a filter), Argos Ireland, card or checkout prices, Argos Pay terms.

Every Argos operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.69.1

Fashion Nova descriptions follow the API: Get Collection Products pages 1 to 166 (a collection lists up to about 10,000 products; dedupe by product_id + color across pages), items and products carry code_lowers_price (price_with_code is 40% off the compare-at price and can be at or above the listed price), reviews are per style and mostly English, total_pages is approximate, and brand is the store's vendor field. Nothing else changed.

## What changed in 0.69.0

**New resource: Fashion Nova, 7 operations.** Fashion Nova sale prices in 104 countries: each style's price, compare-at (struck-through) price, percent off, final-sale flag and per-size stock in the storefront's own currency; search, collections (sale, best sellers, new, back in stock) to full depth, product detail with every colour and size, the navigation tree, search suggestions, reviews and similar styles. Every operation costs 1 credit. Nothing else changed.

- **Country** picks the storefront (default United States; 104 in all, 37 currencies; International is the site's International storefront in USD) on Search Products, Get Product and Get Collection Products. **Language** is English (default) or Spanish (67 countries; not the United States). A country or language Fashion Nova does not run answers 400 before anything is charged. Get Categories and Get Search Suggestions are the same in every storefront, Get Reviews is one English review pool for every market, and Get Similar Products answers from the US store in USD.
- percent_off is computed by Scavio from the price and the compare-at price. In the 27 EEA countries Fashion Nova shows VAT-inclusive prices and no compare-at price, so compare_at and percent_off are null there. Size quantities are the stock the page shows, not a guaranteed inventory count.
- **Search Products** is semantic: its total moves between calls, a later page can repeat a few items, and it shows its first 18 pages of 60 (6 under a sort other than Featured). **Get Collection Products** pages through fully (pages 1 to 200). A facet the list does not offer matches nothing and is listed in unrecognized_filters.
- **Get Reviews**: 10 per page, pages 1 to 8, four sorts and a star filter; no reviewer names. **Get Product** carries site_ai_review_summary, Fashion Nova's own AI summary of its reviews. Not available: stores, a brand directory, price history, gift cards, new-arrival dates.

Every Fashion Nova operation carries a 240-second request timeout (review calls take 20 to 60 seconds). Failed calls are not charged; a not-found is charged.

## What changed in 0.68.0

**New resource: thredUP, 12 operations.** thredUP prices on thredUP's US store (thredup.com, USD; thredUP ships to the US and Canada from it, so there is no country input): each item's price, the estimated original retail and % off, condition and the flaws thredUP noted, measurements, materials and who priced it; search, sold listings, category, brand and deal grids (Clearance, Under $10, New Arrivals, Price Drops), Rescue boxes, categories and filter values, the brand directory, search suggestions, trending searches and similar items. Every operation costs 1 credit. Nothing else changed.

- estimated_retail is the estimated original retail: thredUP's own estimate on items thredUP prices, entered by the seller on Direct Listing items. percent_off is computed from the price and the estimated retail, null when the estimated retail is missing or not above the price. seller_type is thredup, direct_listing (peer sellers) or dropship (partner listings).
- List operations answer 119 items per page, pages 1 to 21 (about 2,500 items per query and filter combination); total caps at 10,000 (total_capped true means 10,000+). Free text is matched loosely (semantic): use the Brand option for one brand. Size IDs come from Get Categories, not labels. The price filter is approximate (thredUP matches a base price). Every answer reports the sort applied.
- **Get Sold Listings** takes filters only (Brand and / or Category, no keyword), with the price the item last listed at; thredUP shows no sold date.
- thredUP has no men's department. Not available: product reviews (thredUP shows none), seller shops, sold dates, men's clothing, price history. No seller or consignor names or IDs are returned.

Every thredUP operation carries a 240-second request timeout (list calls take 15 to 45 seconds). Failed calls are not charged; a not-found is charged.

## What changed in 0.67.0

**New resource: Poshmark, 15 operations.** Poshmark sold prices on poshmark.com (US, USD) and poshmark.ca (Canada, CAD): sold listings by keyword with the price shown on the sold listing and the date Poshmark marked it sold, filtered by brand, department, category, size, condition, colour and price; active listings with the original price the seller entered and price drops; closets with items sold, closet listings and Love Notes; plus categories, top brands, search suggestions, Posh Parties and similar listings. Every operation costs 1 credit. Nothing else changed.

- **Country**: United States (default, USD) or Canada (CAD); both storefronts are English. Search Listings, Get Sold Listings, Get Category Listings, Get Brand Listings, Get Top Brands, Get Search Suggestions, Get Parties, Get Party Listings and Get Similar Listings return that market's own listings in its currency. Listing IDs and closets are global: a listing opens from either market in its own currency (no conversion), and closet listings are read in the seller's home market.
- **Get Sold Listings** reaches up to 480 sold listings per query and filter combination (10 pages of 48, Poshmark's own limit): narrow with filters or split by price range to reach more. On a sold listing, price is the price shown on the sold listing (Poshmark says a sold listing reflects the final order price; offers are private and not returned) and sold_at is the date Poshmark marked it sold.
- original_price is the original price the seller entered; first_price is the price it was first listed at, which can be below price when the seller raised the price. Search Listings reaches about 5,000 listings per query (105 pages of 48); total is Poshmark's approximate count.
- **Get Love Notes** returns the latest 100 Love Notes with the closet's total count, with no authors. Seller usernames only: no real names, cities, likers or comment authors.
- Not available: sold results beyond 480 per query and filter combination, Love Notes beyond the latest 100, Posh Shows, trending searches, the full brand directory (top 50; brand inputs take any name), offers, bundles, price history.

Every Poshmark operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.66.1

Depop descriptions follow the API: list items carry buyer_market_price and no seller country (Get Product has seller.country), Get Shop Sold Listings status is sold or marked_as_sold, and price wording (total is Scavio's sum of the parts, headline_price Depop's own headline). Nothing else changed.

## What changed in 0.66.0

**New resource: Depop, 14 operations.** Depop resale prices across its 9 storefronts: what listings ask in each buyer market (the price with buyer fee, tax and shipping as Depop shows them), what a shop's items sold for, shop profiles with ratings, reviews and items sold, brand, category and curated explore pages, search suggestions, shop search and US similar listings. Search Listings, Get Category Listings, Get Brand Listings and Get Explore Page cost 1 credit (5 on New Zealand); Get Product costs 1 on the US, 2 on the other markets and 6 on New Zealand; every other operation costs 1. Nothing else changed.

- **Country** is the buyer's country: United States (default, USD), United Kingdom (GBP), Australia (AUD), Ireland (EUR), Canada (CAD), New Zealand (NZD), Germany (EUR), France (EUR), Italy (EUR). Search Listings, Get Product, Get Category Listings, Get Brand Listings, Get Explore Page and Get Search Suggestions serve all nine; Get Similar Listings is US only; the shop operations, Get Categories and Get Brands are global.
- Search Listings, Get Category Listings, Get Brand Listings and Get Explore Page return the **first 24 results per query**: Depop serves no next page, so narrow with filters, sort or a price range. Sorts are Relevance and price (newest and most popular are not available).
- Prices are numbers as Depop shows them to a buyer in the market (price, original_price, buyer_fee, tax, shipping, total as Scavio's sum of those parts, headline_price as Depop itself headlines it). price.currency is the listing's currency, usually the market's (some sellers list in another one; list items mark those with buyer_market_price false, and Depop shows them unconverted). List items carry no seller country; Get Product has seller.country. Listing IDs are global: the same listing from another market shows that buyer's fee, tax and shipping. On the US, Depop returns a buyer fee on some calls and not on others.
- **Get Shop Sold Listings** is Depop's only sold data: sold prices come per shop (there is no keyword sold search), status is sold (on Depop) or marked_as_sold (the seller marked it sold, which may be outside Depop), and Depop shows no sale date (updated_at is the listing's last update). **Get Shop Reviews** carries no reviewer names.
- Depop's interface is English in every storefront; titles and descriptions are what sellers wrote. Not available: results past the first 24, keyword sold search, trending searches, views, join date, Top Seller badge, offers / bundles, price history.

Every Depop operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.65.0

**New resource: Uniqlo, 12 operations.** Uniqlo in 41 countries: Uniqlo prices by country (one product ID priced in up to 10 countries per call, each in its own currency, never converted), online stock by colour and size, store stock near a point, reviews with fit feedback, sale and limited-time offers, new arrivals, search, product detail, categories, stores and search suggestions. Every operation costs 1 credit; Get Store Stock costs 2 by product ID + colour + size (1 by variant ID) and Get Prices by Country 1 per country that answered. Nothing else changed.

- **Country** picks the market. The United States, Japan and South Korea serve every operation; Taiwan, Hong Kong and China (Uniqlo's Greater China sites, in Chinese, with their own product codes) serve Search Products and Get Product; Australia, Belgium, Canada, Germany, Denmark, Spain, France, the United Kingdom, Indonesia, India, Italy, Malaysia, the Netherlands, the Philippines, Sweden, Singapore, Thailand, Vietnam and Uniqlo's EU store (euros, English; Austria, Bulgaria, Czechia, Estonia, Finland, Greece, Croatia, Hungary, Ireland, Lithuania, Luxembourg, Latvia, Poland, Portugal, Romania, Slovenia, Slovakia) serve Get Product and Get Prices by Country. Countries with no Uniqlo online store and a country an operation does not serve answer 400 before anything is charged.
- Product IDs (E479000-000) are global on uniqlo.com, so **Get Prices by Country** compares one ID across countries in one call. In the United States, Japan, South Korea and Canada (and on some items Singapore, Malaysia and India) Uniqlo marks a drop with flags only (on_sale, limited_offer, price_flags), so promo_price equals price; in Europe, Australia and most of Southeast Asia promo_price is below price. Only a limited-time offer has a window: quote Uniqlo's own label in price_flags.name (e.g. "until 11/18"); a sale flag carries a start but no end, and Select Colors/Sizes Only carries no dates. Get Product and Get Prices by Country default to price group 00, Uniqlo's regular price list; search can list the same product_id again in price group 01, mostly the Select Colors/Sizes Only sale price, which Get Product reads with Price Group 01.
- **Get Stock** is online stock per variant (Uniqlo shows at most 11); **Get Store Stock** is the status per store near a point, with no unit counts; set Price Group to the group the variant came from (default 00), because a variant of price group 01 asked as 00 reads out of stock in every store. **Get Reviews** carries fit (1 tight to 5 loose), purchased size and height, weight and age ranges, with no reviewer names or locations; review totals are pooled per region.
- Not available: price history, store-level prices. GU is a separate brand and not a separate platform here; Uniqlo's own listings can include GU collaboration items (Korea's limited offers did).

Every Uniqlo operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.64.0

**New resource: bol.com, 9 operations.** bol.com, the Netherlands and Belgium (EUR): bol.com competitor prices from the buy box and the lowest-priced competing offers on a product, product lookup by ID, link or EAN, seller profiles with ratings and public trader data, seller, category, brand and promotion listings, and today's deals. Every operation costs 2 credits; Get Product by EAN costs 4 (a search plus the product page). Nothing else changed.

- **Country** picks the storefront on every operation: Netherlands (default) or Belgium; with Belgium, **Language** picks Dutch (default) or French. Product, EAN, category, seller and offer IDs are the same on every storefront; prices, offers and stock can differ between the Netherlands and Belgium. On Belgium in French, bol's own texts are French, some partner titles and the review topics stay Dutch, and review texts are bol's translation.
- **Get Product** returns the buy box (price, reference price with its type: rrp or most_shown_price, bol's most-shown non-promotional price over the last 90 days; seller rating out of 10, shipping cost, delivery promise), offer_count, cheapest new, fastest new, cheapest second-hand and refurbished grades, the rating distribution, bol's AI review topics and the first 10 reviews (pooled across the product family, no reviewer names). **Get Offers** lists the 10 lowest-priced offers, lowest price first, with counts by condition for all the product's offers and has_more when bol has more (no paging); the buy box is not marked there (buy_box.offer_id on Get Product names it). **Get Seller** returns the rating out of 10 with up to four sub-ratings and bol's positive percentage.
- **Search Products** stops at page 10; sorts other than Relevance can narrow the result set and price sorts follow bol's own ordering. The listing operations (seller, category, brand and campaign products) default to Popularity and page 1 to 500; a campaign item's offer is its buy box, which does not always carry the campaign's label. **Get Deals** links the day deal on the selected storefront. Brand Facet ID (a search and category filter) and Brand ID (Get Brand Products) are different ID spaces.
- Not available: search suggestions, review paging, seller review texts, price history or 30-day lowest price, pickup points, bol Select member prices.

Every bol.com operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.63.0

**New resource: Mercari, 11 operations.** Mercari US (mercari.com, USD, English) and Mercari Japan (jp.mercari.com, JPY, Japanese): Mercari sold prices and on-sale listings for the same query, item detail with price drops and sold time, category and brand listings, the category tree and brand list, US deals and trending, and Mercari Japan seller profiles, seller reviews and Mercari Shops shops. Every operation costs 1 credit. Nothing else changed.

- **Country** picks the market: United States (default) or Japan. **Search Listings**, **Get Item**, **Get Category Listings**, **Get Categories**, **Get Brands** and **Get Brand Listings** serve both; **Get Deals** and **Get Trending** are US only; **Get Seller**, **Get Seller Reviews** and **Get Shop** are Japan only. Mercari UK has closed. Item, category, brand and seller IDs are per market: an ID from the US is not valid on Japan.
- **Status** Sold returns sold listings (sold and in transit) with their prices, so asking and sold prices for the same query come from Search Listings. On US, Mercari orders sold results most recently sold first whatever Relevance asks (price sorts apply) and matches the keyword more loosely than on-sale results, so check titles before comparing prices. Lists carry no likes and no sold time; **Get Item** has both (sold_at, when Mercari shows it), and a sold item keeps its full data. On US, list free_shipping is set only when you filter by Shipping. Prices are numbers, US dollars on us and whole yen on jp; original_price is the seller's earlier price when above price, with discount_percent against it (never set on Japan results).
- Search depth: US 50 per page up to page 20 (later pages can repeat earlier items: dedupe by item_id), Japan 120 per page up to page 91; total stops at 10,000 on US and 15,000 on Japan (that many or more). On Japan, Newest follows Mercari Japan's own order (relisted items move up). Japan data is in Japanese as sellers wrote it (not translated), and Japan calls are slower (typically 10-20 seconds, up to about a minute).
- **Get Seller** returns a Mercari Japan seller's good / normal / bad ratings and first 30 listings; **Get Seller Reviews** the most recent 100 reviews (no reviewer names); **Get Shop** the Mercari Shops shop profile (for its products use Search Listings with Mercari Shops Only, or Get Item). Not available: US seller profiles and reviews, US search suggestions, Japanese trending, price-drop history.

Every Mercari operation carries a 240-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.62.0

**New resource: ASOS, 11 operations.** ASOS in 235 countries: ASOS prices by country and currency (one product's price, previous price, RRP, sale flag and online stock by size in each ASOS store and currency), catalogue search, product detail, online stock for up to 100 products per call, reviews by store with ASOS's AI summary, search suggestions, the navigation tree, category and brand pages, the A-Z brand list, the SALE and NEW IN lists, and the markets table. Every operation costs 1 credit. Nothing else changed.

- **Country** picks the country (default United Kingdom; 235 in all) and **Currency** the currency (default ASOS's own default for the country; any currency ASOS offers the country, 245 country-currency combinations, e.g. United Arab Emirates AED or GBP, Israel ILS, GBP or USD, Japan USD or GBP). 13 ASOS stores serve them: gb, us, fr, de, es, it, au, dk, nl, pl and se have a site of their own in their own language; ASOS's European store (33 countries) and international store (170 countries) serve the rest in English. **Get Search Suggestions** is not served on Poland (ASOS's Polish store answers no suggestions). Russia and Belarus are not served (ASOS is not selling there).
- Product and category IDs are the same on every store, so one product ID compares a price across countries and currencies. Countries served by the same ASOS store in the same currency share one price list, except Ireland, which has its own euro prices on ASOS's European store (measured 2026-11-16 on all 245 country-currency combinations); which products are offered still differs by country. price is the lowest size price when ASOS prices sizes differently (variants carry each size's price). Prices come back as numbers in the requested currency, never converted: price, previous_price (ASOS's "was"), rrp, lowest_price_30d where ASOS shows it, is_marked_down, is_outlet, discount_percent and discount_basis.
- **Get Stock** is online stock per variant (ASOS has no physical stores) and carries variant IDs, not size names: **Get Product** maps them to sizes. Which reviews **Get Reviews** returns depends on the store: gb, us, au and ASOS's European and international stores share one English review pool; es, it, nl, se, dk and pl add reviews written in their own language to that pool; fr and de show only reviews written in French or German (each review carries its language), with fit and quality averages and ASOS's labelled AI summary; no reviewer names.
- **Search Products** serves at most 2,088 results whatever total says (max_reachable); **Get Category Products**, **Get Deals** and **Get New Arrivals** page through everything. The search **Brand Facet IDs** filter takes brand facet IDs from a search response; **Get Brands** returns category IDs to pass to **Get Category Products**. No outlet (ASOS's outlet categories are empty), no promo codes (shown only to signed-in shoppers), no price history (schedule a workflow to track changes).

Every ASOS operation carries a 120-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.61.0

**New resource: Zara, 12 operations.** Zara in 102 storefronts: Zara prices by country (one reference's price, sale price and availability in up to 10 countries per call, each in that country's own currency), stock by size online and in physical stores, catalogue search, product detail, materials and origin, the category tree and category lists, the SPECIAL PRICES and new-arrivals lists, stores and search suggestions. Nothing else changed.

- Every request is billed what it spent (credits_used in the response): 2 credits per call for Search Products, Get Materials, Get Stock, Find Stores, Get Categories and Get Category Products; Get Product 2 (4 by reference or when the slug is another country's or language's, 6 for both); Get Store Stock 2 by store IDs, 4 by a point; Get Deals 4 (2 when the country has no special-prices category); Get New Arrivals 4; Get Prices by Country 2 per country that answered; Get Search Suggestions 2 (4 when the English fallback runs). China, Zara's separate site, costs 1 credit per call.
- **Country** picks the Zara storefront (default United States; 102 in all, each in its own currency) and **Language** the language (default Zara's own default for the country; each storefront serves Zara's own languages for it, usually the local language and English). **Find Stores** and **Get Store Stock** are not served on Angola or Iraq (Zara lists no stores there), **Get New Arrivals** not on Algeria, **Get Search Suggestions** not on Andorra, Albania, Armenia, Azerbaijan, Bosnia and Herzegovina, Algeria, North Macedonia, Macau, Uzbekistan or Kosovo. Belarus and the countries Zara serves only from its worldwide store are not served.
- References are global on Zara's international site, so **Get Prices by Country** compares one reference across countries in one call. A colour's product ID is usually the same across countries but can differ, and China runs its own IDs, so match across countries with the reference. Prices are numbers in the country's own currency, never converted; old_price is set only on a markdown.
- **Get Stock** is online stock per size; **Get Store Stock** is units per size in physical stores (sales floor and stockroom). Zara runs seasonal sales and lists special prices between them: **Get Deals** answers an empty list (not an error) where a country has no special-prices category for the section. Category IDs are shared across the northern-hemisphere catalogue; Australia, South Africa and Brazil run their own. No reviews (Zara shows none), no price history (schedule a workflow to track changes); Inditex's other brands are not covered.

Every Zara operation carries a 120-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.60.0

**New resource: H&M, 9 operations.** H&M in 47 countries: one article's price, sale price, member price and online stock by size in each H&M country, in that country's currency, plus catalog search, category, sale and new-arrivals grids, search suggestions, stores and where an article is made. Get Product costs 2 credits, every other operation 1. Nothing else changed.

- **Country** picks the H&M country (default United States) and **Language** the language (default the country's first): United States, Canada (English or French), Mexico, United Kingdom, Ireland, Germany, Austria, Switzerland (German, French or Italian), France, Belgium (Dutch or French), Netherlands, Italy, Spain, Portugal, Sweden, Finland (Finnish or Swedish), Denmark, Norway, Poland, Czechia, Slovakia, Hungary, Romania, Bulgaria, Greece, Serbia, Turkey, Ukraine, Israel, Hong Kong, Macau and Taiwan (Chinese or English), Japan, South Korea, India, Malaysia, the Philippines, Singapore, Vietnam and Australia, plus Croatia, Cyprus, Estonia, Latvia, Lithuania, Luxembourg and Slovenia on H&M's shared English EUR store. **Get Product** is not served on Macau, Taiwan or the shared EU store countries (use Search Products or Get Stock there); **Find Stores** is not served on Macau (H&M lists no stores there). Countries where H&M runs a separate site or has no online store are not served.
- Article codes are global: the same 10-digit code in every country, so one code compares a price across countries with one call per country. price is what a non-member pays now; member_price is H&M's member price as shown to signed-in members; prior_price is the earlier price H&M shows next to an EU markdown.
- **Get Stock** is online stock per size, not store stock (H&M publishes no per-size store stock; Search Products with a Store Code lists a store's assortment). **Get Product** carries the rating and the latest reviews H&M shows (up to 10, with fit feedback): there is no full review list.
- Category IDs are the same in every country (ladies_dresses, men_jeans, ...). H&M runs sales in seasons, so **Get Deals** may return an empty grid between sales. No price history (schedule a workflow to track changes), no checkout or member-only cart prices; H&M's sibling brands are not covered.

Every H&M operation carries a 120-second request timeout (Get Product can take up to about a minute). Failed calls are not charged; a not-found is charged.

## What changed in 0.59.0

**New resource: Nintendo, 6 operations, 1 credit each.** The Nintendo eShop and My Nintendo Store in 46 countries: one game's regular price, sale price and sale end date in each eShop country, in that country's currency, plus catalog search, product detail, deals, new and upcoming releases and a game's DLC. Nothing else changed.

- **Country** picks the eShop (default United States) and **Language** the language (default the country's first). Search Games, Get Product, Get Deals, Get Releases and Get DLC serve 42 countries: the Americas (United States, Canada in English or French, Mexico, Brazil, Argentina, Chile, Colombia, Peru), Europe in the country's language (United Kingdom, Ireland, Germany, Austria, Switzerland in German, French or Italian, France, Belgium in French or Dutch, Netherlands, Luxembourg, Italy, Spain, Portugal), Australia, New Zealand, South Africa, Poland, Czechia, Sweden, Norway, Denmark, Finland, Slovakia, Hungary, Romania, Bulgaria, Greece, Croatia, Slovenia, Estonia, Latvia, Lithuania, Malta and Cyprus (the English European catalog with that country's own prices) and Japan. **Get Prices** also serves South Korea, Hong Kong, Taiwan and Israel. The Philippines, Russia and countries with no eShop data are not served.
- Item IDs (nsuid) are per eShop region: Americas, Europe (EU / EFTA, UK, Australia, New Zealand, South Africa, Israel), Japan, Korea, and Hong Kong + Taiwan. An ID from one region is not_found in another and there is no cross-region title mapping: look the game up with Search Games or Get Product in that region, then run **Get Prices** for any country of the region (up to 50 IDs). Americas search tiles carry a slug and no nsuid: read Get Product by Store Slug.
- Prices are always the country's eShop price in its currency; sale_start and sale_end are the eShop's own sale window. Nintendo shows no price history or historical low, so schedule a workflow on Get Prices to build one.
- Americas **Get Deals** returns Nintendo's featured sale pages, not every discounted game; Europe and Japan return every game on sale. Americas search sorts by relevance or newest only and takes no filters; the Americas release lists are one page. An unsupported sort or filter answers 400.
- No user reviews (Nintendo's stores have none; age ratings only), no best-seller charts and no autocomplete.

Every Nintendo operation carries a 120-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.58.0

**New resource: Trendyol, 12 operations, 1 credit each.** Trendyol (Turkey's largest online marketplace) and its international storefronts, 35 markets: for one product, the buy-box seller and every other seller's price, seller score, the crossed-out price and Trendyol's lowest-price badge, plus search, category and brand grids, reviews, seller Q&A, seller stores, flash deals, coupons, top-100 rankings, search suggestions and delivery estimates. Nothing else changed.

- **Country** picks the market (default Turkey) and **Language** the language (default the market's first): Turkey (TRY; Turkish, English or Arabic), Germany and Austria (EUR; German), France, Belgium, Croatia, Denmark, Estonia, Finland, Italy, Latvia, Lithuania, Netherlands, Portugal, Slovenia, Spain, Sweden and Luxembourg (EUR; English), Bulgaria, Greece and Slovakia (EUR), Czechia (CZK), Hungary (HUF), Poland (PLN), Romania (RON), Serbia (RSD) and Ukraine (UAH) in the local language or English, Moldova (MDL; Romanian or English), United Arab Emirates (AED; English or Arabic), Saudi Arabia, Qatar, Kuwait, Oman and Bahrain (SAR, QAR, KWD, OMR, BHD; Arabic or English) and Azerbaijan (AZN; Turkish).
- **Get Deals** and **Get Coupons** are Turkey only; **Get Rankings** is not on the 15 English-language EU storefronts, which have no ranking lists; City ID / District ID on **Get Delivery Estimate** are Turkey only (Istanbul 133, Sisli 54; there is no city list).
- **Get Product** returns buy_box and other_sellers (each seller's price, score out of 10, badges and lowest-price badge). Trendyol's developer FAQ says the buy box is chosen by algorithm metrics, not price alone, so compare the two. The international storefronts have their own price lists, not a currency conversion of the Turkish price (measured on 2 products on 2026-11-15), and their items are sold by Trendyol itself or by other sellers (check buy_box and other_sellers).
- **lowest_price_badge** is the site's "lowest price of the last N days" tag (7, 10, 14, 30 or 90 days): a day count, not a numeric 30-day lowest price. There is no price history, so schedule a workflow to track changes.
- Grids are 36 per page, at most 138 pages; total stops at 100,000 (total_capped). Sponsored cards are flagged, kept and repeat across pages; favourites and orders come as the site's rounded text.
- Coupons belong to each seller's listing: the buy box often has none while another seller has some, so set Seller ID from other_sellers. Reviews carry the site's masked author only; no seller e-mail, tax number or address is returned.

Every Trendyol operation carries a 120-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.57.0

**New resource: Maisons du Monde, 9 operations, 1 credit each.** Maisons du Monde (furniture and home decor) product data for France, Belgium (French or Dutch), Luxembourg, the Netherlands, Germany, Spain, Italy, Portugal and Switzerland (French, German or Italian): promo price next to the crossed-out price and discount per storefront, whether an item is sold by Maisons du Monde or a marketplace seller, product detail, pooled customer reviews, category grids, Black Friday and Seconde Chance deals, stores, store stock and marketplace sellers. Nothing else changed.

- **Country** picks the market (default France) and, on Belgium and Switzerland, **Language** picks the site language. Prices come in the market's currency (EUR, or CHF in Switzerland), never converted. Prices can differ by market: measured on 2026-11-14 on about 170 discounted sofas, Luxembourg, the Netherlands, Germany, Spain, Italy and Portugal matched France on every item, Belgium differed on 19, and Switzerland is priced separately in CHF (round mirror 204172: 74.99, now 37.45 EUR on every euro market; 91.90, now 45.95 CHF). Read each market you report.
- **was_price** is the crossed-out price shown next to a discount. Maisons du Monde shows no 30-day lowest price and no price history, so schedule a workflow to track changes.
- Search Products, Get Product, Get Category Products, Get Deals and Get Reviews serve all nine markets; Find Stores, Get Store and Get Store Stock serve every market but the Netherlands and Luxembourg; **Get Seller** and the seller filters (Seller Code, Sold by Maisons du Monde Only) serve the marketplace markets France, Germany, Spain and Italy.
- Grids are 40 per page with the exact total. Search tiles carry sold_by but not the seller name (Get Product has it). The German site does not sort keyword results, so a sorted Search Products on Germany comes back in relevance order with a note.
- **Get Reviews** returns reviews pooled across every market and shown translated into the request language, with cursor paging and no star filter; a product with no reviews is a charged not-found.
- Store stock: **Find Stores** (by postcode) for the store ID, then **Get Store Stock** (Maisons du Monde items only). Home delivery is a from-price per product and market (no postcode-exact cost). No search suggestions.

Every Maisons du Monde operation carries a 120-second request timeout. Failed calls are not charged; a not-found is charged.

## What changed in 0.56.0

**New resource: Ashley Furniture, 6 operations.** Ashley Furniture product data for ashleyfurniture.com, plus Search Products and Get Product on Ashley's licensed storefronts in Canada, Mexico, the Philippines, Saudi Arabia and Turkey: price next to Ashley's Regular Price, badges, stock and delivery, specifications, ratings, the first 10 reviews, customer Q&A, category grids, deal events and stores. Nothing else changed.

- **Country** (Search Products, Get Product) picks the market; prices come in its currency, never converted. Search Products and Get Product cost 2 credits in the United States and Mexico and 1 credit in Canada, the Philippines, Saudi Arabia and Turkey. Get Category Products, Get Deal Event Products, Find Stores and Get Store are United States only at 2 credits.
- **regular_price** is Ashley's own Regular Price, which Ashley's terms define as its highest advertised price in store and online, offered to customers using special long-term financing.
- Ashley prices vary by region and there is no ZIP input: every United States answer returns **priced_for** (zipcode, price_zone), the ZIP and price zone Ashley priced that answer for, so two runs can come back priced for different zones.
- **Get Product** returns the first 10 reviews the page shows plus the rating histogram, customer photos and Q&A (no review paging). On the licensed storefronts it takes the **Handle** from a search (or the product URL), not an item number; their search returns up to 10 matches (Turkey its first results page) with no paging or sort.
- Search facets are informational: filter with **Get Category Products**. **Get Deal Event Products** covers Black Friday, Clearance and Hot Buys. **Find Stores** takes a latitude and longitude only (no ZIP or city lookup) and lists stores alphabetically; use **Get Store** for the address, phone and hours.

Every Ashley Furniture operation carries a 120-second request timeout. Failed calls are not charged; an unknown item number, category or store is a charged not-found.

## What changed in 0.55.0

**New resource: Wayfair, 4 operations, 1 credit each.** Wayfair product data for wayfair.com, wayfair.ca (English or French), wayfair.co.uk and wayfair.ie, plus Wayfair's US sites AllModern, Birch Lane, Joss & Main and Perigold: price, sale price, was price, badge, stock, options, specifications, ratings, reviews, delivery estimates and the current sale events. Nothing else changed.

- **Country** picks the market (United States, Canada, United Kingdom, Ireland); prices come in its currency, never converted. **Language** (Canada only) is English or French. **Site** (United States only) picks AllModern, Birch Lane, Joss & Main or Perigold on Search Products, Get Product and Get Category Products. Wayfair no longer sells in Germany or Austria.
- **was_price** is Wayfair's strikethrough price: Wayfair's terms state it is the manufacturer's suggested price or the highest price Wayfair offered or sold the item at in the past, and its Sale label means a discount against a price in the previous 90 days. Wayfair shows no price history, so run the workflow on a schedule and store price, sale_price, was_price and badge to build one.
- **Get Product** returns the 5 reviews the page shows plus the rating histogram and review summary (no review paging). Option choices carry no price: read each with **Option ID**, one call per option. **ZIP / Postal Code** adds delivery estimates (United States and Canada only).
- **Search Products** returns 30 results per keyword page (category grids 48) and an approximate total. **Brand IDs** takes brand IDs (items[].brand.id), not names. **Get Sale Events** lists the events without expanding them: use On Sale Only, Closeout Only or Open Box Only on a search or category for products.

Every Wayfair operation carries a 120-second request timeout. Failed calls are not charged; an unknown SKU or category is a charged not-found.

## What changed in 0.54.0

**New resource: IKEA, 12 operations, 1 credit each (Compare Prices by Country: 1 credit per market that answered).** IKEA product data across 55 markets: IKEA prices by country for one article number, search, product detail, reviews, categories, deal lists, stores, stock by store, bulk item lookup and As-is (second-hand) offers. Nothing else changed.

- **Country** picks the market. Search Products and Get Product cover 55 markets: the 50 ikea.com markets plus China, Puerto Rico, the Dominican Republic, the Canary and Balearic Islands (with **Island**) and Iceland. Get Category Products, Get Deals, Get Search Suggestions and Get Items serve the 50 ikea.com markets plus China; Get Reviews, Get Categories, Find Stores, Get Store Stock and Compare Prices by Country the 50 ikea.com markets; Get As-Is Offers 13 markets. Ukraine, Greece, Cyprus, Bulgaria, Hong Kong, Taiwan, Indonesia and Turkey are not available.
- **Language** is optional: one of the market's languages (Canada en or fr, Belgium nl, fr or en, Switzerland de, fr, it or en, United States en or es ...). Data comes in that language and prices in the market's own currency, never converted: on 2026-11-13 KALLAX 80275887 was EUR 49.99 in Germany and the Netherlands, EUR 59.99 in France and SEK 599 in Sweden.
- **Compare Prices by Country** prices one article number on 2 to 10 markets. Some markets (US, Canada, Japan, Australia, South Korea, India, Malaysia, Singapore, Philippines ...) sell the same product under a different article number, so found is false there.
- **Get Reviews** returns the 20 most recent reviews the product page shows (no paging, sort or star filter). Ratings are what each market's site shows: many markets share one pool (KALLAX: 8,241 in Germany, Spain, Sweden), others have their own (France 2,760, Italy 1,887) and some show none (Estonia, Latvia, Lithuania, Israel, Iceland). **Get Store Stock** returns a level per store (in stock high / low, out of stock), not a quantity.
- Puerto Rico, the Dominican Republic and the islands return the first 40 search results only; franchise products return basic detail.

Get Product and Get Reviews carry a 180-second request timeout (a product page can take up to about 100 seconds), every other IKEA operation 120 seconds. Failed calls are not charged; an unknown article number, category or store ID is a charged not-found.

## What changed in 0.53.0

**New resource: Publix, 11 operations, 1 credit each.** Publix grocery data by store: the weekly ad with BOGO deals, Extra Savings, digital coupons, the deli and bakery order-ahead menu (Pub Subs) with store prices, product search, category listings, nutrition facts and store locations. Nothing else changed.

- Every price operation takes a **Store ID**: a Publix store number from **Find Stores** (by ZIP, city and state, or store number). Prices and promotions differ by store: a Publix Chicken Tender Sub measured $12.09 in Miami (store 1614) and $11.99 in Atlanta (store 1825).
- Publix does not show regular shelf prices online. price is a number only for items on promotion (weekly ad, BOGO, multi-buy, Extra Savings) and for order-ahead items, and null otherwise; it is never estimated. Multi-buys (2 for $5.00) carry bundle {quantity, price}.
- **Get Weekly Ad** returns about 700 items per store, about 230 of them BOGO, with the ad's start and end dates. Ads run Thursday to Wednesday in Florida and Wednesday to Tuesday in Georgia and North Carolina (weekly_ad_break_day per store); English ad only.
- **Search Products** and **Get Category Products** serve 48 items per page with sort and on-sale, BOGO and brand filters; **Get Order Ahead Menu** 60 per page. Products are keyed by Publix item code: Publix does not publish UPCs, ingredients, allergens or reviews online.
- **Get Coupons** lists the store's digital coupons; nothing is clipped and no account is used. No cart or ordering.

Every Publix operation carries a 120-second request timeout. Failed calls are not charged; an unknown item code or store ID is a charged not-found.

## What changed in 0.52.0

**Kroger: QFC and Fred Meyer banners and 6 new operations.** Nothing else changed.

- Every Kroger operation has a **Banner** option: Kroger (kroger.com), QFC (qfc.com: Washington and Oregon) or Fred Meyer (fredmeyer.com: the Pacific Northwest and Alaska, grocery plus general merchandise, apparel and home). **Auto**, the default, sends none: Kroger, unless a product or category URL or a store ID sets it, so existing workflows behave as before. Other Kroger banners (Ralphs, King Soopers, Fry's, Harris Teeter, Smith's...) are not supported yet.
- New: **Get Store Prices** (price, promotion, stock, available quantity, aisle and fulfillment for up to 25 UPCs at one store you choose, 3 credits), **Find Stores**, **Get Category Products**, **Get Weekly Digital Deals**, **Get Coupons** (listed, never clipped; no account) and **Get Search Suggestions**, 1 credit each.
- Prices are integer cents (price 399 = $3.99) and differ by banner and by store. **Search Products**, **Get Product**, **Get Category Products** and **Get Weekly Digital Deals** return the prices of a store the site chooses for the request (returned in store); for one specific store, take a location_id from **Find Stores** and use it in **Get Store Prices**.
- **Search Products**, **Get Category Products** and **Get Weekly Digital Deals** serve the first page only (up to 24 products), with no sort; a page above 1 is refused before any charge. Ratings are average, count and star distribution; review text is not available. Fuel center locations are returned, fuel prices are not. The printed weekly ad circular is not available.

Every Kroger operation now carries a 120-second request timeout. Failed calls are not charged; an unknown UPC or store ID is a charged not-found.

## What changed in 0.51.0

**New resource: OLX, 9 operations, 1 credit each.** OLX Europe classifieds: used goods, cars, real estate and jobs, with sellers, category filters and similar ads. Nothing else changed.

- OLX Europe only. **Country** picks the site: Poland (olx.pl, PLN, default), Romania (olx.ro, RON), Portugal (olx.pt, EUR), Bulgaria (olx.bg, EUR), Ukraine (olx.ua, UAH), Kazakhstan (olx.kz, KZT) or Uzbekistan (olx.uz, UZS). **Get Category Filters** and **Get Similar Ads** are not available on Kazakhstan or Uzbekistan. OLX Brasil, olx.in and other OLX-branded sites are not covered.
- Titles, parameters and labels come back in the site's language: Polish on Poland, Russian by default on Kazakhstan and Uzbekistan, where **Language** switches **Search Ads**, **Get Seller Ads** and **Get Ad** to Kazakh or Uzbek.
- **Search Ads** and **Get Seller Ads** share one grid: up to 50 ads per page (default 40; promoted ads are interleaved on top, each flagged is_promoted with promoted_position). OLX lets anyone page through the first 1,000 results only (total_capped); Kazakhstan and Uzbekistan hide large totals (total null). **Newest** orders by last refresh, not first posting. Filter by price, condition, private or business seller, OLX delivery (not on Kazakhstan or Uzbekistan), photos, region / city / district with a radius, and the category's own filter_* keys from **Get Category Filters** (Category Filters (JSON)).
- When the site converts a price (olx.uz y.e. to UZS, EUR to RON on Romania, USD / EUR to UAH on Ukraine), price.value is the converted figure and original_value / original_currency keep what the seller entered. Jobs carry salary.
- Private sellers' names, phone numbers, emails, exact map positions, last-seen times and car VINs are never returned, and phone numbers and emails in ad text are replaced; business_name is set for business sellers only. OLX shows no seller ratings or reviews.
- An ended ad answers the same 404 as a missing one (not found or no longer active). No view counts, phone numbers, messaging, delivery prices, checkout, average prices, notifications or price history: to watch for new listings or track prices, poll Newest and store your own.

Every operation carries a 120-second request timeout. Failed calls are not charged; a not-found is a charged error.

## What changed in 0.50.0

**New resource: Company (Enrich), 1 operation.** Find a company's contact details and its owner from its website or a Google Maps place ID. Nothing else changed.

- **Enrich** takes **Website** (a bare domain works; social profile URLs are rejected) or **Place ID** (from the Google resource's **Maps Search**, `local_results[].place_id`). Each field is optional on its own, but at least one is required: an empty call is a free 400. If both are set, Website is the site that gets read.
- Returns `data.company` (name, website, domain, emails, phones in E.164 when they validate, socials, contact_page, address, place_id), `data.owner` (name, title, source_url, email and email_status, or null when no page names one). `owner.email_status` is `published` when an address on the site matches the owner's name, else `not_found` with email null.
- 10 credits from a website, 20 from a place ID. A place ID whose listing has no readable website returns the listing data for 1 credit. A website that cannot be reached (502) is not charged.
- Calls usually take 10-45 seconds, up to about 2 minutes on a slow site, so the operation carries a 180-second request timeout.

## What changed in 0.49.0

**New resource: Allegro, 7 operations, 2 credits each.** Offers, every seller's price for one product, sellers, sold counts and auctions. Nothing else changed.

- **Country** picks the Allegro site on every operation: Poland (allegro.pl, PLN, default), Czechia (allegro.cz, CZK), Slovakia (allegro.sk, EUR) or Hungary (allegro.hu, HUF). Titles, parameters and labels come back in the site's language: Polish on Poland.
- An offer is one seller's listing (**Get Offer**, by offer number or link); a catalogue product groups many sellers' offers (**Get Product**, by product ID or link). **Get Product Offers** lists every seller's offer for one product with price, price with delivery, condition, seller, Allegro Smart! and the buy box flag: the price-monitoring operation.
- **Search Offers**, **Get Category Offers** and **Get Seller Offers** share one grid: 60 organic offers per page (sponsored slots on top), exact total and every facet; 8 sorts (price, price with delivery, popularity, ending soonest, newest); price, condition and Allegro Smart! filters, plus Buying Format (buy now / auction) and Deals Only (Allegro's deals zone, Black Weeks included while it runs) on Poland only. Each item carries price, price_with_delivery, sold_count, discount_percent, lowest_price_30d, the seller's super seller flag, positive feedback percent and business flag, and placement (regular, promoted, sponsored or featured).
- lowest_price_30d is the EU disclosure Allegro shows next to a discount (the lowest price in the 30 days before it): null without a discount, and not a price history. sold_count is null on auctions and on Czechia, Slovakia and Hungary offer pages.
- **Get Offer** adds the auction state (current price, minimum next bid, ends at, has bids; no bid history), every parameter with GTIN, delivery methods, returns, warranty and the company name of business sellers. **Get Product** returns the lowest price, offer count, featured offer, star distribution, review aspects and the first 20 reviews as shown.
- **Get Seller Offers** returns the seller's ID, login, business flag and categories (the slug feeds Seller Category); super seller status, positive percent and member since come from **Get Seller Feedback** (20 ratings per page, no buyer identity).
- No search suggestions, bidding, buying or checkout, Allegro Lokalnie as its own source, Smart! account data, seller revenue, seller addresses or tax IDs, price history or reviews past the first 20: to track prices, poll and store your own.

Every operation carries a 120-second request timeout (Slovakia and Hungary calls can take up to about a minute). Failed calls are not charged; a not-found is a charged error.

## What changed in 0.48.0

**New resource: Carrefour, 9 operations, 1 credit each.** Grocery prices by store, promotions, Nutri-Score and stores. Nothing else changed.

- **Country** picks the national site for Search Products and Get Product: France (carrefour.fr, EUR, default), Argentina (ARS), Romania (RON) or Belgium (EUR; Language French or Dutch; 2 credits). Every other operation is France only. Data comes back in the market's language: French titles, labels and ingredients on France.
- **Store Ref** (Additional Options, France) scopes Search Products, Get Product, Get Category Products and Get Promotions to one store's shelf price and assortment; without it a price is carrefour.fr's national online price (Nutella 400 g: 3.99 national, 3.69 at two stores, 4.61 at another). Take the ref from Find Stores (store_ref or pickup_refs[].ref) or Get Store Availability (stores[].store.ref).
- **Search Products**, **Get Category Products** and **Get Promotions** share one grid (30 items per page on France) with brand, promotion, Nutri-Score, organic, Carrefour brands and price filters and price, unit price or top-rated sorts. Each item carries price, unit_price (per kg / L), nutriscore, ecoscore and promotion with loyalty_only (loyalty-card price) and start / end dates; on multi-buy deals ("Le 2ème à -50%") the prices cover quantity items and discounted_price is null when the site does not price the deal.
- **Get Product** adds ingredients, allergens, nutrition per 100 g and per portion, the marketplace seller and the rating distribution. **Get Reviews** returns 1-50 verified-purchase reviews with 4 sorts, a star filter and offset paging.
- **Get Promotions** lists catalogue, immediate, loyalty-card or the site's festive selection, optionally for one aisle.
- **Find Stores** (postal code or latitude / longitude, optional service filter), **Get Store Availability** (yes / no per nearby store, no price) and **Get Store** (services, hours, next pickup slots as shown, fuel prices per litre at stores with a fuel station).
- No Q&A, printed leaflet, delivery-slot booking, cart, loyalty account data or price history: to track prices, poll and store your own. Spain, Italy, Poland, Brazil and the Middle East sites are not covered.

Every operation carries a 120-second request timeout. Failed calls are not charged; a not-found is a charged error.

## What changed in 0.47.1

Fanatics wording fixes only, no new operations: price sorts order by the current price (before any promo code), not the with-code price; department and filter IDs are per store (Jerseys is 8011 on fanatics.com, 14012 on NFL Shop); the players facet appears only on some pages (e.g. Lakers), otherwise take player IDs from a product's player field; price_label coupon means coupon-eligible, and a null with_code_price means the code does not apply; Get Product's on_sale is true for clearance markdowns.

## What changed in 0.47.0

**New resource: Fanatics, 5 operations, 1 credit each.** Merchandise and product data (jerseys, hats, fan gear, collectibles), not sportsbook odds. Nothing else changed.

- **Country** picks the storefront for Search Products, Get Product, Browse Listing and Get Deals: United States (fanatics.com, USD, default), United Kingdom (GBP), Germany, France, Spain, Italy (EUR), Japan (JPY) or Canada (CAD; Language English or French). Titles come in the storefront's language, prices in its currency. **League Store** (US) reads NFL Shop, MLB Shop, NHL Shop or MLS Store; the same product IDs work on every store, but department and filter IDs are per store, so take them from the facets of the store you query.
- **Search Products**, **Browse Listing** and **Get Deals** share one grid: 24, 48 or 72 items per page (default 72) with total (the US site counts at most 9000: total_capped), sorted by top sellers, price (the current price, before any code) or newest. Facet values feed Other Filters (JSON) as {filter: value}; facet IDs feed Browse Listing (team, player, department, brand, collection). Price Band and On Sale Only are on Browse Listing (no price bands in Japan). data_as_of says when Fanatics built each listing; misspellings come back as corrected_query.
- Each item carries price, regular_price, sale_price, clearance_price, with_code_price (the price with the site-wide promo code shown on the page) and price_label (coupon means coupon-eligible; a null with_code_price means the code does not lower that item).
- **Get Product** lists every size with stock_level (low / out: a level, never a unit count), ship-by and delivery estimates, the current promo code, personalization fields with the team roster (prices already include personalization), and jersey assurance / authentic flags.
- **Get Deals** reads Sale, Clearance or Under 25 (not in Japan), optionally for one league, team, department or brand.
- **Get Reviews** (US only) returns real text with 4 sorts and a star filter (1-50, default 10), fit / quality / value and the site's own AI-written summary. Fanatics pools reviews across a style, so check each review's product_id.
- No search suggestions, store locator or store stock, Q&A, FanCash, member pricing, unit counts, price history or checkout: to track jersey sale prices, poll and store your own.

Get Reviews usually takes 20-90 seconds, up to about 4 minutes, so it carries a 300-second request timeout; every other operation carries 120 seconds. Failed calls are not charged; unknown products are a charged error.

## What changed in 0.46.0

**New resource: Foot Locker, 10 operations, 1 credit each.** Nothing else changed.

- **Country** picks the storefront for Search Products, Get Product, Get Category Products, Get Brand Products and Get Deals: United States (footlocker.com, USD, default), Canada (CAD; Language English or French), United Kingdom (GBP), Germany, France, Italy, Spain, Netherlands, Belgium (Language Dutch or French), Austria, Ireland (EUR), Australia (AUD) or New Zealand (NZD). Titles come in the storefront's language, prices in its currency.
- **Search Products**, **Get Category Products**, **Get Brand Products** and **Get Deals** share one grid: 48 items per page with total and total_pages, sorted by relevance, price, new arrivals, top rated, name or brand. Filter by Brands (comma-separated, any case), Genders, Colors, Price Ranges, On Sale Only or any facet through Other Filters (JSON), e.g. {"mensShoesSize": "10.0"}. Listings can be a few hours old: data_as_of says when each one was built. A bare brand keyword (nike, hoka) returns that brand's listing, reported as redirected_to.
- **Get Deals** reads Sale (every storefront), Foot Locker Exclusives (US and Canada) or the items a promo code applies to.
- **Get Product** lists every colorway with its price and every size with available, ship, pickup and stores_available (a store count, not units): availability is yes / no, Foot Locker publishes no unit counts. European storefronts add lowest_price_30d.
- **Get Release Calendar** (US, Canada, UK) is the release calendar as monitoring data: launch date and time, retail price (not in the UK), colorway, style code, heat level, size run and reservation windows where the storefront runs them. Nothing here enters, reserves or buys a release.
- **Find Stores**, **Get Store Availability** (which nearby Foot Locker stores show a product or one size as available, yes / no), **Get Reviews** and **Get Questions** are US only. Foot Locker banner stores only (no Kids Foot Locker or Champs).
- No search suggestions, member (FLX) prices, price history or checkout: to track prices, poll and store your own.

Get Reviews and Get Questions usually take 25-90 seconds, up to about 3-4 minutes, so they carry a 240-second request timeout; every other operation carries 120 seconds. Failed calls are not charged; unknown SKUs, categories and brands are a charged error.

## What changed in 0.45.0

**New resource: Dick's Sporting Goods, 9 operations, 1 credit each except Get Product and Get Reviews (2 credits).** dickssportinggoods.com, US only, prices in USD. Nothing else changed.

- **Search Products**, **Get Category Products**, **Get Brand Products** and **Get Deals** share one grid: 48 items per page by default, up to 144 (Page Size), with total and total_pages, sorted by relevance, top sellers, savings, price, featured, new arrivals or brand A-Z. Filter by Brands (comma-separated), an approximate Min / Max Price, or any facet through Other Filters (JSON), e.g. {"5495": "Men's"}. Search returns did_you_mean for a misspelled query and follows keywords Dick's sends to a landing page (clearance, golf balls), reported as redirected_to. Merchandised items are flagged is_pinned and can make page 1 a few items longer than Page Size. scheduled_prices are the retailer's own planned price windows and can change: not a forecast or price history.
- **Get Category Products** takes a /f/ or /c/ path, a URL or a category ID. **Get Deals** reads Clearance (default), Sale or This Week's Deals.
- **Get Product** lists every SKU with its own price, list price, percent off, is_clearance, online units, UPC and buyable flag: prices differ per size and color. **Get Products Summary** is the cheap style-level check for up to 5 product IDs.
- **Get Reviews** returns the 15 newest reviews with full text plus rating stats and distribution: no paging, sort or star filter, and questions and answers are counts only.
- **Get Store Availability** takes SKUs (from Get Product) and a ZIP code or coordinates; it returns unit counts at up to 100 DICK'S, Golf Galaxy or Public Lands stores with address, phone, hours and distance. There is no standalone store locator, and an unknown SKU reads 0 everywhere.
- No price history: to track clearance prices, poll and store your own.

Get Product and Get Reviews usually take 20-75 seconds, up to about 2.5 minutes, so they carry a 240-second request timeout; every other operation carries 120 seconds. Failed calls are not charged.

## What changed in 0.44.0

**JCPenney: Get Reviews and Get Questions, 1 credit each (11 operations).** Both take a Product ID or a Product URL. Nothing else changed.

- **Get Reviews** returns real review text, up to 98 per call (default 38), sorted most recent (default), most helpful, highest or lowest rating, or relevance, optionally one star rating. total_reviews counts every language, displayed_reviews the English reviews JCPenney lists, matching_reviews those under the sort and filter. Each review carries verified_purchaser, incentivized, syndicated with syndication_source, photos, videos, secondary ratings (Quality, Value...) and the brand's response.
- **Get Questions** returns up to 50 questions (default 10; no sort option) with every answer's author_type (brand, retailer for JCPenney staff, ai, customer) and ai_label (AI-Generated / AI-Assisted).
- Reviewer age, gender and IP addresses are never returned.

Both are slower than the other operations: usually 15-90 seconds, up to about 3 minutes, so they carry a 240-second request timeout. Failed calls are not charged.

## What changed in 0.43.0

**New resource: JCPenney, 9 operations, 1 credit each.** jcpenney.com, US only (Puerto Rico stores included), prices in USD. Nothing else changed.

- **Search Products**, **Get Category Products**, **Get Brand Products** and **Get Deals** share one grid: 48 products per page, at most 25 pages (1,200 items deep), with total and total_pages. Filter by Brands, Colors, Sizes, Price Ranges and Deal Labels (comma-separated; several match any of them), or by any facet through Other Filters (JSON), e.g. {"gender": "women"}. Search returns corrected_query when the site autocorrects a keyword and redirected_to when it sends a keyword (doorbusters) to a deal or category listing; Exact Keyword skips the automatic category narrowing.
- **Get Category Products** takes a jcpenney.com /g/ path or URL that carries its id=cat... A department page lists no products without a deal or another filter.
- **Get Deals** reads Clearance (default), Sale, Black Friday deals, Big Buy, Limited Time Special, Best Value, Gotta Have It, Closeout or Buy 1 Get 1, or any Deal Label verbatim, optionally in one department.
- Prices are product-level ranges (regular, sale and clearance min / max, percent_off, price_type) plus the after-coupon price and its code: JCPenney does not expose a price per size or color.
- **Get Product** takes a Product ID, a URL or up to 20 Product IDs. Variants carry SKU, UPC, color, size and an online stock level (high / low / out), not a count. Review text and Q&A arrived in 0.44.0 (Get Reviews, Get Questions).
- **Get Store Availability** takes a SKU (from Get Product) and a ZIP code or coordinates; it returns real unit counts at the 5 nearest stores.
- **Get Coupon Codes** lists today's public JCPenney coupon codes. No price history: to track clearance prices, poll and store your own.

Every operation carries a 120-second request timeout.

## What changed in 0.42.0

**New resource: Kohl's, 9 operations, 2 credits each except Find Stores (1 credit).** kohls.com, US only, prices in USD. Nothing else changed.

- **Search Products**, **Get Category Products**, **Get Brand Products** and **Get Deals** share one grid: 120 products per page with total and total_pages. Up to about 8 sponsored items stay in the list, flagged is_sponsored and counted in sponsored_count. Filter by Brand, Color, Size, On Sale Only, Clearance Only, or any facet value ID through Facet Filters (one per line). Price is a facet bucket ("Price:$25 to $50"), not a free min / max. Sorts include Percent Off and Highest Rated. Search returns corrected_query when the site autocorrects a keyword.
- **Get Category Products** takes a kohls.com catalog path or URL that carries its CN= filter (a product's breadcrumbs[].url works).
- **Get Deals** reads Clearance (default), Sale, items that earn Kohl's Cash now, or Sephora at Kohl's.
- Prices carry price_label (sale, clearance, clearance+regular), percent_off, with_code_price (the price after a public offer code, with the code) and price_suppressed + price_note for cart-only prices.
- **Get Product** takes a Product ID or URL, with an optional Store ID for that store's availability and price per variant. It returns Kohl's Cash earn and redeem windows and public offer codes when the product has them, and dept. Rating and review count only: review text is not available.
- **Get Store Availability** takes a SKU (from Get Product), a ZIP code and optionally the department code; it returns real pickup_units and a stock_level at every store within about 50 miles.
- **Get Coupon Codes** lists today's public Kohl's coupon codes. No price history: to track clearance prices, poll and store your own.

Every operation carries a 120-second request timeout.

## What changed in 0.41.0

**New resource: Saks Fifth Avenue, 9 operations, 2 credits each.** saksfifthavenue.com, US only, prices in USD. Nothing else changed.

- **Search Products**, **Get Category Products**, **Get Brand Products** and **Get Deals** share one grid: 24 positions per page with total, total_pages, start and next_start. An editorial tile can take a grid position, so a page may carry 22-23 items: put the previous next_start in Start to miss nothing (Page also works). Filter by Designers, Colors, Sizes (the facet label, "Medium" not "M"), a price range, On Sale Only, New Arrivals Only, or any facet value through Other Filters (JSON). A keyword the site maps to a designer or category page returns redirected_to.
- **Get Deals** reads Sale, Women's Clothing Sale, Men's Sale, Women's New Arrivals or Men's New Arrivals. Saks has no clearance or final-sale list (items carry is_clearance / is_final_sale flags).
- **Get Product** takes a Product ID (master or variant) or URL, with an optional Color and Size to resolve one variant; every SKU carries its online warehouse unit count. Rating and review count only: review text is not available.
- **Get Store Availability** takes a variant SKU (from Get Product) and a ZIP code or coordinates; units_at_store is present only when the site shows a count, otherwise null. **Find Stores** flags the stores that offer pickup.
- **Get Designers** returns the A-Z designer index (about 1,200 names) with the slugs Get Brand Products takes.

Every operation carries a 120-second request timeout.

## What changed in 0.40.0

**New resource: Macy's, 9 operations, 1 credit each.** macys.com, US only, prices in USD. Nothing else changed.

- **Search Products**, **Get Category Products**, **Get Brand Products** and **Get Deals** share one grid: 60 organic items per page with total and total_pages (totals can differ between sorts, as on the site), filtered by Brands, Colors, Special Offers, a price range, a Pickup Store ID, or any facet value through Other Filters (JSON). Ad-only sponsored tiles are dropped (sponsored_dropped counts them) unless Include Sponsored is on; organic items that also hold a paid slot stay, flagged is_sponsored. A keyword Macy's maps to a category returns redirected_to_category.
- **Get Deals** reads Sales & Offers, Clearance, Today Only, Last Act, Limited-Time Specials or Black Friday Deals.
- **Get Product** takes a Product ID or URL, or up to 10 Product IDs in one call (Macy's summary view: no rating histogram, and a collection without its members' variants). review_count includes ratings without text; **Get Reviews** returns written reviews only.
- **Find Stores** and **Get Store Availability** take a ZIP code, a city and state, or coordinates; Get Store Availability can also check one Store ID per variant (pickup_available, in_store_available). Macy's publishes no unit quantities, so there are no stock counts.

Every operation carries a 120-second request timeout.

## What changed in 0.39.1

**Vinted: corrected market wording.** The Country help text no longer says the United Kingdom, United States and Australia are separate catalogs: every Vinted site can show listings from sellers in other countries, with the price converted to the site's currency, and Get Product returns the seller's own price and currency. Get Filter Options with a Category ID now returns only that category's options (a server-side fix). No parameters changed.

## What changed in 0.39.0

**New resource: Vinted, 9 operations, 1 credit each.** Every operation has a **Country** option covering the 27 Vinted country sites (France by default; United Kingdom, United States, Germany, Poland, Spain, Italy, the Netherlands, Australia and more). Category, condition and filter names come back in the site's language. Nothing else changed.

- **Search Listings** returns 96 items per page, pages 1 to 10 (total_is_capped is true past 960 matches), with price, currency, service_fee (the Vinted fee the buyer pays on top of the price, formerly the Buyer Protection fee), total_price, brand, size, condition, favourites, photos and the seller ID. Every site, United Kingdom (GBP), United States (USD) and Australia (AUD) included, can show listings from sellers in other countries, with the price converted to the site's currency; the EU sites share one cross-border pool. **Get Product** returns the seller's own price and currency. Price sorts surface loosely matching cheap listings, so pair them with a category or price range.
- **Find Brands**, **Get Filter Options** and **Get Categories** return the IDs the Brand IDs, Condition, Size IDs, Color IDs, Material IDs and Category ID options of Search Listings take.
- **Get Product** takes an Item ID or a Vinted item URL (the URL's own site wins) and is priced in the seller's currency.
- **Get Seller**, **Get Seller Listings** and **Get Seller Feedback** take the member ID from a listing's seller. Seller data is limited to public, buyer-relevant fields; feedback carries no reviewer identity.
- Live listings only: no sold-item search, shipping prices, pickup points or similar items.

Every operation carries a 120-second request timeout.

## What changed in 0.38.0

**New resource: TCGplayer, 13 operations, 1 credit each.** tcgplayer.com, US marketplace, prices in USD, every game TCGplayer lists (Pokemon, Magic: The Gathering, Yu-Gi-Oh!, One Piece, Lorcana and 60+ more). Nothing else changed.

- **Get Product** returns the market price per SKU (condition x printing x language, e.g. Near Mint / Normal / English) with the recent sale range (lowest_sale_price, highest_sale_price, sale_count). Those are SALE statistics, not live listings; **Get Listings** returns the live seller offers, up to 50 per page, filtered by condition, printing, language, verified or Direct sellers.
- **Get Price History** returns up to a year of sold volume per SKU (month, quarter, semi-annual, annual); low and high sale prices are null in a bucket with no sales. **Get Recent Sales** returns only the 5 most recent sales.
- **Get Games** -> **Get Sets** -> **Get Price Guide**: a whole set's price table, cards or sealed, up to 500 rows per page.
- **Get Seller**, **Get Seller Feedback** and **Get Seller Products** take the 8-character seller.key from a listing. Feedback buyers appear only as the site's masked nickname.
- Get Product, Get Listings, Get Price History and Get Recent Sales take a Product ID or a tcgplayer.com product URL. An unknown product ID is an error and is not billed.

Every operation carries a 120-second request timeout.

## What changed in 0.37.0

**New resource: Best Buy, 9 operations.** bestbuy.com, US site only. Credits: Search Products, Get Product, Get Reviews and Get Prices 2; Get Category Products 2 for an abcat ID and 3 for a pcmcat page; Get Deal of the Day 3; Find Stores and Get Search Suggestions 1; Get Availability 2 flat. Nothing else changed.

- **Search Products** and **Get Category Products** return 18 organic products per page with filters for brand, on sale, clearance, open box and a price range (set Min Price and Max Price together). Sponsored tiles only with Include Sponsored.
- **Get Product** returns every open-box offer by condition (fair, good, excellent) with savings against new and against the regular price, plus UPC, model and the full spec table.
- **Get Availability** returns store pickup status at up to 8 stores (nearest a ZIP code, or the store IDs you pass): in_stock, limited, ship_to_store, out_of_stock, not_available_for_pickup or unknown. Quantity is set only for limited (Best Buy's "only N left") and is null for in_stock.
- **Get Prices** takes up to 15 SKUs in one call, 2 credits whatever the count.
- **Get Deal of the Day** takes no parameters: today's deal plus the more-deals row, up to 15 products.

Every operation carries a 120-second request timeout.

## What changed in 0.36.0

**New resource: Nordstrom Rack, 8 operations.** nordstromrack.com, US site only, a separate resource from Nordstrom with the same operations, fields and credits: 5 each, Get Availability and Get Reviews 10. Nothing else changed.

- **Get Category Products** takes Rack's /shop and /clearance paths: departments, deals, new arrivals, Clear the Rack (/clearance, /clearance/women/clothing) and flash events (/shop/flash lists the live events as subcategories, /shop/flash/event-7 opens one). There is no /browse on Rack.
- **Get Brand Products** takes /brands/<slug> (/brands/adidas); Rack brand pages carry no brand ID.
- Every product row carries the clearance price range, and during Clear the Rack a clearance item can carry an extra percent off on top: promotion_price_range is the price after it and promotion_percent_off the extra percent. No response carries event start or end dates.
- **Find Stores** and **Get Availability** cover Rack stores only; pickup quantities are chain-wide.
- **Get Reviews** returns Rack's own review pool, separate from nordstrom.com's.

Every operation carries a 120-second request timeout; Get Reviews (15-60 seconds, up to about 100 at 200 reviews) carries 150 seconds.

## What changed in 0.35.0

**Nordstrom: Get Reviews (8 operations in total).** 10 credits. Nothing else changed.

- **Get Reviews**: by **Product URL** or **Style ID**, a product's full review history, up to 200 per call (default 60). Sort by most helpful (default), most recent, highest rated or lowest rated; filter by star ratings, verified purchases, photos or a search text (search text cannot be combined with a sort). Returns the review summary (average rating, total reviews, histogram, size and width rating, praised and criticized features with a quote, rating-only count), the AI review summary, total results, returned and has_more. Rating-only reviews are included with title and text null. Get Product still returns only the reviews shown on the product page (up to about 13).

Get Reviews takes 20-60 seconds (up to about 100 at 200 reviews), so it carries a 150-second request timeout; the other Nordstrom operations keep 120 seconds.

## What changed in 0.34.0

**Nordstrom: 5 new operations (7 in total).** 5 credits each, Get Availability 10. Nothing else changed.

- **Get Category Products**: any nordstrom.com /browse category by path or URL, including sale sections (sale/women), new arrivals (/browse/new) and top-level departments. Same 24-a-page product grid and 6 sorts as Search Products, plus the category's name, title, path, breadcrumbs and subcategories, and the filter sidebar with product counts per option (top 100 options per group). Filters inside a category URL are ignored.
- **Get Brand Products**: a brand page by /brands path or URL (a product's brand_url works). Same grid, sorts and filters, plus the brand's name, path, breadcrumbs and sub-pages.
- **Find Stores**: Nordstrom stores near a ZIP code or latitude/longitude (up to 100 miles), or by store number. Address, phone, hours, the next 8 days' open and close times, coordinates, pickup and curbside flags, and amenities. A ZIP with no store nearby returns an empty list (still billed).
- **Get Availability**: by **Product URL** or **Style ID**, optionally one **SKU ID**. Per SKU: ship quantity, pickup available, pick quantity (chain-wide, not per store) and the named stores that can do in-store pickup (yes or no per store; Nordstrom gives no per-store unit count). 10 credits (two lookups).
- **Get Search Suggestions**: the nordstrom.com search-box autocomplete for a partial term, up to 20 strings.

Every Nordstrom operation carries a 120-second request timeout.

## What changed in 0.33.0

**New resource: Nordstrom, 2 operations, 5 credits each.** nordstrom.com, US site only. Nothing else changed.

- **Search Products**: 24 products a page with style ID, brand, current and original price ranges, percent off, on-sale flag, rating, review count, badges, low-inventory flag, marketplace seller and colors. Sort by relevance, rating, price, newest or percent off.
- **Get Product**: by **Product URL** or **Style ID**. Every color and size as a SKU with UPC, price, price type (regular, clearance, promotion), in stock (can be shipped or picked up in a store) and the quantity available to ship online, so a store-only SKU reads in stock with quantity 0; star histogram, size-fit distribution, praised and criticized features, and the reviews shown on the product page (up to about 13, with the total review count and histogram; Get Reviews, added in 0.35.0, returns the rest). An unknown style ID is an error.

Both operations carry a 120-second request timeout.

## What changed in 0.32.0

**Menards: Search Products.** Search menards.com at one store (Store ID required), 40 products a page, each with price, sale price, the mail-in rebate, final price and that store's stock count. Sort by relevance, price or brand; filter to in stock today or a price range. 2 credits. Nothing else changed.

## What changed in 0.31.0

**New resources: Whole Foods Market, Harbor Freight, PetSmart, Petco, iHerb, Chewy and Menards, 33 operations.** Nothing else changed.

- **Whole Foods Market** (1 credit): Search Products, Get Category Products, Get Deals, Get Product, Find Stores, Get Store and Get Sales Flyer. Prices are per store: pass a 5-digit **Store ID** from Find Stores (listings default to 10145, Austin). Each item carries the regular, sale and Prime member price. Get Product returns the in-store and online prices as two separate blocks, and only when a Store ID is set. No ratings, reviews, UPC or per-store unit stock. Search Products sorts by relevance or price only.
- **Harbor Freight** (1 credit): Search Products, Find Clearance Items, Get Product, Get Prices, Find Stores, Get Availability and Get Reviews. Prices are national and include the sale price with its end date, the public coupon price, the Inside Track Club member price and the compare-at price. Get Prices checks up to 50 item numbers in one call. Get Availability reports a stock status per store (in_stock, limited, out_of_stock or not_carried) with the aisle, from a daily snapshot, not unit counts.
- **PetSmart** (1 credit): Search Products, Get Product, Find Stores, Get Store Stock, Get Availability and Get Deals. Prices are national, with the Autoship first-order and recurring price on Get Product. Stock is a unit count per store: Get Store Stock checks up to 20 SKUs at one store, Get Availability up to 20 **store:SKU** pairs. Get Deals rows carry `on_sale`, because the Sale section also lists promotions that do not reduce the price.
- **Petco** (1 credit): Search Products, Get Category Products, Get Product, Find Stores and Get Store Inventory. Prices are national, with the Repeat Delivery (autoship) price. Get Store Inventory takes `cat_entry_id` values from search or product results, not part numbers. Get Product and Get Category Products can take 10-30 seconds; both carry a 120-second request timeout.
- **iHerb** (2 credits): Search Products, Get Product, Get Prices and Get Reviews. US store, USD, online only (no stores). Get Prices checks up to 50 product IDs in one call. Get Reviews is a summary: rating, star histogram and the top positive and top critical review, not a full review list.
- **Chewy** (10 credits): Search Products and Get Product. One-time, Autoship and first-Autoship prices, MAP fields and ratings. A broad keyword can land on a category page; `redirect` then names the category. No stores.
- **Menards** (1 credit; Get Product with a Store ID 2): Get Product and Find Stores. There is no search: look a product up by **Item ID** or URL. Get Product returns mail-in rebates such as the 11% rebate and the final price after rebates. A **Store ID** adds that store's stock quantity and aisle, costs 2 credits and can take 10-40 seconds; Get Product carries a 120-second request timeout.

## What changed in 0.30.1

CVS Search Products: `same_day_delivery` is now always empty, as on Get Store Stock. CVS reports one same-day count per SKU whichever store is sent, so it was not the store's number.

## What changed in 0.30.0

**New resources: Sephora, Ulta Beauty, ALDI, Micro Center, Walgreens and CVS, 20 operations.** Nothing else changed.

- **Sephora** (1 credit, Get Product 2): Search Products, Get Category Products and Get Product. Get Product takes a **Product URL** (faster) or a **Product ID** and returns every shade or size as a SKU with price and stock, plus a summary of what reviews say with pro and con sentiment counts. It carries no review text. Set a **ZIP Code** in Search Products for same-day delivery eligibility.
- **Ulta Beauty** (1 credit): Search Products, Get Category Products, Get Product and Get Store Availability. Get Store Availability reports in stock or out of stock for one shade or size at the 10 stores nearest a ZIP code, not unit counts. Search and category pages carry sponsored placements that can repeat across pages; dedupe by `product_id`.
- **ALDI** (1 credit): Search Products, Get Product and Find Stores. Prices are per store and per **Shopping Mode**: In Store (the shelf price, default), Pickup or Delivery (online prices, often higher). Pass a **Store ID** from Find Stores, or a **ZIP Code** to use the nearest store. ALDI has no product ratings.
- **Micro Center** (2 credits; Get Stores 1): Search Products, Get Product and Get Stores. Stock is per 3-digit **Store ID** from Get Stores; leave it empty for the web store (029), which lists shippable items only. Stock counts are capped at 25+ (`quantity_capped`). Get Product adds open-box units and an in-stock yes/no for every store.
- **Walgreens** (2 credits; Get Store Stock 4): Search Products, Get Product, Find Stores and Get Store Stock. Prices are national. Get Store Stock returns one product's unit count at up to 20 stores in one call.
- **CVS** (1 credit, Get Product 2): Search Products, Get Product and Get Store Stock. There is no store locator: the store number is on every cvs.com store page. Search stock defaults to store 7019 (New York) and prices are the same at every store. Get Store Stock checks up to 20 SKUs at one store. Get Product can take 10-30 seconds or more; it carries a 120-second request timeout.

## What changed in 0.29.0

**New resources: Lowe's, Sam's Club, Canadian Tire and Dollar General, 21 operations.** Each returns prices and stock for the one store or club you choose. Nothing else changed.

- **Lowe's** (2 credits; Get Reviews 1): Search Products, Get Product, Find Stores and Get Reviews. Search and Get Product take a required **Store ID** and that store's **ZIP code**, both from Find Stores. Turn on **On Sale Only** in Search Products for the store's deals. Get Product adds on-hand stock per fulfillment method, stock at nearby stores, and aisle and bay.
- **Sam's Club** (2 credits, Find Clubs 1): Search Products, Get Product, Find Clubs, Get Instant Savings, Get Category Products and Get Reviews. Search, Instant Savings and Category Products price a nearby club chosen by location (echoed in `club`); for a specific club, use Get Product with a **Club ID** from Find Clubs. Clearance is category `1150109`. `available_quantity` is capped at 8 (8 means 8 or more).
- **Canadian Tire** (1 credit): Search Products, Get Product, Find Stores, Get Availability, Find Clearance Items and Get Deals. Every operation except Find Stores takes a required **Store ID**. Get Availability prices and stocks up to 50 SKUs at one store in one call. Find Stores locates by postal code or coordinates, and with a SKU adds each store's stock and aisle for it. Prices differ by store and province, including Quebec.
- **Dollar General** (1 credit): Search Products, Get Product, Find Stores, Get Deals and Get Coupons. Find Stores with a **UPC** returns that product's unit count at up to 25 nearby stores in one call. Get Deals reads On Sale or Clearance (clearance items carry the current price only, no was-price). Get Coupons lists the current digital coupons.
- Canadian Tire and Dollar General return a rating and review count, not review text.

## What changed in 0.28.1

- Glassdoor operations now cost 2 credits per call, and usually answer in a few seconds.

## What changed in 0.28.0

- **Removed the Total Wine resource.** The Total Wine API was retired on 2026-10-30 and its endpoints now return 410. Spec's is unchanged.

## What changed in 0.27.1

- Credit costs: Total Wine is 10 credits per call and Spec's is 5 credits per call.

## What changed in 0.27.0

**New resources: Total Wine (10 credits) and Spec's (5 credits), 3 operations each.**

- **Total Wine & More:** Search Products, Get Product and Find Stores. Prices and stock are per store, so Search and Get Product take a required **Store ID** (from Find Stores, e.g. `503`). Results carry that store's price, units in stock, purchase limit and aisle; Get Product adds bay, shelf and last restock date.
- **Spec's** (Texas liquor chain): Search Products returns the online price, case price and promo flags. Get Product returns every Spec's store's price and stock in `store_prices` (about 200 stores) in one call; an optional **Store ID** (from Find Stores, by region) puts that store's price at the top.

## What changed in 0.26.3

- **HEB store targeting:** Search Products and Get Product take an optional **Store ID** (Additional Options), the `store_number` from Get Stores (e.g. `441`). Prices, stock, aisle location and search assortment then come from that store, echoed in `data.store`. With a Store ID, Get Product needs only `product_id` (no slug). US only, still 2 credits.
- HEB Search Products **Page Size** now applies (default 60).
- Includes the Decathlon Search + Get Product operations from 0.26.2, whose npm publish did not complete.

## What changed in 0.26.1

**New resources: HEB (3 operations) and Kroger (2 operations), 2 credits each.**

- **HEB** (Texas grocery chain): Search Products, Get Product (nutrition, ingredients, coupons, similar products) and Get Stores (by ZIP or city: address, hours, pharmacy, fulfillment channels). Pass `product_url` from search or `slug` + `product_id`.
- **Kroger** (operates Kroger, Ralphs, Fred Meyer, Harris Teeter, King Soopers, Fry's): Search Products and Get Product (nutrition facts, allergens, dietary flags, aisle location, stock, rating distribution). Pass `product_url` from search or `upc`.

## What changed in 0.26.0

**Target gained a Get Store Availability operation.** Give it a TCIN and a ZIP code and it returns in-store stock at every Target store nearby: units, in-store, pickup, curbside and ship-to-store status, distance, address and hours, up to 20 stores. Radius and a single Store ID are optional. 1 credit. The Store ID option on the other Target operations is now described as setting the store for prices only; it behaves exactly as before.

## What changed in 0.25.4

- Costco Search Products, Get Category Products, Get Deals and Find Clearance Items now cost 2 credits per call in the United States (Costco.ca and the other countries stay at 1). Descriptions updated to match.

## What changed in 0.25.3

- ChatGPT Prompt operation description now says 2 credits, matching the notice above the form.

## What changed in 0.25.2

- ChatGPT Prompt now costs 2 credits per answered prompt. Gemini stays at 5.

## What changed in 0.25.1

- ChatGPT Prompt now costs 1 credit per answered prompt (was 5). Gemini stays at 5.

## What changed in 0.25.0

- **New resources: ChatGPT and Gemini, one Prompt operation each, 5 credits.** Send a prompt and get the answer the assistant gives, for tracking which brands and pages AI assistants recommend. Both return one shape: `answer.markdown`, `sources[]` (ChatGPT adds title, publisher and date to each), `search_queries[]` (the web searches ChatGPT ran) and `shopping[]` (the products the answer recommends).
- ChatGPT takes a prompt up to 1024 characters plus optional `Model` (default `auto`), `Country` (default `us`) and `Include HTML`. Gemini takes a prompt up to 4000 characters.
- Answers typically take 10-40 seconds; both operations carry a 120-second request timeout. A failed prompt is not charged. A 503 means capacity is busy: wait for `Retry-After` and retry.

## What changed in 0.24.0

- **Google: Custom Search (CSE Format).** Returns the Google Custom Search JSON API response (`items[]` with `title`, `link`, `snippet`, `displayLink`; `searchInformation.totalResults`; `queries.nextPage`), so workflows built on Custom Search keep their downstream nodes. Takes the Custom Search parameter names: `q`, `num` (1-10), `start` (1-based), `gl`, `hl`, `lr`, `cr`, `safe`, `dateRestrict`, `siteSearch` + `siteSearchFilter` (enforced on the results), `exactTerms`, `excludeTerms`, `orTerms`, `fileType`. 1 credit. For the full SERP (knowledge graph, AI Overview, People Also Ask) keep using Search.

## What changed in 0.23.1

- Field descriptions say what each operation returns. No price, parameter or behavior changed.

## What changed in 0.23.0

**Instagram now costs 1-2 credits per call instead of 8-10, and gained 8 operations.** No field or operation was renamed; existing Instagram nodes keep running and simply cost less.

- **Prices.** Get Profile 1 credit. Get User Reels and Get User Tagged 1 (2 the first time a username is looked up). Get User Posts, Get User Stories, Get Post, Get Post Comments, Get Comment Replies, Get User Followers and Get User Followings 2 per call or page. Search Users and Search Hashtags 2, or 8 when you send a `Cursor`. Any Instagram call can occasionally cost more, up to 10, when a request needs extra work; the response's `credits_used` is the exact charge.
- **Stories and highlights.** Get User Highlights lists a user's story highlights (ID, title, cover, item count); Get Highlight Stories returns every story in one highlight with image and video URLs. 2 credits each.
- **Discovery.** Search Reels (keyword, cursor-paginated), Search Music (song or artist, returns the `Music ID` Get Music Posts takes), Get Music Posts (the Reels that use a track plus its total reel count, 1 credit per page), Search Locations (place ID, name, address, coordinates) and Get Similar Accounts (most creator accounts; some brand accounts return none). 2 credits each unless stated.
- **Engagement.** Get Post Likers returns up to about 1,000 accounts that liked a post, plus its total like count, by `Shortcode` or `URL`. 2 credits.

## What changed in 0.22.0

**Extract gained 7 operations: map a website, crawl it, and extract a list of URLs in one job.** Extract Page behaves as before; only its Mode option wording changed. Nothing else changed.

- **Map Website** returns a site's page URLs from its sitemaps and its start page, deduplicated, with optional `Search` text, include / exclude path globs, subdomains and a link cap (`Max Links`, sent as `limit`; API default 1,000; Free 500, PAYG 1,000, paid plans 5,000). Each link says whether it came from the sitemap or the page, with `lastmod` when the sitemap has one; `total_found` and `truncated` say whether there were more. 1 credit.
- **Start Crawl** extracts same-site pages breadth-first from one URL within `Max Pages` (API default 100), `Max Depth` (0-10, default 3) and path globs, and returns a job ID. URLs under the start path are crawled first. **Start Batch** extracts a list of URLs (one per line or comma-separated) as one job; invalid URLs are listed in the response and never billed.
- **Billing is per successful page** at the Extract price for the mode: Normal 1 credit, Advanced (renders JavaScript) 1, Ultra (the hardest pages) 2. Failed and skipped pages are free. Credits are taken page by page and a job stops cleanly with `stopped_reason: insufficient_credits` if the balance runs out.
- **Plan limits** (max pages per crawl / active jobs / URLs per batch): Free 10/1/10, PAYG 100/1/50, Project 500/2/100, Bootstrap 2,000/3/500, Startup 5,000/5/1,000, Growth 10,000/10/1,000. Starting a job past your active-job limit returns 429 with `Retry-After`.
- **Get Crawl Status / Get Batch Status** return progress (discovered, queued, succeeded, failed, skipped), credits used and the page results paged with `next_cursor` (`Results Per Page` 1-100, API default 25), optionally filtered by status or without content. **Cancel Crawl / Cancel Batch** stop a job; results so far stay available, and a finished job answers 409. Status and cancel are free. Results are kept for 3 days after a job finishes (2 MB per page, 250 MB per job); a job runs for at most 6 hours.
- **Wait for Completion** (off by default) on Start Crawl and Start Batch polls the job inside the node, every `Poll Interval` seconds (default 5) for up to `Max Wait` seconds (default 300, max 600), then returns the status and first page of results. If the wait runs out, the latest status comes back with `wait.timed_out: true` instead of an error; carry on with Get Status. The start response's fields, including `webhook_secret`, are kept under `created`. Large jobs are better run with the toggle off plus a Wait node, or a webhook.
- **robots.txt is always obeyed** for crawl and map. Batch reads each URL like Extract Page.
- **Webhook URL** (optional) receives a signed POST when a job completes, fails or is cancelled, retried after 30 seconds and 5 minutes. Verify the `Scavio-Signature: t=<unix>,v1=<hex>` header: HMAC-SHA256 of `<t>.<raw body>` with the `webhook_secret` returned once by the start operation. `Idempotency Key` makes a repeated start within 24 hours return the original job.

## What changed in 0.21.0

**19 new operations on TikTok, YouTube, Reddit and X, 1 credit each. YouTube Get Transcript now costs 5 credits (was 8).** Nothing else changed.

- **TikTok, 12 operations.** Get Trending Searches (about 90 terms, US-weighted) and Get Trending Videos (about 6 videos per call whatever `Count` says; run again for a fresh sample), neither with a region filter. Get Search Suggestions (long-tail keywords can come back empty and still bill). Sounds: Get Music, Get Music Videos (about 14 per page; `Count` is ignored by the source site), Search Music and Get Music Chart (Top 50 or Viral 50, one global chart). Creators: Get Similar Creators (about 30 per page, page with `Page Token`), Get User Playlists and Get Playlist Videos (feed it the `mixId`). Get User Live Status (live room status 2 = live, 4 = not live; an unknown username is a billed 404) and Get User Region (the registered region, not nationality, plus `sec_user_id`; an unknown username is an unbilled 404).
- These TikTok operations return TikTok's own payload. Large numeric IDs can lose precision when read as JSON numbers, so map the string fields (`id_str`, `sec_uid`, `sec_user_id`) in later nodes.
- **YouTube, 2 operations.** Get Community Post (text, author, likes, images and a `comments_cursor`) and Get Community Post Comments.
- **Reddit, 2 operations.** Search Comments (each result carries the post and subreddit it was left on; sort by relevance, hot, top or new) and Search Subreddits (subscriber counts, NSFW flags).
- **X, 3 operations.** Search Communities, Get Community (description, member count, topic, rules) and Get Community Tweets (relevance or recency).

## What changed in 0.20.0

**New resource: Mercado Libre, 5 operations, 2 credits each (Get Reviews 1).** Plus one description fix on Realtor.com.

- **Search Listings** covers Mercado Libre in Mexico, Argentina and Colombia, and Mercado Livre in Brazil (`Country`; Chile is not supported). Pick `Search By`: keywords, a numeric seller ID (combines with keywords, filters, sort and paging), or a seller's public nickname (their first page of listings, unfiltered, plus the seller ID to go further). Filters for condition, min / max price in the local currency, minimum discount, free shipping, Full fulfillment, official stores and interest-free installments; sort by relevance or price only (Mercado Libre has no newest or best-selling sort). **About 48 listings per page and up to 42 pages, about 2,000 results per query**; slice by price range, condition or seller to reach more. Rows carry price, list price and discount, installments, shipping flags, a sponsored flag, rating, units sold as a range ("+500") and catalog IDs; seller name appears only where Mercado Libre shows it on the card.
- **Get Product** takes a catalog product ID, an item (listing) ID or a URL (`Look Up By`) and returns price, promotions, the buy-box seller with reputation, stock, shipping, variations, specs, the star distribution and categories. Only the buy-box seller is returned; the full list of sellers on a product is not available.
- **Get Reviews** returns 15 reviews per page, with an optional `Stars` filter (1 credit). Reviews translated by Mercado Libre keep the original text. **Get Questions** returns buyer questions with the seller's answers (answers are dated, questions are not); page with `Offset` from `next_offset`. **Get Best Sellers** returns the top 20 in a category for Mexico, Argentina or Colombia; **not available for Brazil**, and the category ID prefix must match the country.
- Brazil and Argentina may apply a "new" condition on their own for some queries; the response lists it in `auto_applied_filters`. A query with no results is an empty, billed 200. An unknown product, item or seller nickname answers 404 naming what was not found, billed like a normal call; so does a listing with no public questions.
- **Realtor.com `Keywords`**: the description now says what the filter does: a listing must match **all** the keywords, so each one narrows the results (one Portland search: `workshop` 421, `garage` 2,764, both together 338). Behaviour is unchanged.

## What changed in 0.19.0

**Two new resources: Realtor.com, 6 operations, and Rightmove (UK), 7 operations, 1 credit each.** Nothing else changed.

- **Realtor.com Search Listings** covers for-sale (default; includes pending and contingent, as on the site), pending, for-rent and sold listings. Pick `Search By`: a location (city, county, ZIP, state or neighborhood), coordinates plus a 0.1-50 mile radius, or one agent's listings. Filters for price, beds, baths, square feet, lot size, year built, garage, HOA, property types, listed / sold / price-cut within N days, `Keywords` matched in the listing text (comma-separated, up to 10), new construction, foreclosures and open houses, with 10 sorts. **Up to 200 listings per call** (`Page Size`, default 50). A search reaches its first 10,000 results, so `Page` x `Page Size` may not exceed 10,000; slice big areas by price band, property type or radius.
- **Sold prices are null in US non-disclosure states** (Texas, Utah, Wyoming, Alaska, Idaho, Kansas, Louisiana, Mississippi, Montana, New Mexico, North Dakota and parts of Missouri). Sold dates still come back.
- **Realtor.com Get Property** takes a property ID or a realtor.com URL (`Look Up By`) and returns price and tax history, three home value estimates with history and forecast, schools, flood / wildfire / noise risk, the listing agent and a mortgage estimate. Estimates, schools and risk can be null for land or new construction. **Get Location Suggestions** returns the `slug_id` that **Get Market Stats** takes (median list, sold and rent price, days on market, year-over-year change, by property type). **Search Agents** finds agents by city, ZIP code or name (one of the three, up to 50 per page); **Get Agent Profile** returns one agent with every review and four sub-ratings.
- **Rightmove Search Listings** covers UK property for sale or to rent. Pick `Search By`: a `location_id` from **Look Up Locations**, a place name (resolved to its first match and echoed back), or an agent branch. Filters for price (GBP; monthly rent on To Rent), beds, baths, property types, must-haves, exclusions, tenure, added within 1-14 days, under offer, radius, furnishing and let type, with 4 sorts. 24-25 per page, **up to 42 pages (about 1,000 listings) per search**. **There is no keyword filter on Rightmove**; match on `summary` and `key_features` in the results instead.
- **Rightmove Get Sold Prices** returns 25 addresses per page in England and Wales, each with its full sale history since 1995, plus an area summary; filter by property type, tenure, sold within 1-30 years and radius, up to 40 pages. **Get Sold Property** returns one address's every sale and its archived last listing. **Get Property** returns a live listing in full (tenure and lease, council tax band, service charge, EPC, floorplans, nearest stations); live listings carry no price history. **Search Agents** (20 branches per page, up to 50 pages) and **Get Agent Branch** (by branch ID or profile URL) round it out.
- `Property Types`, `Must Have`, `Exclude` and `Furnishing` are multi-selects; Realtor.com `Keywords` takes comma-separated values.
- An unknown property, agent, sold address or branch ID answers 404 naming what was not found, and is billed like a normal call. A removed Rightmove listing is a billed 404 too.

## What changed in 0.18.0

**New resource: Trustpilot, 6 operations, 2 credits each.** Nothing else changed.

- **Search Businesses** finds businesses by keyword in one country, up to 100 per page: name, domain, TrustScore, stars, review count, categories, website and address. Email and phone appear only when the business published them.
- **Get Business Profile** takes a domain or a Trustpilot URL (pick with `Look Up By`) and returns the whole profile: rating distribution, review languages, claimed and verification status, contact details, reply rate and days to reply on negative reviews, consumer alerts, similar businesses and the 20 newest reviews. The AI summary and topics come back in `Language` (default `en`) when Trustpilot has them for that language, null or empty otherwise.
- **Get Reviews** returns 20 reviews per page, filtered by stars, language (default all), date range, topics, text search, verified only and with replies, sorted by recency or relevance. `total_filtered` counts every match, so a date range doubles as review velocity. **Trustpilot serves up to 10 pages (200 reviews) per filter combination**; slice by stars, language, date range, topics or text search to reach more. `max_page` in the response says how far the current combination goes.
- **Get Categories** returns the full category tree (22 top-level categories and their subcategories), or the categories matching a name. **Get Category Businesses** ranks businesses in one category and country, 20 per page, with sort, `Min TrustScore` (3.0+, 4.0+ or 4.5+) and claimed-only filters. Trustpilot applies `Min TrustScore` to the star rating, which rounds the TrustScore, so a 3.8 passes 4.0+.
- **Get Review** returns one review by its 24-character `review_id`, with the business reply and the business it is about.
- `Stars` and `Topics` take comma-separated values. Topic IDs come from Get Business Profile's `topics`.
- An unknown domain, review ID or category ID answers 404 naming what was not found, and is billed like a normal call. There is no TrustScore history and no reviewer-profile operation.

## What changed in 0.17.1

Every request now identifies the node with `User-Agent: n8n-nodes-scavio/<version>` and `X-Client-Source: n8n-nodes-scavio`. No operation, parameter or output changed.

## What changed in 0.17.0

**New resource: Costco, 13 operations.** Nothing else changed.

- **Search Products**, **Get Category Products** and **Get Deals** share one set of filters: sort, brands, price range, minimum rating, on-sale, in-stock, page and page size. Set `Warehouse ID` to add that warehouse's in-store price, stock status and price code to every result.
- **Get Warehouse Prices** compares the online price with the in-warehouse price for up to 20 items at up to 10 warehouses: discount, final price, promotion start and end dates, per-order and per-member limits and price code. 1 credit for up to 9 warehouses, 2 at 10.
- **Get Availability** returns in-warehouse stock status for one item at up to 10 warehouses, plus pickup and same-day delivery. Status only, never quantities. 1 credit per 5 warehouses.
- **Get Gas Prices** returns regular, premium and diesel prices near a ZIP code or coordinates, or at specific warehouses. By location 1 credit (2 on Costco.ca); by warehouse IDs 1 credit per 5 warehouses (2 per warehouse on Costco.ca).
- **Get Coupon Book** returns the current member coupon book as data: item number, amount off, final price, scope, limits and valid dates. United States only, no parameters.
- **Find Clearance Items** scans a query or category at one warehouse for markdown price codes: `.97` clearance and `.00`/`.88` manager markdown by default, `.49`/`.79`/`.89` special buy on request. The codes are the member-community decode; Costco does not publish them, and only items Costco lists online are covered.
- **Get Products**, **Get Reviews**, **Get Categories**, **Get Warehouses** and **Get Search Suggestions** round out the catalog. Get Warehouses costs 2 credits on Costco.ca.
- `Item IDs`, `Warehouse IDs` and `Brands` take comma-separated values.
- `Country` is United States (default) or Canada everywhere except Get Coupon Book. Search Products, Get Products and Get Warehouses also accept the United Kingdom, Australia, Mexico, Japan, South Korea and Taiwan, with keyword, sort and paging only.

## What changed in 0.16.0

**Walmart store targeting is back, and Walmart gained a Get Stores operation.** This reverses the 0.13.0 note below that `Delivery ZIP` and `Store ID` were gone.

- **Get Stores** takes a `ZIP / Postal Code` (a 5-digit US ZIP, or a Canadian postal code such as `M5V 2T6` with `Domain` set to Walmart.ca) and returns the nearby stores, nearest first, with `store_id`, distance, address, coordinates and hours. 1 credit.
- **Search Products** and **Get Product** accept `Delivery ZIP` and `Store ID` under Additional Options. Set both together, with a `store_id` from Get Stores on the same domain, to get that one store's assortment, price and availability. The store used is echoed in `data.location`. Store-targeted calls cost 2 credits and take 10-60 seconds; the node allows them up to 120 seconds. walmart.com and walmart.ca only.
- **Get Product** accepts `Domain` (Walmart.com or Walmart.ca). Walmart.ca is only available together with `Store ID` and `Delivery ZIP`.
- `Device` remains retired.

## What changed in 0.13.0

**Twenty-two new resources, 91 new operations.** eBay, Target, Home Depot, Threads, Kuaishou, Zillow, Redfin, Booking.com, Airbnb, Tripadvisor, Yelp, Indeed, Glassdoor, Apple App Store, Google Play, G2, Capterra, Google Ads Transparency, Meta Ad Library, SEC EDGAR, Companies House and Extract are all new in this release. Nothing outside Walmart changed on the existing resources.

**Walmart went from 2 operations to 7 and its parameters changed.** Read the breaking-change block below before upgrading a workflow that uses Walmart.

**Extract is not a platform.** It takes any URL and returns raw HTML, readability Markdown, or plain text. `Mode` sets the price: Normal and Advanced are 1 credit, Ultra is 2. Nothing is billed unless the extraction succeeds, so a dead link, a bot wall, or a timeout is free.

### Walmart changed in 0.13.0 (breaking)

Walmart was rebuilt and gained five operations. Existing Walmart nodes keep running, but re-check them — three of these changes are silent and two return a 400.

- **`Delivery ZIP`, `Device` and `Store ID` are gone, silently.** Walmart retired them and they are no longer node parameters, so a saved value has nothing to send it and is dropped. A workflow that priced results against a ZIP or a store now gets Walmart's default location back, with no error to tell you. There is no replacement: the response reports the `location` it actually used.
- **`Start Page` is now `Page`, and this is the silent one that costs you data.** The old `start_page` field no longer exists on the node, so a saved value is never sent and every paginated Walmart node quietly resets to page 1. Re-open each Walmart Search node, add `Page` under Additional Options, and set it again.
- **`Domain` is now an enum and a saved value will 400.** It used to be free text defaulting to `walmart.com`. It is now `Walmart.com (United States)` / `Walmart.ca (Canada)` / `Walmart.com.mx (Mexico)`, sent as `com`, `ca` and `com.mx`. A node still holding `walmart.com` fails validation. It is also the price-bearing option: **walmart.com.mx costs 2 credits, walmart.com and walmart.ca cost 1.** It is offered on Search Products and Get Category Products only — those are the only two operations that accept it, and the only two that can cost 2.
- **`Fulfillment Speed` lost `Anytime` and `2 Days`, and a saved value will 400.** Only `Today` and `Tomorrow` remain. `2_days` leaked 3-to-4 day items and `anytime` was a no-op — and `anytime` was the *old default*, so any node where you added this option without changing it now sends a value the API rejects. Remove the option instead of setting it to "anytime".
- **`Domain`, `Delivery ZIP`, `Device` and `Store ID` are gone from Get Product entirely.** Get Product takes `Product ID` and nothing else. Walmart.ca product pages could not be fetched at all, which is why `Domain` is search-and-category-only.
- **`Sort By` gained values and lost none.** `Rating: High to Low` and `New` are new; the four you already had still work. This one is safe.
- **`Min Price` / `Max Price` are unchanged** but are now in the currency of the selected domain, not always USD.
- **Five new operations**: Get Reviews, Get Category Products, Get Buy Box Offer, Get Seller and Get Seller Products.
- **Get Buy Box Offer returns the winning offer only**, never the full offer list.
- **`Seller ID` must be the numeric catalog seller ID** (`seller_catalog_id` on products and offers). The GUID form of the seller identifier returns 404.
- **Get Seller Products does not paginate.** Roughly the first 40 server-rendered items come back; `total_count` reports the seller's real catalog size.

## Per-resource notes

Read these before you build. They are measured behaviours, not guesses.

### Start with a lookup

Several resources are keyed by identifiers that only exist inside the target site's own URLs. Each has a lookup operation — start there, then chain the ID it returns.

| Resource | Start here | It resolves |
| --- | --- | --- |
| Tripadvisor | Resolve Location IDs | A place name into the `geo_id` Search Locations takes, or the `geo_id` + `location_id` pair Get Location and Get Reviews take |
| Glassdoor | Search Companies | A company name into an `employer_id` |
| SEC EDGAR | Look Up Company | A ticker into a CIK (both fields accept either spelling, but the lookup is the reliable path) |
| Companies House | Search Companies | A company name into a company number |
| Company (Enrich) | Google > Maps Search | A niche plus a place into the `place_id` Enrich takes (or pass the business's website directly) |
| Google Ads Transparency | Find Advertisers | A brand name into an `advertiser_id` |
| Rightmove | Look Up Locations | A place, outcode, postcode or station into the `location_id` Search Listings and Search Agents take (a place name also works, resolved to its first match) |
| Realtor.com | Get Location Suggestions | A partial place name into the `slug_id` Get Market Stats takes |
| Mercado Libre | Search Listings | Keywords or a seller nickname into the `product_id`, `item_id`, `seller_id` and `category_id` the other operations take |

Kuaishou has the same shape for share links: **Resolve Share Link** turns a Kuaishou share URL into the user ID every other Kuaishou operation takes.

### Pagination

Do not assume an operation pages. Several deliberately do not, and the node only exposes a paging field where one really exists.

- **Page number**: Walmart Search / Reviews / Category, eBay Search, Target Search / Category, Home Depot Search / Reviews, Zillow Search, Redfin Search, Booking Search, Airbnb Search / Reviews, Tripadvisor Search / Reviews, Yelp Search / Reviews, Indeed Search / Company Reviews, Glassdoor Salaries, App Store Reviews, SEC Filings / Search, Companies House Search / Officers / Filing History, G2 Search / Reviews, Capterra Reviews, Trustpilot Search / Reviews / Category Businesses, Realtor.com Search / Agents, Rightmove Search / Sold / Agents, Mercado Libre Search / Reviews.
- **Cursor**: Threads User Posts / User Replies / Post Comments, all cursor-paginated Kuaishou operations, Airbnb Search, Google Play Reviews, Google Ads Search, Meta Ads Search / Advertiser Ads. Mercado Libre Get Questions pages by `Offset` (`next_offset` from the previous page).
- **No pagination at all**: every detail operation, plus **App Store Search** (raise `Limit`, up to 200 — every offset spelling is ignored), **Google Play Search** (one shelf of about 30 apps), **Capterra Search** (fixed at 20 results; `?page=2` returns identical rows), **Walmart Get Seller Products** (about 40 items), and **Glassdoor Get Reviews** (see below).
- **Airbnb Search takes either `Page` or `Pagination Cursor`, never both** — a request carrying both is rejected. The cursor wins.
- **Google Play's reviews cursor is opaque, single-use, and encodes the sort.** Send it back with the same `Sort` it came from.
- **Meta Ads pages are 30 ads on page 1, then 10 per page.** Each page is a credit, so depth costs roughly 10 ads per credit after the first page.

### Slow, gated, or expensive surfaces

- **Glassdoor is slow and flaky.** Per-attempt success was measured at 48% and per-call at 87%. A call typically takes 40 to 90 seconds; a failing one can run about 3 minutes before it answers 502. Raise the node timeout and retry on 502. **Get Reviews is capped at three reviews per response** by Glassdoor's login wall — there is deliberately no page field. Move the window with `Category` and `Employment Status`, and read `filtered_review_count` to see how many match. Addressing Get Reviews or Get Salaries by `Employer ID` needs an extra lookup; passing the `reviews_url` / `salaries_url` that Get Company Profile returns is the single-fetch path.
- **G2 is 5 credits, the highest on the node, and a blocked page bills you.** A blocked G2 page arrives as a billed 502. Retries are deliberately conservative. Get Product carries no review text — call Get Reviews for that.
- **Target is slow, not expensive.** Product about 4s, search about 9s, category about 37s, reviews about 40s, and a 502-then-retry was seen at 105s. Budget timeouts accordingly. **Get Reviews returns 8 review bodies maximum** regardless of `review_count`; `Max Review Bodies` only trims. `seller_*` is null for first-party stock, which is most of Target — null means "sold by Target", not "unknown".
- **Yelp Get Reviews page 1 is redundant.** It re-fetches the document Get Business already returned and costs another 2 credits. Start at page 2.
- **Capterra and Tripadvisor page 1 of reviews are already inside the detail call.** Use Get Reviews to page past it.
- **Trustpilot Get Reviews stops at page 10, 200 reviews per filter combination.** Different stars x language x date range combinations are separate sets, so slice to go deeper. Get Business Profile already carries the 20 newest reviews in its `Language`, so skip Get Reviews page 1 when that is all you need.
- **Realtor.com Search stops at 10,000 results per query** and **Rightmove stops at 42 search pages, 40 sold pages and 50 agent pages.** Slice by price band, property type or a smaller area to reach more.
- **Mercado Libre Search stops at 42 pages of about 48, about 2,000 results per query.** Slice by price range, condition or seller. Get Product is the slowest call, up to about 10 seconds.
- **Company Enrich usually takes 10-45 seconds**, up to about 2 minutes on a slow site, and costs 10 credits from a website, 20 from a place ID. The operation carries a 180-second timeout; run large Maps lists in batches rather than raising concurrency.
- **Home Depot search page size is fixed at 12** and reviews are 30 per page; asking past `total_pages` is a 404.

### Silent-wrong-answer traps

These sites answer 200 with the wrong data rather than erroring, so the node closes the enum where it can. Where a value is a passthrough, treat an unexpected result as unfiltered rather than empty.

- **Zillow**: a bare ZIP works alone but cannot be combined with a filter or a sort — Zillow geolocates that request shape and answers about another city. Use the city name there. On `Listing Status = For Rent`, `Min Price` / `Max Price` mean **monthly rent**.
- **Realtor.com**: on Sold, `sold_price` is null in US non-disclosure states (Texas and the others listed under 0.19.0) while `sold_date` is set. A null price there means undisclosed, not an error.
- **Mercado Libre**: a query can be narrowed to a category, brand or line by Mercado Libre itself, and Brazil and Argentina may apply a "new" condition on their own. Check `auto_applied_filters` before treating a result set as complete. Units sold are ranges ("+500"), never exact counts.
- **Rightmove**: there is no keyword filter, so the node offers none. Get Property on a live listing carries no price history; use Get Sold Property for an address's past sales.
- **Redfin**: city names are not accepted on `Location`. Pass a redfin.com region URL (`/city/`, `/neighborhood/`, `/county/`, `/zipcode/`) or `Region ID` + `Region Type` together. `days_on_market` is always null on responses — do not build on it.
- **Booking.com**: `Check-In Date` and `Check-Out Date` must be sent together, or Booking prices its own default range and returns real prices for dates you never asked for. A search with neither destination nor destination ID returns Booking's homepage, costs a credit, and returns nothing. `Market` is the visitor country the stay is priced for; leave it unset for the United States view.
- **Airbnb**: a dateless search defaults to +30 days / 5 nights and A/B tests both the window and the prices — the response flags this as `dates_are_defaulted`. **Get Listing has no price field**; nightly rates are search-only.
- **Indeed**: `Radius in Miles` and `Max Age in Days` are closed sets because Indeed ignores anything else and returns the unfiltered set. `Min Salary` filters on Indeed's own estimate for the role, so postings that publish no salary still match.
- **eBay**: `Results Per Page` accepts only 60, 120 or 240 — eBay silently falls back to 60 for anything else. `Get Seller Profile` is a profile, not a catalog; to list a seller's inventory use Search Listings with `Search By = Seller`, which works with no keyword. Turning on `Sold Listings` searches completed sales, and eBay publishes no headline count there, so `total_results` is null.
- **App Store**: `Country` decides price, currency, localised title, and whether the app is sold there at all. Get Reviews is numeric App ID only (Get App also accepts a bundle ID), cannot 404 — an unknown ID and a real app with zero reviews return the same empty feed — and hard-stops at page 10, which is 500 reviews per storefront.
- **Meta Ad Library**: `total_results` caps at 50000 with `total_is_capped: true`; Meta only reports ">50,000". Spend, reach, impressions and the paid-for-by disclosure are null on commercial ads — set `Ad Type` to political and issue ads to see them.
- **Google Ads Transparency**: impressions and reach are **EEA-only**, because that is where disclosure is legally compelled. US creatives return null there. The three ad-format sets are disjoint — an advertiser's text, image and video ads share no creatives. Totals come back as `total_ads_min` / `total_ads_max`; Google publishes a range, never an exact figure.
- **SEC EDGAR**: XBRL concept tags are case-sensitive (`netincomeloss` is a 404, `NetIncomeLoss` is a match) — use Get XBRL Facts Index to list what a filer actually reports. Full-text search coverage starts in 2001.
- **Companies House**: search is capped at page 50 — the register serves a 1000-result window per term whatever hit count it prints. Officers and filing history have no upper bound and answer an empty list past the last page, which is indistinguishable from a company with none.
- **Kuaishou reports its own failures inside HTTP 200 bodies**, which the API surfaces as a 502. A 502 on Get Video usually means a bad identifier, not an outage.
- **Threads Get Post Comments takes a post ID only, never a handle.** Address profiles and user feeds by user ID where you can: username lookups cost 4 credits instead of 2 because a handle needs a second lookup.

### What changed in 0.12.0

- **TikTok pagination works again.** `Cursor` was sent as a number on every paginated TikTok operation and the API rejected it with a 400. It is a string now. If you built an expression that fed a number into it, wrap it in `String()`.
- **TikTok `Sort By` lost its invented values.** User Posts is `Latest` / `Popular` and Search Videos is `Relevance` / `Most Liked`; the extra values never existed on TikTok and the old labels were wrong. A node saved with one of the removed values now falls back to `0`.
- **Eleven Google operations added**: Maps Place Details, Maps Reviews, Shopping Search, Shopping Product, Shopping Product Stores, Flights Search, Hotels Search, Hotels Detail, News Search, Trends and Trending Now. Existing Search, AI Mode and Maps Search nodes are untouched.
- **Walmart gained its real filters**: `Start Page` (the only Walmart pagination field), `Domain`, `Device`, `Fulfillment Type`, `Delivery ZIP` and `Store ID`, on Search and, where the API supports them, on Get Product. Most of these were retired again in 0.13.0 — see the breaking-change block above.
- **Reddit Get Post takes a post ID.** Pick `Post ID` or `Post URL` under `Lookup By`. It returns the post only; comments come from Get Post Comments.
- **Instagram follower and following lists accept up to 100 per page**, matching the API. Post, reel and tagged feeds stay capped at 50.

### Amazon changed in 0.10.0 (breaking)

The Amazon API now returns a clean normalized shape instead of a raw passthrough, and the node changed with it. Existing Amazon nodes keep running, but re-check them:

- **`Domain` is gone, replaced by `Country`.** The API wants an ISO 3166-1 alpha-2 marketplace code, not an `amazon.<suffix>` string. Two do not match their suffix: `amazon.com` is `us` and `amazon.co.uk` is `gb`. A saved `Domain` value is no longer sent, so a node that was set to `de` now returns the US marketplace until you set `Country` to Germany.
- **`Sort By` is gone.** The marketplace accepts every sort value and ignores all of them — `price-asc-rank`, `price-desc-rank`, `review-rank` and `date-desc-rank` all return the identical unordered set. It was a filter that did nothing, so it is no longer offered.
- **`Start Page` is now `Page`**, under Additional Options. One page per call, 1 credit per call.
- **`Min Price` and `Max Price` are gone.** They were never in the API request schema and the backend dropped them silently. Filter on `price` in a downstream node instead.
- **Response fields are renamed.** Products now expose `asin`, `title`, `url`, `image`, `price`, `currency`, `rating`, `reviews_count`, `is_sponsored`, `position`, `badge`, `sales_volume` and `delivery`. Expressions reading the old provider keys (`url_image`, `product_name`, `total_reviews`, `is_best_seller`, `buybox`) need updating.
- **`Get Offers` is new.** All seller offers for an ASIN — price, seller, condition, shipping, discount and which offer holds the buy box. 1 credit. Page 1 only: the response reports `has_more_pages`, but there is no verified way to request a later page.

### TikTok Shop

Two things to know about TikTok Shop before you build on it:

- **Get Product returns no price.** TikTok masks the price on the product page. Exact prices come from Search Products, Get Shop Products and Get Category Products.
- **Search Products -> Get Product is not a reliable pipeline.** Only about 44% of the product IDs returned by Search Products resolve on Get Product, because TikTok has no detail data for the rest. Those IDs answer with HTTP status `404` and this body:

  ```json
  { "error": "Product not found in this region.", "credits_used": 1, "credits_remaining": 997 }
  ```

  There is no `data` key on that response, so branch on the status code — never on a data field. A `404` here is a normal outcome, not an error: skip the item rather than retrying it.
- **Get Product Reviews still works for many IDs Get Product cannot resolve.** Measured on 8 IDs that 404 on detail, 8 of 8 returned HTTP 200 from Get Product Reviews and 7 of 8 carried at least one review. A measured sample rather than a guarantee, but reviews are worth one call before dropping the product.

## Templates

Ready-to-use workflow templates built on this node. Find them in the [n8n template library](https://n8n.io/workflows/) (search "Scavio"), or import the JSON directly in n8n via **Workflows -> Import from File**, then attach your Scavio API credential.

| Template | What it does | Product |
| --- | --- | --- |
| **Google Keyword Rank Tracker** | Daily organic rank tracking for your keywords into Google Sheets | [Google Search](https://scavio.dev/docs/search-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **YouTube Top Video Tracker** | Daily Slack digest of the top videos per keyword | [YouTube](https://scavio.dev/docs/youtube-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **Amazon Price-Drop Alerts** | Email alerts when a watched Amazon product hits your target price | [Amazon](https://scavio.dev/docs/amazon-product?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **Walmart Price-Drop Alerts** | Email alerts when a watched Walmart product hits your target price | [Walmart](https://scavio.dev/docs/walmart-product?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **Reddit Brand Monitor** | Daily email digest of new Reddit mentions | [Reddit](https://scavio.dev/docs/reddit-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **Instagram Competitor Monitor** | Track competitor Instagram posts and follower growth into Sheets | [Instagram](https://scavio.dev/docs/instagram-user-posts?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **TikTok Competitor Monitor** | Alert and log when tracked TikTok accounts post | [TikTok](https://scavio.dev/docs/tiktok-user-posts?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **TikTok Creator Analytics** | Track creator video performance over time | [TikTok](https://scavio.dev/docs/tiktok-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **TikTok Hashtag Trends** | Log trending videos per hashtag | [TikTok](https://scavio.dev/docs/tiktok-hashtag-videos?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **Instagram Engagement Rate Checker** | Weekly engagement rate per handle into Google Sheets | [Instagram](https://scavio.dev/docs/instagram-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **Instagram Top Posts Ranker** | Rank a handle's recent posts by engagement | [Instagram](https://scavio.dev/docs/instagram-user-posts?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **Instagram Reels Performance Tracker** | Rank reels by views with average reach | [Instagram](https://scavio.dev/docs/instagram-user-reels?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **Instagram New-Post Alerts** | Email the moment a watched handle posts | [Instagram](https://scavio.dev/docs/instagram-user-posts?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **Instagram Bio and Link Change Alerts** | Slack alert when a creator edits their bio or links | [Instagram](https://scavio.dev/docs/instagram-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **TikTok Engagement Rate Checker** | Weekly engagement rate per handle into Google Sheets | [TikTok](https://scavio.dev/docs/tiktok-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **TikTok Top Videos Ranker** | Rank a handle's recent videos by views | [TikTok](https://scavio.dev/docs/tiktok-user-posts?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **TikTok Bio and Link Change Alerts** | Slack alert when a creator edits their bio or link | [TikTok](https://scavio.dev/docs/tiktok-profile?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **TikTok Brand Deal and Collab Tracker** | Email when a creator starts a new brand collab | [TikTok](https://scavio.dev/docs/tiktok-user-posts?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **TikTok New-Video Alerts** | Email the moment a watched handle posts a video | [TikTok](https://scavio.dev/docs/tiktok-user-posts?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **Local Lead Finder** | Score local businesses with no website or weak reviews | [Google Maps](https://scavio.dev/docs/search-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |
| **Google AI Overview Citation Tracker** | Slack alert when your brand gains or loses an AI Overview citation | [Google Search](https://scavio.dev/docs/search-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) |

Get a free API key at [dashboard.scavio.dev/sign-up](https://dashboard.scavio.dev/sign-up?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) — 50 credits to start.

## Credentials

You need a Scavio API key. Sign up at [scavio.dev](https://scavio.dev?utm_source=n8n-node&utm_medium=package&utm_campaign=readme), grab your key from the dashboard, and paste it into the `Scavio API` credential in n8n.

The credential test calls `GET /api/v1/usage` (free) so you get instant feedback that your key works.

## Compatibility

- Requires n8n version 1.0 or later.
- Tested against the Scavio API at `https://api.scavio.dev`. Google runs on v2 (`/api/v2/google/*`), every other product on v1 (`/api/v1/*`). The old `/api/v1/google` endpoint is retired and this node never calls it.
- Several of the new resources are deliberately slow (Glassdoor up to about 3 minutes on a failing call, Target reviews and category around 40 seconds). If you run them behind a queue or a short HTTP timeout, raise it.

## Resources

- [Scavio docs](https://scavio.dev/docs/introduction?utm_source=n8n-node&utm_medium=package&utm_campaign=readme)
- [Scavio dashboard](https://dashboard.scavio.dev/sign-up?utm_source=n8n-node&utm_medium=package&utm_campaign=readme)
- [Compare Scavio vs alternatives](https://scavio.dev/compare?utm_source=n8n-node&utm_medium=package&utm_campaign=readme)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/community-nodes/)


## About Scavio

[Scavio](https://scavio.dev?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) is a unified [search API for AI agents](https://scavio.dev/search-api-for-ai-agents?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) — one API key, structured JSON. A real-time [Tavily alternative](https://scavio.dev/alternatives/tavily?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) and [SerpAPI alternative](https://scavio.dev/alternatives/serpapi?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) with data from:

- [Google Search API](https://scavio.dev/google-search-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) — SERP results, news, images, maps, and knowledge graph
- [Amazon Product API](https://scavio.dev/amazon-product-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) and [Walmart Product API](https://scavio.dev/walmart-product-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) — product search, details, reviews, categories, and sellers
- [Mercado Libre](https://scavio.dev/mercadolibre-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) (Mexico, Brazil, Argentina, Colombia) — listings, product detail, reviews, buyer questions, and best sellers
- eBay, Target, Home Depot and [Costco](https://scavio.dev/costco-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) — marketplace listings, product detail, and customer reviews
- [YouTube API](https://scavio.dev/youtube-transcript-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme), [TikTok API](https://scavio.dev/tiktok-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme), and [Instagram API](https://scavio.dev/instagram-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) — video and social media data
- [Reddit API](https://scavio.dev/reddit-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) — posts and threaded comments
- [X API](https://scavio.dev/x-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) and [LinkedIn API](https://scavio.dev/linkedin-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) — tweets, profiles, companies, jobs, and posts
- Threads and Kuaishou — profiles, feeds, comments, and search
- Zillow, Redfin, Booking.com, Airbnb and Tripadvisor — listings, properties, stays, and reviews
- [Realtor.com](https://scavio.dev/realtor-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) and [Rightmove](https://scavio.dev/rightmove-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) — US and UK listings, sold prices (England and Wales for Rightmove), property detail, market stats, and agents
- Yelp, Indeed and Glassdoor — local businesses, job postings, employer reviews, and salaries
- Apple App Store, Google Play, G2 and Capterra — app and software listings with reviews
- ChatGPT and Gemini — the answer an AI assistant gives to a prompt, with cited sources and recommended products
- [Trustpilot](https://scavio.dev/trustpilot-api?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) — business profiles, TrustScores, filtered reviews, and category rankings
- Google Ads Transparency and Meta Ad Library — live competitor ad creatives
- SEC EDGAR and Companies House — filings, XBRL financials, officers, and company registers
- [Extract](https://scavio.dev/docs/extract?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) — any URL as HTML, Markdown, or plain text

Get a free [API key](https://dashboard.scavio.dev/sign-up?utm_source=n8n-node&utm_medium=package&utm_campaign=readme) and explore the [documentation](https://scavio.dev/docs/introduction?utm_source=n8n-node&utm_medium=package&utm_campaign=readme).
