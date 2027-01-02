import { NodeConnectionTypes } from 'n8n-workflow';
import type { INodeType, INodeTypeDescription } from 'n8n-workflow';

import { googleOperations, googleFields } from './descriptions/GoogleDescription';
import { amazonOperations, amazonFields } from './descriptions/AmazonDescription';
import { walmartOperations, walmartFields } from './descriptions/WalmartDescription';
import { youtubeOperations, youtubeFields } from './descriptions/YouTubeDescription';
import { redditOperations, redditFields } from './descriptions/RedditDescription';
import { tiktokOperations, tiktokFields } from './descriptions/TikTokDescription';
import { tiktokShopOperations, tiktokShopFields } from './descriptions/TikTokShopDescription';
import { instagramOperations, instagramFields } from './descriptions/InstagramDescription';
import { xOperations, xFields } from './descriptions/XDescription';
import { linkedinOperations, linkedinFields } from './descriptions/LinkedInDescription';
import { threadsOperations, threadsFields } from './descriptions/ThreadsDescription';
import { kuaishouOperations, kuaishouFields } from './descriptions/KuaishouDescription';
import { ebayOperations, ebayFields } from './descriptions/EbayDescription';
import { targetOperations, targetFields } from './descriptions/TargetDescription';
import { homeDepotOperations, homeDepotFields } from './descriptions/HomeDepotDescription';
import { costcoOperations, costcoFields } from './descriptions/CostcoDescription';
import { hebOperations, hebFields } from './descriptions/HebDescription';
import { krogerOperations, krogerFields } from './descriptions/KrogerDescription';
import { publixOperations, publixFields } from './descriptions/PublixDescription';
import { ikeaOperations, ikeaFields } from './descriptions/IkeaDescription';
import { wayfairOperations, wayfairFields } from './descriptions/WayfairDescription';
import { ashleyOperations, ashleyFields } from './descriptions/AshleyDescription';
import {
	maisonsDuMondeOperations,
	maisonsDuMondeFields,
} from './descriptions/MaisonsDuMondeDescription';
import { decathlonOperations, decathlonFields } from './descriptions/DecathlonDescription';
import { specsOperations, specsFields } from './descriptions/SpecsDescription';
import { lowesOperations, lowesFields } from './descriptions/LowesDescription';
import { acehardwareOperations, acehardwareFields } from './descriptions/AcehardwareDescription';
import { tractorsupplyOperations, tractorsupplyFields } from './descriptions/TractorsupplyDescription';
import { michaelsOperations, michaelsFields } from './descriptions/MichaelsDescription';
import { nikeOperations, nikeFields } from './descriptions/NikeDescription';
import { staplesOperations, staplesFields } from './descriptions/StaplesDescription';
import { samsClubOperations, samsClubFields } from './descriptions/SamsClubDescription';
import { bjsOperations, bjsFields } from './descriptions/BjsDescription';
import {
	canadianTireOperations,
	canadianTireFields,
} from './descriptions/CanadianTireDescription';
import { sportchekOperations, sportchekFields } from './descriptions/SportchekDescription';
import { marksOperations, marksFields } from './descriptions/MarksDescription';
import { ronaOperations, ronaFields } from './descriptions/RonaDescription';
import {
	dollarGeneralOperations,
	dollarGeneralFields,
} from './descriptions/DollarGeneralDescription';
import { dollartreeOperations, dollartreeFields } from './descriptions/DollarTreeDescription';
import { discounttireOperations, discounttireFields } from './descriptions/DiscountTireDescription';
import { vevorOperations, vevorFields } from './descriptions/VevorDescription';
import { nellisOperations, nellisFields } from './descriptions/NellisDescription';
import { estatesalesOperations, estatesalesFields } from './descriptions/EstatesalesDescription';
import { bringatrailerOperations, bringatrailerFields } from './descriptions/BringatrailerDescription';
import { sephoraOperations, sephoraFields } from './descriptions/SephoraDescription';
import { ultaOperations, ultaFields } from './descriptions/UltaDescription';
import { dermstoreOperations, dermstoreFields } from './descriptions/DermstoreDescription';
import { bathandbodyworksOperations, bathandbodyworksFields } from './descriptions/BathandbodyworksDescription';
import { spacenkOperations, spacenkFields } from './descriptions/SpacenkDescription';
import { lookfantasticOperations, lookfantasticFields } from './descriptions/LookfantasticDescription';
import { cultbeautyOperations, cultbeautyFields } from './descriptions/CultbeautyDescription';
import { yesstyleOperations, yesstyleFields } from './descriptions/YesstyleDescription';
import { notinoOperations, notinoFields } from './descriptions/NotinoDescription';
import { douglasOperations, douglasFields } from './descriptions/DouglasDescription';
import { bootsOperations, bootsFields } from './descriptions/BootsDescription';
import { aldiOperations, aldiFields } from './descriptions/AldiDescription';
import { instacartOperations, instacartFields } from './descriptions/InstacartDescription';
import { pcexpressOperations, pcexpressFields } from './descriptions/PcexpressDescription';
import { microCenterOperations, microCenterFields } from './descriptions/MicroCenterDescription';
import { walgreensOperations, walgreensFields } from './descriptions/WalgreensDescription';
import { cvsOperations, cvsFields } from './descriptions/CvsDescription';
import { wholeFoodsOperations, wholeFoodsFields } from './descriptions/WholeFoodsDescription';
import {
	harborFreightOperations,
	harborFreightFields,
} from './descriptions/HarborFreightDescription';
import { petsmartOperations, petsmartFields } from './descriptions/PetSmartDescription';
import { petcoOperations, petcoFields } from './descriptions/PetcoDescription';
import { iherbOperations, iherbFields } from './descriptions/IherbDescription';
import { chewyOperations, chewyFields } from './descriptions/ChewyDescription';
import { menardsOperations, menardsFields } from './descriptions/MenardsDescription';
import { nordstromOperations, nordstromFields } from './descriptions/NordstromDescription';
import {
	nordstromRackOperations,
	nordstromRackFields,
} from './descriptions/NordstromRackDescription';
import { bestBuyOperations, bestBuyFields } from './descriptions/BestBuyDescription';
import { tcgplayerOperations, tcgplayerFields } from './descriptions/TcgplayerDescription';
import { nintendoOperations, nintendoFields } from './descriptions/NintendoDescription';
import { hmOperations, hmFields } from './descriptions/HmDescription';
import { zaraOperations, zaraFields } from './descriptions/ZaraDescription';
import { asosOperations, asosFields } from './descriptions/AsosDescription';
import { vintedOperations, vintedFields } from './descriptions/VintedDescription';
import { mercariOperations, mercariFields } from './descriptions/MercariDescription';
import { macysOperations, macysFields } from './descriptions/MacysDescription';
import { saksOperations, saksFields } from './descriptions/SaksDescription';
import { kohlsOperations, kohlsFields } from './descriptions/KohlsDescription';
import { jcpenneyOperations, jcpenneyFields } from './descriptions/JcpenneyDescription';
import { dicksOperations, dicksFields } from './descriptions/DicksDescription';
import { footlockerOperations, footlockerFields } from './descriptions/FootlockerDescription';
import { fanaticsOperations, fanaticsFields } from './descriptions/FanaticsDescription';
import { academyOperations, academyFields } from './descriptions/AcademyDescription';
import { reiOperations, reiFields } from './descriptions/ReiDescription';
import { qvcOperations, qvcFields } from './descriptions/QvcDescription';
import { barnesandnobleOperations, barnesandnobleFields } from './descriptions/BarnesandnobleDescription';
import { thriftbooksOperations, thriftbooksFields } from './descriptions/ThriftbooksDescription';
import { belkOperations, belkFields } from './descriptions/BelkDescription';
import { abercrombieOperations, abercrombieFields } from './descriptions/AbercrombieDescription';
import { llbeanOperations, llbeanFields } from './descriptions/LlbeanDescription';
import { sweetwaterOperations, sweetwaterFields } from './descriptions/SweetwaterDescription';
import { kabumOperations, kabumFields } from './descriptions/KabumDescription';
import { magaluOperations, magaluFields } from './descriptions/MagaluDescription';
import { casasbahiaOperations, casasbahiaFields } from './descriptions/CasasbahiaDescription';
import { buscapeOperations, buscapeFields } from './descriptions/BuscapeDescription';
import { rdsaudeOperations, rdsaudeFields } from './descriptions/RdsaudeDescription';
import { reclameaquiOperations, reclameaquiFields } from './descriptions/ReclameaquiDescription';
import { leroymerlinOperations, leroymerlinFields } from './descriptions/LeroymerlinDescription';
import { naturaOperations, naturaFields } from './descriptions/NaturaDescription';
import { boticarioOperations, boticarioFields } from './descriptions/BoticarioDescription';
import { centauroOperations, centauroFields } from './descriptions/CentauroDescription';
import { enjoeiOperations, enjoeiFields } from './descriptions/EnjoeiDescription';
import { atacadaoOperations, atacadaoFields } from './descriptions/AtacadaoDescription';
import { carrefourbrOperations, carrefourbrFields } from './descriptions/CarrefourbrDescription';
import { terabyteOperations, terabyteFields } from './descriptions/TerabyteDescription';
import { cobasiOperations, cobasiFields } from './descriptions/CobasiDescription';
import { netshoesOperations, netshoesFields } from './descriptions/NetshoesDescription';
import { estantevirtualOperations, estantevirtualFields } from './descriptions/EstantevirtualDescription';
import { ceaOperations, ceaFields } from './descriptions/CeaDescription';
import { rennerOperations, rennerFields } from './descriptions/RennerDescription';
import { pichauOperations, pichauFields } from './descriptions/PichauDescription';
import { dafitiOperations, dafitiFields } from './descriptions/DafitiDescription';
import { riachueloOperations, riachueloFields } from './descriptions/RiachueloDescription';
import { petzOperations, petzFields } from './descriptions/PetzDescription';
import { globalindustrialOperations, globalindustrialFields } from './descriptions/GlobalIndustrialDescription';
import { mscOperations, mscFields } from './descriptions/MscDescription';
import { zoroOperations, zoroFields } from './descriptions/ZoroDescription';
import { bstockOperations, bstockFields } from './descriptions/BstockDescription';
import { mcmasterOperations, mcmasterFields } from './descriptions/McmasterDescription';
import { sallybeautyOperations, sallybeautyFields } from './descriptions/SallybeautyDescription';
import { liquidationOperations, liquidationFields } from './descriptions/LiquidationDescription';
import { fergusonOperations, fergusonFields } from './descriptions/FergusonDescription';
import { supplyhouseOperations, supplyhouseFields } from './descriptions/SupplyhouseDescription';
import { digikeyOperations, digikeyFields } from './descriptions/DigikeyDescription';
import { mouserOperations, mouserFields } from './descriptions/MouserDescription';
import { rscomponentsOperations, rscomponentsFields } from './descriptions/RscomponentsDescription';
import { meijerOperations, meijerFields } from './descriptions/MeijerDescription';
import { williamssonomaOperations, williamssonomaFields } from './descriptions/WilliamssonomaDescription';
import { bedbathbeyondOperations, bedbathbeyondFields } from './descriptions/BedbathbeyondDescription';
import { fashionnovaOperations, fashionnovaFields } from './descriptions/FashionnovaDescription';
import { gapOperations, gapFields } from './descriptions/GapDescription';
import { zapposOperations, zapposFields } from './descriptions/ZapposDescription';
import { argosOperations, argosFields } from './descriptions/ArgosDescription';
import { mediaexpertOperations, mediaexpertFields } from './descriptions/MediaexpertDescription';
import { actionOperations, actionFields } from './descriptions/ActionDescription';
import { hemaOperations, hemaFields } from './descriptions/HemaDescription';
import { autozoneOperations, autozoneFields } from './descriptions/AutozoneDescription';
import { oreillyOperations, oreillyFields } from './descriptions/OreillyDescription';
import { rockautoOperations, rockautoFields } from './descriptions/RockautoDescription';
import { carscomOperations, carscomFields } from './descriptions/CarscomDescription';
import { autotraderOperations, autotraderFields } from './descriptions/AutotraderDescription';
import { cargurusOperations, cargurusFields } from './descriptions/CargurusDescription';
import { carmaxOperations, carmaxFields } from './descriptions/CarmaxDescription';
import { carvanaOperations, carvanaFields } from './descriptions/CarvanaDescription';
import { truecarOperations, truecarFields } from './descriptions/TruecarDescription';
import { edmundsOperations, edmundsFields } from './descriptions/EdmundsDescription';
import { kbbOperations, kbbFields } from './descriptions/KbbDescription';
import { carrefourOperations, carrefourFields } from './descriptions/CarrefourDescription';
import { allegroOperations, allegroFields } from './descriptions/AllegroDescription';
import { bolcomOperations, bolcomFields } from './descriptions/BolcomDescription';
import { uniqloOperations, uniqloFields } from './descriptions/UniqloDescription';
import { depopOperations, depopFields } from './descriptions/DepopDescription';
import { poshmarkOperations, poshmarkFields } from './descriptions/PoshmarkDescription';
import { offerupOperations, offerupFields } from './descriptions/OfferupDescription';
import { thredupOperations, thredupFields } from './descriptions/ThredupDescription';
import { olxOperations, olxFields } from './descriptions/OlxDescription';
import { trendyolOperations, trendyolFields } from './descriptions/TrendyolDescription';
import { zillowOperations, zillowFields } from './descriptions/ZillowDescription';
import { bookingOperations, bookingFields } from './descriptions/BookingDescription';
import { tripadvisorOperations, tripadvisorFields } from './descriptions/TripadvisorDescription';
import { indeedOperations, indeedFields } from './descriptions/IndeedDescription';
import { airbnbOperations, airbnbFields } from './descriptions/AirbnbDescription';
import { vrboOperations, vrboFields } from './descriptions/VrboDescription';
import { expediaOperations, expediaFields } from './descriptions/ExpediaDescription';
import { glassdoorOperations, glassdoorFields } from './descriptions/GlassdoorDescription';
import { yelpOperations, yelpFields } from './descriptions/YelpDescription';
import { appStoreOperations, appStoreFields } from './descriptions/AppStoreDescription';
import { googlePlayOperations, googlePlayFields } from './descriptions/GooglePlayDescription';
import { secOperations, secFields } from './descriptions/SecDescription';
import { redfinOperations, redfinFields } from './descriptions/RedfinDescription';
import { realtorOperations, realtorFields } from './descriptions/RealtorDescription';
import { rightmoveOperations, rightmoveFields } from './descriptions/RightmoveDescription';
import { rentcomOperations, rentcomFields } from './descriptions/RentcomDescription';
import { truliaOperations, truliaFields } from './descriptions/TruliaDescription';
import { streeteasyOperations, streeteasyFields } from './descriptions/StreeteasyDescription';
import { rentcafeOperations, rentcafeFields } from './descriptions/RentcafeDescription';
import { movotoOperations, movotoFields } from './descriptions/MovotoDescription';
import { hotpadsOperations, hotpadsFields } from './descriptions/HotpadsDescription';
import { apartmentlistOperations, apartmentlistFields } from './descriptions/ApartmentlistDescription';
import { compassOperations, compassFields } from './descriptions/CompassDescription';
import { affordablehousingOperations, affordablehousingFields } from './descriptions/AffordablehousingDescription';
import { lennarOperations, lennarFields } from './descriptions/LennarDescription';
import { extraspaceOperations, extraspaceFields } from './descriptions/ExtraspaceDescription';
import { publicstorageOperations, publicstorageFields } from './descriptions/PublicstorageDescription';
import { uhaulOperations, uhaulFields } from './descriptions/UhaulDescription';
import {
	mercadoLibreOperations,
	mercadoLibreFields,
} from './descriptions/MercadoLibreDescription';
import {
	companiesHouseOperations,
	companiesHouseFields,
} from './descriptions/CompaniesHouseDescription';
import { companyOperations, companyFields } from './descriptions/CompanyDescription';
import { g2Operations, g2Fields } from './descriptions/G2Description';
import { capterraOperations, capterraFields } from './descriptions/CapterraDescription';
import { trustpilotOperations, trustpilotFields } from './descriptions/TrustpilotDescription';
import { goodreadsOperations, goodreadsFields } from './descriptions/GoodreadsDescription';
import { neweggOperations, neweggFields } from './descriptions/NeweggDescription';
import { rakutenOperations, rakutenFields } from './descriptions/RakutenDescription';
import {
	chatgptOperations,
	chatgptFields,
	geminiOperations,
	geminiFields,
} from './descriptions/AiChatDescription';
import { googleAdsOperations, googleAdsFields } from './descriptions/GoogleAdsDescription';
import { metaAdsOperations, metaAdsFields } from './descriptions/MetaAdsDescription';
import { extractOperations, extractFields } from './descriptions/ExtractDescription';
import { accountOperations, accountFields } from './descriptions/AccountDescription';
import { batchOperations, batchFields } from './descriptions/BatchDescription';
import { aliexpressOperations, aliexpressFields } from './descriptions/AliExpressDescription';
import { metroOperations, metroFields } from './descriptions/MetroDescription';
import { ankorstoreOperations, ankorstoreFields } from './descriptions/AnkorstoreDescription';
import { veepeeOperations, veepeeFields } from './descriptions/VeepeeDescription';
import { alibabaOperations, alibabaFields } from './descriptions/AlibabaDescription';
import { alibaba1688Operations, alibaba1688Fields } from './descriptions/Alibaba1688Description';
import { mercatoOperations, mercatoFields } from './descriptions/MercatoDescription';
import { colesOperations, colesFields } from './descriptions/ColesDescription';
import { woolworthsOperations, woolworthsFields } from './descriptions/WoolworthsDescription';
import { bunningsOperations, bunningsFields } from './descriptions/BunningsDescription';
import { tescoOperations, tescoFields } from './descriptions/TescoDescription';
import { sainsburysOperations, sainsburysFields } from './descriptions/SainsburysDescription';
import { asdaOperations, asdaFields } from './descriptions/AsdaDescription';
import { marktplaatsOperations, marktplaatsFields } from './descriptions/MarktplaatsDescription';
import { cdiscountOperations, cdiscountFields } from './descriptions/CdiscountDescription';
import { ottoOperations, ottoFields } from './descriptions/OttoDescription';
import { mediamarktOperations, mediamarktFields } from './descriptions/MediamarktDescription';
import { fnacOperations, fnacFields } from './descriptions/FnacDescription';
import { dartyOperations, dartyFields } from './descriptions/DartyDescription';
import { currysOperations, currysFields } from './descriptions/CurrysDescription';
import { pccomponentesOperations, pccomponentesFields } from './descriptions/PccomponentesDescription';
import { albertheijnOperations, albertheijnFields } from './descriptions/AlbertHeijnDescription';
import { jumboOperations, jumboFields } from './descriptions/JumboDescription';
import { jbhifiOperations, jbhifiFields } from './descriptions/JbhifiDescription';
import { elcorteinglesOperations, elcorteinglesFields } from './descriptions/ElCorteInglesDescription';
import { bigwOperations, bigwFields } from './descriptions/BigwDescription';
import { goatOperations, goatFields } from './descriptions/GoatDescription';
import { stockxOperations, stockxFields } from './descriptions/StockxDescription';
import { ssenseOperations, ssenseFields } from './descriptions/SsenseDescription';
import { vestiaireOperations, vestiaireFields } from './descriptions/VestiaireDescription';
import { ebidOperations, ebidFields } from './descriptions/EbidDescription';
import { bonanzaOperations, bonanzaFields } from './descriptions/BonanzaDescription';
import { discogsOperations, discogsFields } from './descriptions/DiscogsDescription';
import { whatnotOperations, whatnotFields } from './descriptions/WhatnotDescription';
import { grailedOperations, grailedFields } from './descriptions/GrailedDescription';
import { curtsyOperations, curtsyFields } from './descriptions/CurtsyDescription';
import { reverbOperations, reverbFields } from './descriptions/ReverbDescription';
import { shopifyOperations, shopifyFields } from './descriptions/ShopifyDescription';
import { hottopicOperations, hottopicFields } from './descriptions/HottopicDescription';
import { spencersOperations, spencersFields } from './descriptions/SpencersDescription';
import { partycityOperations, partycityFields } from './descriptions/PartycityDescription';
import { fivebelowOperations, fivebelowFields } from './descriptions/FivebelowDescription';
import { familydollarOperations, familydollarFields } from './descriptions/FamilydollarDescription';
import { officedepotOperations, officedepotFields } from './descriptions/OfficedepotDescription';
import { quillOperations, quillFields } from './descriptions/QuillDescription';
import { tjmaxxOperations, tjmaxxFields } from './descriptions/TjmaxxDescription';
import { albertsonsOperations, albertsonsFields } from './descriptions/AlbertsonsDescription';
import { skatewarehouseOperations, skatewarehouseFields } from './descriptions/SkatewarehouseDescription';
import { booksamillionOperations, booksamillionFields } from './descriptions/BooksamillionDescription';
import { disneystoreOperations, disneystoreFields } from './descriptions/DisneystoreDescription';
import { buildabearOperations, buildabearFields } from './descriptions/BuildabearDescription';
import { hallmarkOperations, hallmarkFields } from './descriptions/HallmarkDescription';
import {
	entertainmentearthOperations,
	entertainmentearthFields,
} from './descriptions/EntertainmentearthDescription';
import { journeysOperations, journeysFields } from './descriptions/JourneysDescription';
import { pacsunOperations, pacsunFields } from './descriptions/PacsunDescription';
import { rackroomshoesOperations, rackroomshoesFields } from './descriptions/RackroomshoesDescription';
import { scheelsOperations, scheelsFields } from './descriptions/ScheelsDescription';
import { farmandfleetOperations, farmandfleetFields } from './descriptions/FarmandfleetDescription';
import { tackledirectOperations, tackledirectFields } from './descriptions/TackledirectDescription';
import { adidasOperations, adidasFields } from './descriptions/AdidasDescription';
import { coachOperations, coachFields } from './descriptions/CoachDescription';
import { crocsOperations, crocsFields } from './descriptions/CrocsDescription';
import { onrunningOperations, onrunningFields } from './descriptions/OnrunningDescription';
import { underarmourOperations, underarmourFields } from './descriptions/UnderarmourDescription';
import { yetiOperations, yetiFields } from './descriptions/YetiDescription';
import { sharkninjaOperations, sharkninjaFields } from './descriptions/SharkninjaDescription';
import { titleistOperations, titleistFields } from './descriptions/TitleistDescription';
import { taylormadeOperations, taylormadeFields } from './descriptions/TaylormadeDescription';
import { harleydavidsonOperations, harleydavidsonFields } from './descriptions/HarleydavidsonDescription';
import { stoneislandOperations, stoneislandFields } from './descriptions/StoneislandDescription';
import { louisvuittonOperations, louisvuittonFields } from './descriptions/LouisvuittonDescription';
import { supremeOperations, supremeFields } from './descriptions/SupremeDescription';
import { hersheysOperations, hersheysFields } from './descriptions/HersheysDescription';
import { asicsOperations, asicsFields } from './descriptions/AsicsDescription';
import { ilvaOperations, ilvaFields } from './descriptions/IlvaDescription';
import { pokemoncenterOperations, pokemoncenterFields } from './descriptions/PokemoncenterDescription';
import { subitoOperations, subitoFields } from './descriptions/SubitoDescription';
import { wallapopOperations, wallapopFields } from './descriptions/WallapopDescription';
import { victoriassecretOperations, victoriassecretFields } from './descriptions/VictoriassecretDescription';
import { microsoftstoreOperations, microsoftstoreFields } from './descriptions/MicrosoftstoreDescription';
import { playstationdirectOperations, playstationdirectFields } from './descriptions/PlaystationdirectDescription';
import { bhphotoOperations, bhphotoFields } from './descriptions/BhphotoDescription';
import { adoramaOperations, adoramaFields } from './descriptions/AdoramaDescription';
import { dysonOperations, dysonFields } from './descriptions/DysonDescription';
import { lenovoOperations, lenovoFields } from './descriptions/LenovoDescription';
import { msiOperations, msiFields } from './descriptions/MsiDescription';
import { overclockersOperations, overclockersFields } from './descriptions/OverclockersDescription';
import { michaelkorsOperations, michaelkorsFields } from './descriptions/MichaelkorsDescription';
import { jellycatOperations, jellycatFields } from './descriptions/JellycatDescription';
import { americaneagleOperations, americaneagleFields } from './descriptions/AmericaneagleDescription';
import { scanOperations, scanFields } from './descriptions/ScanDescription';
import { lgOperations, lgFields } from './descriptions/LgDescription';
import { lululemonOperations, lululemonFields } from './descriptions/LululemonDescription';
import { wootOperations, wootFields } from './descriptions/WootDescription';
import { uggOperations, uggFields } from './descriptions/UggDescription';
import { revolveOperations, revolveFields } from './descriptions/RevolveDescription';
import { asusOperations, asusFields } from './descriptions/AsusDescription';
import { dellOperations, dellFields } from './descriptions/DellDescription';
import { corsairOperations, corsairFields } from './descriptions/CorsairDescription';
import { canadacomputersOperations, canadacomputersFields } from './descriptions/CanadacomputersDescription';
import { ubiquitiOperations, ubiquitiFields } from './descriptions/UbiquitiDescription';
import { sparkfunOperations, sparkfunFields } from './descriptions/SparkfunDescription';
import { pishopOperations, pishopFields } from './descriptions/PishopDescription';
import { hpstoreOperations, hpstoreFields } from './descriptions/HpstoreDescription';
import { verizonOperations, verizonFields } from './descriptions/VerizonDescription';
import { canonOperations, canonFields } from './descriptions/CanonDescription';
import { brotherOperations, brotherFields } from './descriptions/BrotherDescription';
import { antonlineOperations, antonlineFields } from './descriptions/AntonlineDescription';
import { canakitOperations, canakitFields } from './descriptions/CanakitDescription';
import { samsungOperations, samsungFields } from './descriptions/SamsungDescription';
import { razerOperations, razerFields } from './descriptions/RazerDescription';
import { onbuyOperations, onbuyFields } from './descriptions/OnbuyDescription';
import { waterstonesOperations, waterstonesFields } from './descriptions/WaterstonesDescription';
import { theworksOperations, theworksFields } from './descriptions/TheworksDescription';
import { vidaxlOperations, vidaxlFields } from './descriptions/VidaxlDescription';
import { hmvOperations, hmvFields } from './descriptions/HmvDescription';
import { costwayOperations, costwayFields } from './descriptions/CostwayDescription';
import { overstockOperations, overstockFields } from './descriptions/OverstockDescription';
import { kleinanzeigenOperations, kleinanzeigenFields } from './descriptions/KleinanzeigenDescription';
import { traderaOperations, traderaFields } from './descriptions/TraderaDescription';
import { dhgateOperations, dhgateFields } from './descriptions/DhgateDescription';
import { londondrugsOperations, londondrugsFields } from './descriptions/LondondrugsDescription';
import { trademeOperations, trademeFields } from './descriptions/TrademeDescription';
import { shoppersdrugmartOperations, shoppersdrugmartFields } from './descriptions/ShoppersdrugmartDescription';
import { similarwebOperations, similarwebFields } from './descriptions/SimilarwebDescription';
import { shopeeOperations, shopeeFields } from './descriptions/ShopeeDescription';
import { douyinOperations, douyinFields } from './descriptions/DouyinDescription';
import { etsyOperations, etsyFields } from './descriptions/EtsyDescription';
import { facebookOperations, facebookFields } from './descriptions/FacebookDescription';
import { githubOperations, githubFields } from './descriptions/GitHubDescription';
import { legistarOperations, legistarFields } from './descriptions/LegistarDescription';
import { pinterestOperations, pinterestFields } from './descriptions/PinterestDescription';
import { twitchOperations, twitchFields } from './descriptions/TwitchDescription';
import { weiboOperations, weiboFields } from './descriptions/WeiboDescription';
import { adsIntelOperations, adsIntelFields } from './descriptions/AdsIntelDescription';
import { behanceOperations, behanceFields } from './descriptions/BehanceDescription';
import { blueskyOperations, blueskyFields } from './descriptions/BlueskyDescription';
import { deviantartOperations, deviantartFields } from './descriptions/DeviantArtDescription';
import { discordOperations, discordFields } from './descriptions/DiscordDescription';
import { discourseOperations, discourseFields } from './descriptions/DiscourseDescription';
import { doubanOperations, doubanFields } from './descriptions/DoubanDescription';
import { dribbbleOperations, dribbbleFields } from './descriptions/DribbbleDescription';
import { gabOperations, gabFields } from './descriptions/GabDescription';
import { hackernewsOperations, hackernewsFields } from './descriptions/HackerNewsDescription';
import { juejinOperations, juejinFields } from './descriptions/JuejinDescription';
import { lemmyOperations, lemmyFields } from './descriptions/LemmyDescription';
import { lobstersOperations, lobstersFields } from './descriptions/LobstersDescription';
import { lowendtalkOperations, lowendtalkFields } from './descriptions/LowEndTalkDescription';
import { mastodonOperations, mastodonFields } from './descriptions/MastodonDescription';
import { mediumOperations, mediumFields } from './descriptions/MediumDescription';
import { nextdoorOperations, nextdoorFields } from './descriptions/NextdoorDescription';
import { nodeseekOperations, nodeseekFields } from './descriptions/NodeSeekDescription';
import { patreonOperations, patreonFields } from './descriptions/PatreonDescription';
import { producthuntOperations, producthuntFields } from './descriptions/ProductHuntDescription';
import { pttOperations, pttFields } from './descriptions/PttDescription';
import { snapchatOperations, snapchatFields } from './descriptions/SnapchatDescription';
import { sspaiOperations, sspaiFields } from './descriptions/SspaiDescription';
import { stackoverflowOperations, stackoverflowFields } from './descriptions/StackOverflowDescription';
import { substackOperations, substackFields } from './descriptions/SubstackDescription';
import { telegramOperations, telegramFields } from './descriptions/TelegramDescription';
import { toutiaoOperations, toutiaoFields } from './descriptions/ToutiaoDescription';
import { truthsocialOperations, truthsocialFields } from './descriptions/TruthSocialDescription';
import { tumblrOperations, tumblrFields } from './descriptions/TumblrDescription';
import { v2exOperations, v2exFields } from './descriptions/V2exDescription';
import { vkOperations, vkFields } from './descriptions/VkDescription';
import { wechatOperations, wechatFields } from './descriptions/WechatDescription';
import { wechatChannelsOperations, wechatChannelsFields } from './descriptions/WechatChannelsDescription';
import { xiaohongshuOperations, xiaohongshuFields } from './descriptions/XiaohongshuDescription';
import { zhihuOperations, zhihuFields } from './descriptions/ZhihuDescription';
import { temuOperations, temuFields } from './descriptions/TemuDescription';
import { usStoresOperations, usStoresFields } from './descriptions/UsStoresDescription';
import { foodDeliveryOperations, foodDeliveryFields } from './descriptions/FoodDeliveryDescription';
import { talabatOperations, talabatFields } from './descriptions/TalabatDescription';
import { NODE_PACKAGE_VERSION } from './version';

