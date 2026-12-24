# AIDLC state: SEO retreat pages preview

Internal note for the preview branch only. Stored under `.github/` (not served by GitHub Pages on this site).

## Intent

Prepare an unpublished SEO preview for santoshretreats.com: dedicated public pages for each 2027 retreat and for custom retreats, accurate JSON-LD, `llms.txt`, and sitemap updates. Salim approved review-only work. Stop before launch (no merge, deploy, DNS, or Search Console).

## Units

| Unit | Deliverable |
|------|-------------|
| U1 | `/retreats/cabarete-surf-yoga-horses/` detail page (facts from live homepage) |
| U2 | `/retreats/zion-bryce-run-hike-reset/` detail page |
| U3 | `/custom-retreats/` detail page (replaces noindex redirect stub) |
| U4 | Homepage retreat card links; custom section links to custom page |
| U5 | JSON-LD: Organization + WebSite + ItemList on home; Event + BreadcrumbList on retreat pages; Service on custom |
| U6 | `/llms.txt` |
| U7 | `sitemap.xml` (new public URLs; `/scout` omitted and unmentioned in public files) |

## Constraints checked

- No invented prices, dates beyond site copy, testimonials, awards, or venues
- No invented Offer availability or validFrom in Event JSON-LD
- Entity: Coach Salim Heyaime LLC; Santosh Retreats DBA
- Contact: hello.santoshretreats@gmail.com
- No em/en dashes in new copy
- Dominican Republic retreat listed first where ordered
- `/scout` remains noindex and not in sitemap

## Verification

| Check | Result |
|-------|--------|
| New pages render desktop | Pass (local Playwright screenshots) |
| New pages render mobile | Pass (390px viewport screenshots) |
| Internal links from homepage cards | Pass (0 broken on local link crawl) |
| No links to removed phone, workforcewellness, Edwards | Pass (grep clean on branch) |
| Live santoshretreats.com unchanged | Pass (retreat URLs 404 on live; sitemap still 3 URLs on main) |
| Attorney pre-launch | Not requested (preview only) |

## Status

**Construction:** complete on branch `cursor/seo-retreat-pages-preview-96d9`.  
**Launch:** stopped (draft PR for Salim review).