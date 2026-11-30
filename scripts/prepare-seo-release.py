"""Prepare the SEO release in a clean local checkout, never deploy.
Default is dry-run. --apply is for a reviewed candidate only, and updates
the sitemap and meta tags together. Private pages are never modified.
"""
import argparse
from pathlib import Path
from xml.etree import ElementTree as ET

parser=argparse.ArgumentParser()
parser.add_argument("--apply",action="store_true")
args=parser.parse_args()
candidate=Path("docs/sitemap-release-candidate.xml")
ns={"s":"http://www.sitemaps.org/schemas/sitemap/0.9"}
urls=[el.text for el in ET.parse(candidate).findall("s:url/s:loc",ns)]
expected=["/","/domestic-cleaning-london","/deep-cleaning-london","/end-of-tenancy-cleaning-london","/airbnb-cleaning-london","/office-cleaning-london","/after-builders-cleaning-london","/cleaners-islington","/cleaners-clapham","/cleaners-ealing","/guides/cleaning-prices-london","/guides/end-of-tenancy-cleaning-checklist"]
assert urls==["https://goodspotless.uk"+path for path in expected]
files=[Path("src/routes/"+path[1:]+".tsx") for path in expected[1:7]]
files += [Path("src/components/site/AreaLanding.tsx"),Path("src/components/site/CleaningGuide.tsx")]
changes={}
for file in files:
    text=file.read_text()
    old='content:"noindex, follow"'
    assert text.count(old)==1, f"Unexpected indexing metadata: {file}"
    changes[file]=text.replace(old,'content:"index, follow"')
# Preserve the existing draft checks; adapt them for the explicit release only.
p=Path("src/test/seo-release.test.ts")
s=p.read_text().replace("keeps local pilots out of index until reviewed","allows approved local pages to be indexed").replace('m.content==="noindex, follow"','m.content==="index, follow"')
s=s.replace('excludes private and unapproved routes from public sitemap','includes approved pages and excludes private routes').replace('["/admin","/booking-preview","/customer-account-preview",...keys.map(k=>"/cleaners-"+k),...Object.values(SERVICE_PATHS)]','["/admin","/booking-preview","/customer-account-preview"]').replace('expect(xml).not.toContain("https://goodspotless.uk"+path);','expect(xml).not.toContain("https://goodspotless.uk"+path);\n   for(const path of [...keys.map(k=>"/cleaners-"+k),...Object.values(SERVICE_PATHS)])expect(xml).toContain("https://goodspotless.uk"+path);')
changes[p]=s
p=Path("src/test/seo-rendered-pages.test.tsx")
changes[p]=p.read_text().replace("does not expose unapproved pages in the current sitemap","includes approved pages in the public sitemap").replace('expect(xml).not.toContain("https://goodspotless.uk"+path)','expect(xml).toContain("https://goodspotless.uk"+path)')
p=Path("scripts/seo-http-check.py")
s=p.read_text().replace('assert any("noindex" in x for x in page.robots),(path,"draft indexing")','assert not any("noindex" in x for x in page.robots),(path,"approved public indexing")').replace('assert urls==["https://goodspotless.uk/"],urls','assert urls==["https://goodspotless.uk"+path for path in paths],urls').replace('PASS missing URL 404 and draft sitemap','PASS missing URL 404 and release sitemap')
changes[p]=s
changes[Path("public/sitemap.xml")]=candidate.read_text()
print("Prepared",len(urls),"canonical public URLs; private routes unchanged.")
for p in changes: print("WOULD UPDATE" if not args.apply else "UPDATE",p)
if args.apply:
    for p,s in changes.items():p.write_text(s)
    print("Candidate files updated locally. Run build, unit tests and HTTP checks before any deployment.")
else:
    print("Dry run only. No files changed.")