export class Scavio implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Scavio',
		name: 'scavio',
		icon: { light: 'file:scavio.svg', dark: 'file:scavio.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{ $parameter["operation"] + ": " + $parameter["resource"] }}',
		description:
			'Real-time structured data from Google, ChatGPT, Gemini, Amazon, Walmart, eBay, Shopee, Temu, World Market, Skechers, Pandora, Bose, Lands\' End, Neiman Marcus, Ralph Lauren, Columbia Sportswear, Boot Barn, Sportsman\'s Warehouse, Target, Home Depot, Costco, HEB, Kroger, Publix, IKEA, ILVA, Wayfair, Ashley Furniture, Maisons du Monde, Williams-Sonoma, Pottery Barn, West Elm, Decathlon, Spec\'s, Lowe\'s, Ace Hardware, Tractor Supply, Michaels, Nike, Staples, Sam\'s Club, BJ\'s Wholesale Club, Canadian Tire, SportChek, Mark\'s, RONA, Dollar General, Dollar Tree, Discount Tire, Vevor, Nellis Auction, EstateSales.net, Bring a Trailer, Sephora, Ulta Beauty, Dermstore, Bath & Body Works, Space NK, Lookfantastic, Cult Beauty, YesStyle, Notino, Douglas, Boots, ALDI, Micro Center, Walgreens, CVS, Whole Foods Market, Harbor Freight, AutoZone, O\'Reilly Auto Parts, RockAuto, Cars.com, Autotrader, CarGurus, CarMax, Carvana, TrueCar, Edmunds, Kelley Blue Book, Instacart, PC Express, PetSmart, Petco, iHerb, Chewy, Menards, Nordstrom, Nordstrom Rack, Best Buy, Newegg, TCGplayer, Nintendo eShop, H&M, Zara, Uniqlo, ASOS, Fashion Nova, Gap, Old Navy, Banana Republic, Athleta, Zappos, 6pm, Vinted, Mercari, Depop, Poshmark, OfferUp, thredUP, Macy\'s, Saks Fifth Avenue, Kohl\'s, JCPenney, Dick\'s Sporting Goods, Foot Locker, Fanatics, Academy Sports + Outdoors, REI, Argos, Media Expert, Action, HEMA, Carrefour, Allegro, bol.com, OLX, Trendyol, Mercado Libre, Rakuten, QVC, HSN, Barnes & Noble, ThriftBooks, Belk, Abercrombie & Fitch, Hollister, L.L.Bean, Sweetwater, Bed Bath & Beyond, KaBuM!, Magazine Luiza, Casas Bahia, Extra, Ponto, Buscape, Zoom, Drogasil, Droga Raia, Reclame Aqui, Leroy Merlin, Natura, O Boticario, Eudora, Centauro, Enjoei, Atacadao, Carrefour Brasil, Terabyteshop, Cobasi, Netshoes, Estante Virtual, C&A Brasil, Lojas Renner, Pichau, Dafiti, Riachuelo, Petz, Global Industrial, MSC Industrial Supply, Zoro, B-Stock, McMaster-Carr, Sally Beauty, CosmoProf, Liquidation.com, Ferguson, SupplyHouse.com, DigiKey, Mouser Electronics, RS Components, Meijer, METRO / Makro, Ankorstore, Veepee, Alibaba.com, 1688.com, Mercato, Coles, Woolworths Australia, Bunnings, Tesco, Sainsbury\'s, Asda, Marktplaats, 2dehands, 2ememain, Cdiscount, OTTO, MediaMarkt, Saturn, MediaWorld, Fnac, Darty, Currys, PcComponentes, Albert Heijn, Jumbo Supermarkten, JB Hi-Fi, El Corte Ingles, Big W, GOAT, StockX, SSENSE, Vestiaire Collective, eBid, Bonanza, Discogs, Whatnot, Grailed, Curtsy, Reverb, Shopify stores, Hot Topic, BoxLunch, Spencer\'s, Spirit Halloween, Party City, Five Below, Family Dollar, Office Depot, Quill, T.J. Maxx, Albertsons, Safeway, Vons, Jewel-Osco, ACME Markets, Shaw\'s, Skate Warehouse, Books-A-Million, Disney Store, Build-A-Bear, Hallmark, Entertainment Earth, Journeys, PacSun, Rack Room Shoes, Scheels, Blain\'s Farm & Fleet, TackleDirect, adidas, Coach, Kate Spade Outlet, Crocs, On (on.com), Under Armour, YETI, SharkNinja, Titleist, TaylorMade, Harley-Davidson, Stone Island, Louis Vuitton, Supreme, Hershey\'s Store, ASICS, Pokemon Center, Subito.it, Wallapop, Victoria\'s Secret, PINK, Microsoft Store, PlayStation Direct, B&H Photo, Adorama, Dyson, Lenovo, MSI Store, Overclockers UK, Michael Kors, Jellycat, American Eagle, Aerie, Scan (scan.co.uk), LG, lululemon, Woot, UGG, Revolve, ASUS, Dell, Corsair, Canada Computers, Ubiquiti Store, SparkFun, PiShop, HP Store, Verizon, Canon USA Store, Brother USA Store, ANTOnline, CanaKit, Samsung US Store, Razer Store, OnBuy, Waterstones, The Works, vidaXL, HMV, Costway, Overstock, Kleinanzeigen, Tradera, DHgate, London Drugs, Trade Me, Shoppers Drug Mart, Similarweb, YouTube, Reddit, TikTok, Instagram, X, LinkedIn, Facebook, Pinterest, Threads, Kuaishou, Douyin, Weibo, Twitch, GitHub, Etsy, AliExpress, Zillow, Redfin, Realtor.com, Rightmove, Rent.com, Trulia, StreetEasy, RentCafe, Movoto, HotPads, Apartment List, Compass, AffordableHousing.com, Lennar, Extra Space Storage, Public Storage, U-Haul, Booking.com, Airbnb, Vrbo, Expedia, Tripadvisor, Yelp, DoorDash, Uber Eats, Talabat, Indeed, Glassdoor, the App Store, Google Play, SEC EDGAR, Companies House, Legistar, company websites (contact and owner enrichment), G2, Capterra, Trustpilot, Goodreads, ad libraries, and any URL',
		defaults: { name: 'Scavio' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [{ name: 'scavioApi', required: true }],
		requestDefaults: {
			baseURL: 'https://api.scavio.dev',
			headers: {
				'Content-Type': 'application/json',
				Accept: 'application/json',
				'User-Agent': `n8n-nodes-scavio/${NODE_PACKAGE_VERSION}`,
				'X-Client-Source': 'n8n-nodes-scavio',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: '1688.com', value: 'alibaba1688' },
					{ name: 'Abercrombie & Fitch', value: 'abercrombie' },
					// Academy Sports + Outdoors, Argos, ASOS and CVS are retailers' brand names, not plural
					// nouns, and their values are frozen once saved in user workflows. The rule reports only
					// the first plural-looking option in this list, so the disable lives here.
					// eslint-disable-next-line n8n-nodes-base/node-param-resource-with-plural-option
					{ name: 'Academy Sports + Outdoors', value: 'academy' },
					{ name: 'Account', value: 'account' },
					{ name: 'Ace Hardware', value: 'acehardware' },
					{ name: 'Action', value: 'action' },
					{ name: 'Adidas', value: 'adidas' },
					{ name: 'Adorama', value: 'adorama' },
					{ name: 'Ads Intel (Cross-Platform)', value: 'adsIntel' },
					{ name: 'AffordableHousing.com', value: 'affordablehousing' },
					{ name: 'Airbnb', value: 'airbnb' },
					{ name: 'Albert Heijn', value: 'albertheijn' },
					{ name: 'Albertsons (Safeway, Vons, Jewel-Osco and More)', value: 'albertsons' },
					{ name: 'ALDI', value: 'aldi' },
					{ name: 'Alibaba.com', value: 'alibaba' },
					{ name: 'AliExpress', value: 'aliexpress' },
					{ name: 'Allegro', value: 'allegro' },
					{ name: 'Amazon', value: 'amazon' },
					{ name: 'American Eagle & Aerie', value: 'americaneagle' },
					{ name: 'Ankorstore', value: 'ankorstore' },
					{ name: 'ANTOnline', value: 'antonline' },
					{ name: 'Apartment List', value: 'apartmentlist' },
					{ name: 'Apple App Store', value: 'appStore' },
					{ name: 'Argos', value: 'argos' },
					{ name: 'Asda', value: 'asda' },
					{ name: 'Ashley Furniture', value: 'ashley' },
					{ name: 'ASICS', value: 'asics' },
					{ name: 'ASOS', value: 'asos' },
					{ name: 'ASUS', value: 'asus' },
					{ name: 'Atacadao', value: 'atacadao' },
					{ name: 'Autotrader', value: 'autotrader' },
					{ name: 'AutoZone', value: 'autozone' },
					{ name: 'B-Stock', value: 'bstock' },
					{ name: 'B&H Photo', value: 'bhphoto' },
					{ name: 'Barnes & Noble', value: 'barnesandnoble' },
					{ name: 'Batch API (Any Endpoint)', value: 'batch' },
					{ name: 'Bath & Body Works', value: 'bathandbodyworks' },
					{ name: 'Bed Bath & Beyond', value: 'bedbathbeyond' },
					{ name: 'Behance', value: 'behance' },
					{ name: 'Belk', value: 'belk' },
					{ name: 'Best Buy', value: 'bestBuy' },
					{ name: 'Big W', value: 'bigw' },
					{ name: "BJ's Wholesale Club", value: 'bjs' },
					{ name: "Blain's Farm & Fleet", value: 'farmandfleet' },
					{ name: 'Bluesky', value: 'bluesky' },
					{ name: 'bol.com', value: 'bolcom' },
					{ name: 'Bonanza', value: 'bonanza' },
					{ name: 'Booking.com', value: 'booking' },
					{ name: 'Books-A-Million', value: 'booksamillion' },
					{ name: 'Boot Barn', value: 'bootbarn' },
					{ name: 'Boots', value: 'boots' },
					{ name: 'Bose', value: 'bose' },
					{ name: 'Bring a Trailer', value: 'bringatrailer' },
					{ name: 'Brother USA Store', value: 'brother' },
					{ name: 'Build-A-Bear', value: 'buildabear' },
					{ name: 'Bunnings', value: 'bunnings' },
					{ name: 'Buscape + Zoom', value: 'buscape' },
					{ name: 'C&A Brasil', value: 'cea' },
					{ name: 'Canada Computers', value: 'canadacomputers' },
					{ name: 'Canadian Tire', value: 'canadianTire' },
					{ name: 'CanaKit', value: 'canakit' },
					{ name: 'Canon USA Store', value: 'canon' },
					{ name: 'Capterra (Software Reviews)', value: 'capterra' },
					{ name: 'CarGurus', value: 'cargurus' },
					{ name: 'CarMax', value: 'carmax' },
					{ name: 'Carrefour', value: 'carrefour' },
					{ name: 'Carrefour Brasil', value: 'carrefourbr' },
					{ name: 'Cars.com', value: 'carscom' },
					{ name: 'Carvana', value: 'carvana' },
					{ name: 'Casas Bahia', value: 'casasbahia' },
					{ name: 'Cdiscount', value: 'cdiscount' },
					{ name: 'Centauro', value: 'centauro' },
					{ name: 'ChatGPT', value: 'chatgpt' },
					{ name: 'Chewy', value: 'chewy' },
					{ name: 'Coach', value: 'coach' },
					{ name: 'Cobasi', value: 'cobasi' },
					{ name: 'Coles', value: 'coles' },
					{ name: 'Columbia', value: 'columbia' },
					{ name: 'Companies House (UK)', value: 'companiesHouse' },
					{ name: 'Company (Enrich)', value: 'company' },
					{ name: 'Compass', value: 'compass' },
					{ name: 'Corsair', value: 'corsair' },
					{ name: 'Costco', value: 'costco' },
					{ name: 'Costway', value: 'costway' },
					{ name: 'Crocs', value: 'crocs' },
					{ name: 'Cult Beauty', value: 'cultbeauty' },
					{ name: 'Currys', value: 'currys' },
					{ name: 'Curtsy', value: 'curtsy' },
					{ name: 'CVS', value: 'cvs' },
					{ name: 'Dafiti', value: 'dafiti' },
					{ name: 'Darty', value: 'darty' },
					{ name: 'Decathlon', value: 'decathlon' },
					{ name: 'Dell', value: 'dell' },
					{ name: 'Depop', value: 'depop' },
					{ name: 'Dermstore', value: 'dermstore' },
					{ name: 'DeviantArt', value: 'deviantart' },
					{ name: 'DHgate', value: 'dhgate' },
					{ name: "Dick's Sporting Goods", value: 'dicks' },
					{ name: 'DigiKey', value: 'digikey' },
					{ name: 'Discogs', value: 'discogs' },
					{ name: 'Discord', value: 'discord' },
					{ name: 'Discount Tire', value: 'discounttire' },
					{ name: 'Discourse', value: 'discourse' },
					{ name: 'Disney Store', value: 'disneystore' },
					{ name: 'Dollar General', value: 'dollarGeneral' },
					{ name: 'Dollar Tree', value: 'dollartree' },
					{ name: 'DoorDash', value: 'doordash' },
					{ name: 'Douban', value: 'douban' },
					{ name: 'Douglas', value: 'douglas' },
					{ name: 'Douyin (China)', value: 'douyin' },
					{ name: 'Dribbble', value: 'dribbble' },
					{ name: 'Drogasil + Droga Raia', value: 'rdsaude' },
					{ name: 'Dyson', value: 'dyson' },
					{ name: 'eBay', value: 'ebay' },
					{ name: 'eBid', value: 'ebid' },
					{ name: 'Edmunds', value: 'edmunds' },
					{ name: 'El Corte Ingles', value: 'elcorteingles' },
					{ name: 'Enjoei', value: 'enjoei' },
					{ name: 'Entertainment Earth', value: 'entertainmentearth' },
					{ name: 'Estante Virtual', value: 'estantevirtual' },
					{ name: 'EstateSales.net', value: 'estatesales' },
					{ name: 'Etsy', value: 'etsy' },
					{ name: 'Expedia', value: 'expedia' },
					{ name: 'Extra Space Storage', value: 'extraspace' },
					{ name: 'Extract (Any URL)', value: 'extract' },
					{ name: 'Facebook', value: 'facebook' },
					{ name: 'Family Dollar', value: 'familydollar' },
					{ name: 'Fanatics', value: 'fanatics' },
					{ name: 'Fashion Nova', value: 'fashionnova' },
					{ name: 'Ferguson', value: 'ferguson' },
					{ name: 'Five Below', value: 'fivebelow' },
					{ name: 'Fnac', value: 'fnac' },
					{ name: 'Foot Locker', value: 'footlocker' },
					{ name: 'G2 (Software Reviews)', value: 'g2' },
					{ name: 'Gab', value: 'gab' },
					{ name: 'Gap Inc.', value: 'gap' },
					{ name: 'Gemini', value: 'gemini' },
					{ name: 'GitHub', value: 'github' },
					{ name: 'Glassdoor', value: 'glassdoor' },
					{ name: 'Global Industrial', value: 'globalindustrial' },
					{ name: 'GOAT', value: 'goat' },
					{ name: 'Goodreads', value: 'goodreads' },
					{ name: 'Google', value: 'google' },
					{ name: 'Google Ads Transparency', value: 'googleAds' },
					{ name: 'Google Play', value: 'googlePlay' },
					{ name: 'Grailed', value: 'grailed' },
					{ name: 'H&M', value: 'hm' },
					{ name: 'Hacker News', value: 'hackernews' },
					{ name: 'Hallmark', value: 'hallmark' },
					{ name: 'Harbor Freight', value: 'harborFreight' },
					{ name: 'Harley-Davidson', value: 'harleydavidson' },
					{ name: 'HEB', value: 'heb' },
					{ name: 'HEMA', value: 'hema' },
					{ name: 'Hershey\'s Store', value: 'hersheys' },
					{ name: 'HMV', value: 'hmv' },
					{ name: 'Home Depot', value: 'homeDepot' },
					{ name: 'Hot Topic', value: 'hottopic' },
					{ name: 'HotPads', value: 'hotpads' },
					{ name: 'HP Store', value: 'hpstore' },
					{ name: 'iHerb', value: 'iherb' },
					{ name: 'IKEA', value: 'ikea' },
					{ name: 'ILVA', value: 'ilva' },
					{ name: 'Indeed', value: 'indeed' },
					{ name: 'Instacart', value: 'instacart' },
					{ name: 'Instagram', value: 'instagram' },
					{ name: 'JB Hi-Fi', value: 'jbhifi' },
					{ name: 'JCPenney', value: 'jcpenney' },
					{ name: 'Jellycat', value: 'jellycat' },
					{ name: 'Journeys', value: 'journeys' },
					{ name: 'Juejin', value: 'juejin' },
					{ name: 'Jumbo Supermarkten', value: 'jumbo' },
					{ name: 'KaBuM!', value: 'kabum' },
					{ name: 'Kelley Blue Book', value: 'kbb' },
					{ name: 'Kleinanzeigen', value: 'kleinanzeigen' },
					{ name: "Kohl's", value: 'kohls' },
					{ name: 'Kroger', value: 'kroger' },
					{ name: 'Kuaishou (China)', value: 'kuaishou' },
					{ name: 'L.L.Bean', value: 'llbean' },
					{ name: "Lands' End", value: 'landsend' },
					{ name: 'Legistar (Municipal)', value: 'legistar' },
					{ name: 'Lemmy', value: 'lemmy' },
					{ name: 'Lennar', value: 'lennar' },
					{ name: 'Lenovo', value: 'lenovo' },
					{ name: 'Leroy Merlin', value: 'leroymerlin' },
					{ name: 'LG', value: 'lg' },
					{ name: 'LinkedIn', value: 'linkedin' },
					{ name: 'Liquidation.com', value: 'liquidation' },
					{ name: 'Lobsters', value: 'lobsters' },
					// Lowe's is the retailer's brand name, not a plural noun, and `lowes` is
					// frozen once saved in user workflows.
					{ name: 'Lojas Renner', value: 'renner' },
					{ name: 'London Drugs', value: 'londondrugs' },
					{ name: 'Lookfantastic', value: 'lookfantastic' },
					{ name: 'Louis Vuitton', value: 'louisvuitton' },
					{ name: "Lowe's", value: 'lowes' },
					{ name: 'LowEndTalk', value: 'lowendtalk' },
					// lululemon writes its name in lowercase; title case would misspell it.
					// eslint-disable-next-line n8n-nodes-base/node-param-display-name-miscased
					{ name: 'lululemon', value: 'lululemon' },
					// Macy's is the retailer's brand name; `macys` is frozen once saved in user
					// workflows.
					{ name: "Macy's", value: 'macys' },
					{ name: 'Magazine Luiza (Magalu)', value: 'magalu' },
					// Maisons du Monde is the retailer's brand name; title case would misspell it.
					// eslint-disable-next-line n8n-nodes-base/node-param-display-name-miscased
					{ name: 'Maisons du Monde', value: 'maisonsDuMonde' },
					// Mark's is the retailer's brand name; `marks` is frozen once saved in user workflows.
					{ name: "Mark's", value: 'marks' },
					{ name: 'Marktplaats', value: 'marktplaats' },
					{ name: 'Mastodon', value: 'mastodon' },
					{ name: 'McMaster-Carr', value: 'mcmaster' },
					{ name: 'Media Expert', value: 'mediaexpert' },
					{ name: 'MediaMarkt', value: 'mediamarkt' },
					{ name: 'Medium', value: 'medium' },
					{ name: 'Meijer', value: 'meijer' },
					// Menards is the retailer's brand name, not a plural noun, and `menards` is
					// frozen once saved in user workflows.
					{ name: 'Menards', value: 'menards' },
					{ name: 'Mercado Libre', value: 'mercadoLibre' },
					{ name: 'Mercari', value: 'mercari' },
					{ name: 'Mercato', value: 'mercato' },
					{ name: 'Meta Ad Library', value: 'metaAds' },
					{ name: 'METRO / Makro', value: 'metro' },
					{ name: 'Michael Kors', value: 'michaelkors' },
					{ name: 'Michaels', value: 'michaels' },
					{ name: 'Micro Center', value: 'microCenter' },
					{ name: 'Microsoft Store', value: 'microsoftstore' },
					{ name: 'Mouser Electronics', value: 'mouser' },
					{ name: 'Movoto', value: 'movoto' },
					{ name: 'MSC Industrial Supply', value: 'msc' },
					{ name: 'MSI Store', value: 'msi' },
					{ name: 'Natura', value: 'natura' },
					{ name: 'Neiman Marcus', value: 'neimanmarcus' },
					{ name: 'Nellis Auction', value: 'nellis' },
					{ name: 'Netshoes', value: 'netshoes' },
					{ name: 'Newegg', value: 'newegg' },
					{ name: 'Nextdoor', value: 'nextdoor' },
					{ name: 'Nike', value: 'nike' },
					{ name: 'Nintendo', value: 'nintendo' },
					{ name: 'NodeSeek', value: 'nodeseek' },
					{ name: 'Nordstrom', value: 'nordstrom' },
					{ name: 'Nordstrom Rack', value: 'nordstromRack' },
					{ name: 'Notino', value: 'notino' },
					{ name: 'O Boticario + Eudora', value: 'boticario' },
					{ name: "O'Reilly Auto Parts", value: 'oreilly' },
					{ name: 'OfferUp', value: 'offerup' },
					{ name: 'Office Depot', value: 'officedepot' },
					{ name: 'OLX', value: 'olx' },
					{ name: 'On', value: 'onrunning' },
					{ name: 'OnBuy', value: 'onbuy' },
					{ name: 'OTTO', value: 'otto' },
					{ name: 'Overclockers UK', value: 'overclockers' },
					{ name: 'Overstock', value: 'overstock' },
					{ name: 'PacSun', value: 'pacsun' },
					{ name: 'Pandora', value: 'pandora' },
					{ name: 'Party City', value: 'partycity' },
					{ name: 'Patreon', value: 'patreon' },
					{ name: 'PC Express', value: 'pcexpress' },
					{ name: 'PcComponentes', value: 'pccomponentes' },
					{ name: 'Petco', value: 'petco' },
					{ name: 'PetSmart', value: 'petsmart' },
					{ name: 'Petz', value: 'petz' },
					{ name: 'Pichau', value: 'pichau' },
					{ name: 'Pinterest', value: 'pinterest' },
					{ name: 'PiShop', value: 'pishop' },
					{ name: 'PlayStation Direct', value: 'playstationdirect' },
					{ name: 'Pokemon Center', value: 'pokemoncenter' },
					{ name: 'Poshmark', value: 'poshmark' },
					{ name: 'Product Hunt', value: 'producthunt' },
					{ name: 'PTT', value: 'ptt' },
					{ name: 'Public Storage', value: 'publicstorage' },
					{ name: 'Publix', value: 'publix' },
					{ name: 'Quill', value: 'quill' },
					{ name: 'QVC + HSN', value: 'qvc' },
					{ name: 'Rack Room Shoes', value: 'rackroomshoes' },
					{ name: 'Rakuten', value: 'rakuten' },
					{ name: 'Ralph Lauren', value: 'ralphlauren' },
					{ name: 'Razer Store', value: 'razer' },
					{ name: 'Realtor.com', value: 'realtor' },
					{ name: 'Reclame Aqui', value: 'reclameaqui' },
					{ name: 'Reddit', value: 'reddit' },
					{ name: 'Redfin', value: 'redfin' },
					{ name: 'REI', value: 'rei' },
					{ name: 'Rent.com', value: 'rentcom' },
					{ name: 'RentCafe', value: 'rentcafe' },
					{ name: 'Reverb', value: 'reverb' },
					{ name: 'Revolve', value: 'revolve' },
					{ name: 'Riachuelo', value: 'riachuelo' },
					{ name: 'Rightmove (UK)', value: 'rightmove' },
					{ name: 'RockAuto', value: 'rockauto' },
					{ name: 'RONA', value: 'rona' },
					{ name: 'RS Components', value: 'rscomponents' },
					{ name: "Sainsbury's", value: 'sainsburys' },
					{ name: 'Saks Fifth Avenue', value: 'saks' },
					{ name: 'Sally Beauty', value: 'sallybeauty' },
					{ name: "Sam's Club", value: 'samsClub' },
					{ name: 'Samsung US Store', value: 'samsung' },
					{ name: 'Scan (scan.co.uk)', value: 'scan' },
					{ name: 'Scheels', value: 'scheels' },
					{ name: 'SEC EDGAR', value: 'sec' },
					{ name: 'Sephora', value: 'sephora' },
					{ name: 'SharkNinja', value: 'sharkninja' },
					{ name: 'Shopee', value: 'shopee' },
					{ name: 'Shopify Store', value: 'shopify' },
					{ name: 'Shoppers Drug Mart', value: 'shoppersdrugmart' },
					{ name: 'Similarweb', value: 'similarweb' },
					{ name: 'Skate Warehouse', value: 'skatewarehouse' },
					{ name: 'Skechers', value: 'skechers' },
					{ name: 'Snapchat', value: 'snapchat' },
					// Spec's is the retailer's brand name, not a plural noun, and `specs` is
					// frozen once saved in user workflows.
					{ name: 'Space NK', value: 'spacenk' },
					{ name: 'SparkFun', value: 'sparkfun' },
					{ name: "Spec's", value: 'specs' },
					{ name: "Spencer's", value: 'spencers' },
					// SportChek is the retailer's brand name (one word, capital C).
					{ name: 'SportChek', value: 'sportchek' },
					{ name: "Sportsman's Warehouse", value: 'sportsmans' },
					{ name: 'SSENSE', value: 'ssense' },
					{ name: 'SSPAI', value: 'sspai' },
					{ name: 'Stack Overflow', value: 'stackoverflow' },
					// Staples is the retailer's brand name, not a plural noun.
					{ name: 'Staples', value: 'staples' },
					{ name: 'StockX', value: 'stockx' },
					{ name: 'Stone Island', value: 'stoneisland' },
					{ name: 'StreetEasy', value: 'streeteasy' },
					{ name: 'Subito.it', value: 'subito' },
					{ name: 'Substack', value: 'substack' },
					{ name: 'SupplyHouse.com', value: 'supplyhouse' },
					{ name: 'Supreme', value: 'supreme' },
					{ name: 'Sweetwater', value: 'sweetwater' },
					{ name: 'T.J. Maxx', value: 'tjmaxx' },
					{ name: 'TackleDirect', value: 'tackledirect' },
					{ name: 'Talabat', value: 'talabat' },
					{ name: 'Target', value: 'target' },
					{ name: 'TaylorMade', value: 'taylormade' },
					{ name: 'TCGplayer', value: 'tcgplayer' },
					{ name: 'Telegram', value: 'telegram' },
					{ name: 'Temu', value: 'temu' },
					{ name: 'Terabyteshop', value: 'terabyte' },
					{ name: 'Tesco', value: 'tesco' },
					{ name: 'The Works', value: 'theworks' },
					// Threads is Meta's brand name, not a plural noun. Singularizing it to
					// "Thread" would misname the product, and the `threads` value is frozen
					// because it is saved inside user workflows.
					{ name: 'Threads', value: 'threads' },
					{ name: 'thredUP', value: 'thredup' },
					{ name: 'ThriftBooks', value: 'thriftbooks' },
					{ name: 'TikTok', value: 'tiktok' },
					{ name: 'TikTok Shop', value: 'tiktokShop' },
					{ name: 'Titleist', value: 'titleist' },
					{ name: 'Toutiao', value: 'toutiao' },
					{ name: 'Tractor Supply', value: 'tractorsupply' },
					{ name: 'Trade Me', value: 'trademe' },
					{ name: 'Tradera', value: 'tradera' },
					{ name: 'Trendyol', value: 'trendyol' },
					{ name: 'Tripadvisor', value: 'tripadvisor' },
					{ name: 'TrueCar', value: 'truecar' },
					{ name: 'Trulia', value: 'trulia' },
					{ name: 'Trustpilot', value: 'trustpilot' },
					{ name: 'Truth Social', value: 'truthsocial' },
					{ name: 'Tumblr', value: 'tumblr' },
					{ name: 'Twitch', value: 'twitch' },
					{ name: 'U-Haul', value: 'uhaul' },
					{ name: 'Uber Eats', value: 'ubereats' },
					{ name: 'Ubiquiti Store', value: 'ubiquiti' },
					{ name: 'UGG', value: 'ugg' },
					{ name: 'Ulta Beauty', value: 'ulta' },
					{ name: 'Under Armour', value: 'underarmour' },
					{ name: 'Uniqlo', value: 'uniqlo' },
					{ name: 'V2EX', value: 'v2ex' },
					{ name: 'Veepee Marketplace (France)', value: 'veepee' },
					{ name: 'Verizon', value: 'verizon' },
					{ name: 'Vestiaire Collective', value: 'vestiaire' },
					{ name: 'Vevor', value: 'vevor' },
					{ name: "Victoria's Secret", value: 'victoriassecret' },
					{ name: 'vidaXL', value: 'vidaxl' },
					{ name: 'Vinted', value: 'vinted' },
					{ name: 'VK', value: 'vk' },
					{ name: 'Vrbo', value: 'vrbo' },
					{ name: 'Walgreens', value: 'walgreens' },
					{ name: 'Wallapop', value: 'wallapop' },
					{ name: 'Walmart', value: 'walmart' },
					{ name: 'Waterstones', value: 'waterstones' },
					{ name: 'Wayfair', value: 'wayfair' },
					{ name: 'WeChat Channels', value: 'wechatChannels' },
					{ name: 'WeChat Official Accounts', value: 'wechat' },
					{ name: 'Weibo (China)', value: 'weibo' },
					{ name: 'Whatnot', value: 'whatnot' },
					// Whole Foods is the retailer's brand name, not a plural noun, and
					// `wholeFoods` is frozen once saved in user workflows.
					{ name: 'Whole Foods Market', value: 'wholeFoods' },
					{ name: 'Williams-Sonoma', value: 'williamssonoma' },
					{ name: 'Woolworths Australia', value: 'woolworths' },
					{ name: 'Woot', value: 'woot' },
					{ name: 'World Market', value: 'worldmarket' },
					{ name: 'X', value: 'x' },
					{ name: 'Xiaohongshu', value: 'xiaohongshu' },
					{ name: 'Yelp', value: 'yelp' },
					{ name: 'YesStyle', value: 'yesstyle' },
					{ name: 'YETI', value: 'yeti' },
					{ name: 'YouTube', value: 'youtube' },
					{ name: 'Zappos', value: 'zappos' },
					{ name: 'Zara', value: 'zara' },
					{ name: 'Zhihu', value: 'zhihu' },
					{ name: 'Zillow', value: 'zillow' },
					{ name: 'Zoro', value: 'zoro' },
				],
				default: 'google',
			},
			...googleOperations,
			...googleFields,
			...amazonOperations,
			...amazonFields,
			...walmartOperations,
			...walmartFields,
			...ebayOperations,
			...ebayFields,
			...targetOperations,
			...targetFields,
			...homeDepotOperations,
			...homeDepotFields,
			...costcoOperations,
			...costcoFields,
			...hebOperations,
			...hebFields,
			...krogerOperations,
			...krogerFields,
			...publixOperations,
			...publixFields,
			...ikeaOperations,
			...ikeaFields,
			...wayfairOperations,
			...wayfairFields,
			...ashleyOperations,
			...ashleyFields,
			...maisonsDuMondeOperations,
			...maisonsDuMondeFields,
			...williamssonomaOperations,
			...williamssonomaFields,
			...bedbathbeyondOperations,
			...bedbathbeyondFields,
			...decathlonOperations,
			...decathlonFields,
			...specsOperations,
			...specsFields,
			...lowesOperations,
			...lowesFields,
			...acehardwareOperations,
			...acehardwareFields,
			...tractorsupplyOperations,
			...tractorsupplyFields,
			...michaelsOperations,
			...michaelsFields,
			...nikeOperations,
			...nikeFields,
			...staplesOperations,
			...staplesFields,
			...samsClubOperations,
			...samsClubFields,
			...bjsOperations,
			...bjsFields,
			...canadianTireOperations,
			...canadianTireFields,
			...sportchekOperations,
			...sportchekFields,
			...marksOperations,
			...marksFields,
			...ronaOperations,
			...ronaFields,
			...dollarGeneralOperations,
			...dollarGeneralFields,
			...dollartreeOperations,
			...dollartreeFields,
			...discounttireOperations,
			...discounttireFields,
			...vevorOperations,
			...vevorFields,
			...nellisOperations,
			...nellisFields,
			...estatesalesOperations,
			...estatesalesFields,
			...bringatrailerOperations,
			...bringatrailerFields,
			...sephoraOperations,
			...sephoraFields,
			...ultaOperations,
			...ultaFields,
			...dermstoreOperations,
			...dermstoreFields,
			...bathandbodyworksOperations,
			...bathandbodyworksFields,
			...spacenkOperations,
			...spacenkFields,
			...lookfantasticOperations,
			...lookfantasticFields,
			...cultbeautyOperations,
			...cultbeautyFields,
			...yesstyleOperations,
			...yesstyleFields,
			...notinoOperations,
			...notinoFields,
			...douglasOperations,
			...douglasFields,
			...bootsOperations,
			...bootsFields,
			...aldiOperations,
			...aldiFields,
			...instacartOperations,
			...instacartFields,
			...pcexpressOperations,
			...pcexpressFields,
			...microCenterOperations,
			...microCenterFields,
			...walgreensOperations,
			...walgreensFields,
			...cvsOperations,
			...cvsFields,
			...wholeFoodsOperations,
			...wholeFoodsFields,
			...harborFreightOperations,
			...harborFreightFields,
			...autozoneOperations,
			...autozoneFields,
			...oreillyOperations,
			...oreillyFields,
			...rockautoOperations,
			...rockautoFields,
			...carscomOperations,
			...carscomFields,
			...autotraderOperations,
			...autotraderFields,
			...cargurusOperations,
			...cargurusFields,
			...carmaxOperations,
			...carmaxFields,
			...carvanaOperations,
			...carvanaFields,
			...truecarOperations,
			...truecarFields,
			...edmundsOperations,
			...edmundsFields,
			...kbbOperations,
			...kbbFields,
			...petsmartOperations,
			...petsmartFields,
			...petcoOperations,
			...petcoFields,
			...iherbOperations,
			...iherbFields,
			...chewyOperations,
			...chewyFields,
			...menardsOperations,
			...menardsFields,
			...nordstromOperations,
			...nordstromFields,
			...nordstromRackOperations,
			...nordstromRackFields,
			...bestBuyOperations,
			...bestBuyFields,
			...neweggOperations,
			...neweggFields,
			...tcgplayerOperations,
			...tcgplayerFields,
			...nintendoOperations,
			...nintendoFields,
			...hmOperations,
			...hmFields,
			...zaraOperations,
			...zaraFields,
			...asosOperations,
			...asosFields,
			...fashionnovaOperations,
			...fashionnovaFields,
			...gapOperations,
			...gapFields,
			...zapposOperations,
			...zapposFields,
			...vintedOperations,
			...vintedFields,
			...mercariOperations,
			...mercariFields,
			...macysOperations,
			...macysFields,
			...saksOperations,
			...saksFields,
			...kohlsOperations,
			...kohlsFields,
			...jcpenneyOperations,
			...jcpenneyFields,
			...dicksOperations,
			...dicksFields,
			...footlockerOperations,
			...footlockerFields,
			...fanaticsOperations,
			...fanaticsFields,
			...academyOperations,
			...academyFields,
			...reiOperations,
			...reiFields,
			...qvcOperations,
			...qvcFields,
			...barnesandnobleOperations,
			...barnesandnobleFields,
			...thriftbooksOperations,
			...thriftbooksFields,
			...belkOperations,
			...belkFields,
			...abercrombieOperations,
			...abercrombieFields,
			...llbeanOperations,
			...llbeanFields,
			...sweetwaterOperations,
			...sweetwaterFields,
			...kabumOperations,
			...kabumFields,
			...magaluOperations,
			...magaluFields,
			...casasbahiaOperations,
			...casasbahiaFields,
			...buscapeOperations,
			...buscapeFields,
			...rdsaudeOperations,
			...rdsaudeFields,
			...reclameaquiOperations,
			...reclameaquiFields,
			...leroymerlinOperations,
			...leroymerlinFields,
			...naturaOperations,
			...naturaFields,
			...boticarioOperations,
			...boticarioFields,
			...centauroOperations,
			...centauroFields,
			...enjoeiOperations,
			...enjoeiFields,
			...atacadaoOperations,
			...atacadaoFields,
			...carrefourbrOperations,
			...carrefourbrFields,
			...terabyteOperations,
			...terabyteFields,
			...cobasiOperations,
			...cobasiFields,
			...netshoesOperations,
			...netshoesFields,
			...estantevirtualOperations,
			...estantevirtualFields,
			...ceaOperations,
			...ceaFields,
			...rennerOperations,
			...rennerFields,
			...pichauOperations,
			...pichauFields,
			...dafitiOperations,
			...dafitiFields,
			...riachueloOperations,
			...riachueloFields,
			...petzOperations,
			...petzFields,
			...globalindustrialOperations,
			...globalindustrialFields,
			...mscOperations,
			...mscFields,
			...zoroOperations,
			...zoroFields,
			...bstockOperations,
			...bstockFields,
			...mcmasterOperations,
			...mcmasterFields,
			...sallybeautyOperations,
			...sallybeautyFields,
			...liquidationOperations,
			...liquidationFields,
			...fergusonOperations,
			...fergusonFields,
			...supplyhouseOperations,
			...supplyhouseFields,
			...digikeyOperations,
			...digikeyFields,
			...mouserOperations,
			...mouserFields,
			...rscomponentsOperations,
			...rscomponentsFields,
			...meijerOperations,
			...meijerFields,
			...argosOperations,
			...argosFields,
			...mediaexpertOperations,
			...mediaexpertFields,
			...actionOperations,
			...actionFields,
			...hemaOperations,
			...hemaFields,
			...carrefourOperations,
			...carrefourFields,
			...allegroOperations,
			...allegroFields,
			...bolcomOperations,
			...bolcomFields,
			...uniqloOperations,
			...uniqloFields,
			...depopOperations,
			...depopFields,
			...poshmarkOperations,
			...poshmarkFields,
			...offerupOperations,
			...offerupFields,
			...thredupOperations,
			...thredupFields,
			...olxOperations,
			...olxFields,
			...trendyolOperations,
			...trendyolFields,
			...mercadoLibreOperations,
			...mercadoLibreFields,
			...rakutenOperations,
			...rakutenFields,
			...youtubeOperations,
			...youtubeFields,
			...redditOperations,
			...redditFields,
			...tiktokOperations,
			...tiktokFields,
			...tiktokShopOperations,
			...tiktokShopFields,
			...instagramOperations,
			...instagramFields,
			...xOperations,
			...xFields,
			...linkedinOperations,
			...linkedinFields,
			...threadsOperations,
			...threadsFields,
			...kuaishouOperations,
			...kuaishouFields,
			...behanceOperations,
			...behanceFields,
			...blueskyOperations,
			...blueskyFields,
			...deviantartOperations,
			...deviantartFields,
			...discordOperations,
			...discordFields,
			...discourseOperations,
			...discourseFields,
			...doubanOperations,
			...doubanFields,
			...dribbbleOperations,
			...dribbbleFields,
			...gabOperations,
			...gabFields,
			...hackernewsOperations,
			...hackernewsFields,
			...juejinOperations,
			...juejinFields,
			...lemmyOperations,
			...lemmyFields,
			...lobstersOperations,
			...lobstersFields,
			...lowendtalkOperations,
			...lowendtalkFields,
			...mastodonOperations,
			...mastodonFields,
			...mediumOperations,
			...mediumFields,
			...nextdoorOperations,
			...nextdoorFields,
			...nodeseekOperations,
			...nodeseekFields,
			...patreonOperations,
			...patreonFields,
			...producthuntOperations,
			...producthuntFields,
			...pttOperations,
			...pttFields,
			...snapchatOperations,
			...snapchatFields,
			...sspaiOperations,
			...sspaiFields,
			...stackoverflowOperations,
			...stackoverflowFields,
			...substackOperations,
			...substackFields,
			...telegramOperations,
			...telegramFields,
			...toutiaoOperations,
			...toutiaoFields,
			...truthsocialOperations,
			...truthsocialFields,
			...tumblrOperations,
			...tumblrFields,
			...v2exOperations,
			...v2exFields,
			...vkOperations,
			...vkFields,
			...wechatOperations,
			...wechatFields,
			...wechatChannelsOperations,
			...wechatChannelsFields,
			...xiaohongshuOperations,
			...xiaohongshuFields,
			...zhihuOperations,
			...zhihuFields,
			...zillowOperations,
			...zillowFields,
			...redfinOperations,
			...redfinFields,
			...realtorOperations,
			...realtorFields,
			...rightmoveOperations,
			...rightmoveFields,
			...rentcomOperations,
			...rentcomFields,
			...truliaOperations,
			...truliaFields,
			...streeteasyOperations,
			...streeteasyFields,
			...rentcafeOperations,
			...rentcafeFields,
			...movotoOperations,
			...movotoFields,
			...hotpadsOperations,
			...hotpadsFields,
			...apartmentlistOperations,
			...apartmentlistFields,
			...compassOperations,
			...compassFields,
			...affordablehousingOperations,
			...affordablehousingFields,
			...lennarOperations,
			...lennarFields,
			...extraspaceOperations,
			...extraspaceFields,
			...publicstorageOperations,
			...publicstorageFields,
			...uhaulOperations,
			...uhaulFields,
			...bookingOperations,
			...bookingFields,
			...airbnbOperations,
			...airbnbFields,
			...vrboOperations,
			...vrboFields,
			...expediaOperations,
			...expediaFields,
			...tripadvisorOperations,
			...tripadvisorFields,
			...yelpOperations,
			...yelpFields,
			...indeedOperations,
			...indeedFields,
			...glassdoorOperations,
			...glassdoorFields,
			...appStoreOperations,
			...appStoreFields,
			...googlePlayOperations,
			...googlePlayFields,
			...secOperations,
			...secFields,
			...companiesHouseOperations,
			...companiesHouseFields,
			...companyOperations,
			...companyFields,
			...g2Operations,
			...g2Fields,
			...capterraOperations,
			...capterraFields,
			...trustpilotOperations,
			...trustpilotFields,
			...goodreadsOperations,
			...goodreadsFields,
			...chatgptOperations,
			...chatgptFields,
			...geminiOperations,
			...geminiFields,
			...googleAdsOperations,
			...googleAdsFields,
			...metaAdsOperations,
			...metaAdsFields,
			...adsIntelOperations,
			...adsIntelFields,
			...aliexpressOperations,
			...aliexpressFields,
			...metroOperations,
			...metroFields,
			...ankorstoreOperations,
			...ankorstoreFields,
			...veepeeOperations,
			...veepeeFields,
			...alibabaOperations,
			...alibabaFields,
			...alibaba1688Operations,
			...alibaba1688Fields,
			...mercatoOperations,
			...mercatoFields,
			...colesOperations,
			...colesFields,
			...woolworthsOperations,
			...woolworthsFields,
			...bunningsOperations,
			...bunningsFields,
			...tescoOperations,
			...tescoFields,
			...sainsburysOperations,
			...sainsburysFields,
			...asdaOperations,
			...asdaFields,
			...marktplaatsOperations,
			...marktplaatsFields,
			...cdiscountOperations,
			...cdiscountFields,
			...ottoOperations,
			...ottoFields,
			...mediamarktOperations,
			...mediamarktFields,
			...fnacOperations,
			...fnacFields,
			...dartyOperations,
			...dartyFields,
			...currysOperations,
			...currysFields,
			...pccomponentesOperations,
			...pccomponentesFields,
			...albertheijnOperations,
			...albertheijnFields,
			...jumboOperations,
			...jumboFields,
			...jbhifiOperations,
			...jbhifiFields,
			...elcorteinglesOperations,
			...elcorteinglesFields,
			...bigwOperations,
			...bigwFields,
			...goatOperations,
			...goatFields,
			...stockxOperations,
			...stockxFields,
			...ssenseOperations,
			...ssenseFields,
			...vestiaireOperations,
			...vestiaireFields,
			...ebidOperations,
			...ebidFields,
			...bonanzaOperations,
			...bonanzaFields,
			...discogsOperations,
			...discogsFields,
			...whatnotOperations,
			...whatnotFields,
			...grailedOperations,
			...grailedFields,
			...curtsyOperations,
			...curtsyFields,
			...reverbOperations,
			...reverbFields,
			...shopifyOperations,
			...shopifyFields,
			...hottopicOperations,
			...hottopicFields,
			...spencersOperations,
			...spencersFields,
			...partycityOperations,
			...partycityFields,
			...fivebelowOperations,
			...fivebelowFields,
			...familydollarOperations,
			...familydollarFields,
			...officedepotOperations,
			...officedepotFields,
			...quillOperations,
			...quillFields,
			...tjmaxxOperations,
			...tjmaxxFields,
			...albertsonsOperations,
			...albertsonsFields,
			...skatewarehouseOperations,
			...skatewarehouseFields,
			...booksamillionOperations,
			...booksamillionFields,
			...disneystoreOperations,
			...disneystoreFields,
			...buildabearOperations,
			...buildabearFields,
			...hallmarkOperations,
			...hallmarkFields,
			...entertainmentearthOperations,
			...entertainmentearthFields,
			...journeysOperations,
			...journeysFields,
			...pacsunOperations,
			...pacsunFields,
			...rackroomshoesOperations,
			...rackroomshoesFields,
			...scheelsOperations,
			...scheelsFields,
			...farmandfleetOperations,
			...farmandfleetFields,
			...tackledirectOperations,
			...tackledirectFields,
			...adidasOperations,
			...adidasFields,
			...coachOperations,
			...coachFields,
			...crocsOperations,
			...crocsFields,
			...onrunningOperations,
			...onrunningFields,
			...underarmourOperations,
			...underarmourFields,
			...yetiOperations,
			...yetiFields,
			...sharkninjaOperations,
			...sharkninjaFields,
			...titleistOperations,
			...titleistFields,
			...taylormadeOperations,
			...taylormadeFields,
			...harleydavidsonOperations,
			...harleydavidsonFields,
			...stoneislandOperations,
			...stoneislandFields,
			...louisvuittonOperations,
			...louisvuittonFields,
			...supremeOperations,
			...supremeFields,
			...hersheysOperations,
			...hersheysFields,
			...asicsOperations,
			...asicsFields,
			...ilvaOperations,
			...ilvaFields,
			...pokemoncenterOperations,
			...pokemoncenterFields,
			...subitoOperations,
			...subitoFields,
			...wallapopOperations,
			...wallapopFields,
			...victoriassecretOperations,
			...victoriassecretFields,
			...microsoftstoreOperations,
			...microsoftstoreFields,
			...playstationdirectOperations,
			...playstationdirectFields,
			...bhphotoOperations,
			...bhphotoFields,
			...adoramaOperations,
			...adoramaFields,
			...dysonOperations,
			...dysonFields,
			...lenovoOperations,
			...lenovoFields,
			...msiOperations,
			...msiFields,
			...overclockersOperations,
			...overclockersFields,
			...michaelkorsOperations,
			...michaelkorsFields,
			...jellycatOperations,
			...jellycatFields,
			...americaneagleOperations,
			...americaneagleFields,
			...scanOperations,
			...scanFields,
			...lgOperations,
			...lgFields,
			...lululemonOperations,
			...lululemonFields,
			...wootOperations,
			...wootFields,
			...uggOperations,
			...uggFields,
			...revolveOperations,
			...revolveFields,
			...asusOperations,
			...asusFields,
			...dellOperations,
			...dellFields,
			...corsairOperations,
			...corsairFields,
			...canadacomputersOperations,
			...canadacomputersFields,
			...ubiquitiOperations,
			...ubiquitiFields,
			...sparkfunOperations,
			...sparkfunFields,
			...pishopOperations,
			...pishopFields,
			...hpstoreOperations,
			...hpstoreFields,
			...verizonOperations,
			...verizonFields,
			...canonOperations,
			...canonFields,
			...brotherOperations,
			...brotherFields,
			...antonlineOperations,
			...antonlineFields,
			...canakitOperations,
			...canakitFields,
			...samsungOperations,
			...samsungFields,
			...razerOperations,
			...razerFields,
			...onbuyOperations,
			...onbuyFields,
			...waterstonesOperations,
			...waterstonesFields,
			...theworksOperations,
			...theworksFields,
			...vidaxlOperations,
			...vidaxlFields,
			...hmvOperations,
			...hmvFields,
			...costwayOperations,
			...costwayFields,
			...overstockOperations,
			...overstockFields,
			...kleinanzeigenOperations,
			...kleinanzeigenFields,
			...traderaOperations,
			...traderaFields,
			...dhgateOperations,
			...dhgateFields,
			...londondrugsOperations,
			...londondrugsFields,
			...trademeOperations,
			...trademeFields,
			...shoppersdrugmartOperations,
			...shoppersdrugmartFields,
			...similarwebOperations,
			...similarwebFields,
			...shopeeOperations,
			...shopeeFields,
			...temuOperations,
			...temuFields,
			...usStoresOperations,
			...usStoresFields,
			...foodDeliveryOperations,
			...foodDeliveryFields,
			...talabatOperations,
			...talabatFields,
			...douyinOperations,
			...douyinFields,
			...etsyOperations,
			...etsyFields,
			...facebookOperations,
			...facebookFields,
			...githubOperations,
			...githubFields,
			...legistarOperations,
			...legistarFields,
			...pinterestOperations,
			...pinterestFields,
			...twitchOperations,
			...twitchFields,
			...weiboOperations,
			...weiboFields,
			...extractOperations,
			...extractFields,
			...accountOperations,
			...accountFields,
			...batchOperations,
			...batchFields,
		],
	};
}
