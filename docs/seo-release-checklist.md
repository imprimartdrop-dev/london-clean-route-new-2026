# SEO release checklist — GoodSpotless
Use this checklist before promoting the SEO branch to production. Do not release the booking/payment previews as live services.
## Candidate URLs
- https://goodspotless.uk/
- https://goodspotless.uk/domestic-cleaning-london
- https://goodspotless.uk/deep-cleaning-london
- https://goodspotless.uk/end-of-tenancy-cleaning-london
- https://goodspotless.uk/airbnb-cleaning-london
- https://goodspotless.uk/office-cleaning-london
- https://goodspotless.uk/after-builders-cleaning-london
- https://goodspotless.uk/cleaners-islington
- https://goodspotless.uk/cleaners-clapham
- https://goodspotless.uk/cleaners-ealing
- https://goodspotless.uk/guides/cleaning-prices-london
- https://goodspotless.uk/guides/end-of-tenancy-cleaning-checklist
## Required before enabling indexing
- Confirm actual coverage, published rates, service scope and business identity; remove unsupported claims.
- Confirm build and all tests on exact candidate commit, then review staging on mobile.
- Review original photos and optimize delivery without changing their depicted content. Existing build showed hero PNG ~3.6 MB; investigate lossless WebP and responsive sizes, compare quality before adopting.
- Test actual HTTP status, canonical, unique title, description, H1, crawlable links, structured data, redirect from www and missing URL 404. Test source HTML and browser rendered HTML.
- Run PageSpeed Insights on mobile and desktop after staging; aim for LCP <=2.5s, INP <=200ms and CLS <=0.1 at the 75th percentile of real-user data when available. Lab results are not field INP.
- Verify form service preselection and stored enquiries without fake conversions or sending test contacts to real customers.
- Keep booking, account and admin routes noindex and out of sitemap. No private customer data or preview links in sitemap.
- Only after content and technical checks pass, remove draft noindex from approved public pages, add matching canonical URLs to sitemap.xml in the same reviewed commit, and adapt release tests to assert the approved set. Do not remove robots restrictions on private routes.
- Verify live Cloudflare deployment and URLs; submit the production sitemap in verified Search Console, inspect selected URLs, and request indexing as appropriate. No guaranteed indexing/ranking.
- Record GSC baseline, clicks/impressions, query coverage, position, page indexing, conversions by landing page, and customer value. Expand to new locations based on demand and real service coverage. Review content quality before scaling.
## Useful official tools
https://search.google.com/search-console
https://pagespeed.web.dev/
https://search.google.com/test/rich-results
https://validator.schema.org/
https://developers.google.com/search/docs/appearance/structured-data/organization
https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
