"""Verify actual preview HTTP responses, not merely React component markup."""
from urllib.request import urlopen, Request
from urllib.error import HTTPError
from html.parser import HTMLParser
from xml.etree import ElementTree as ET
import os

base=os.getenv("PREVIEW_URL","http://127.0.0.1:4173")
paths=["/","/domestic-cleaning-london","/deep-cleaning-london","/end-of-tenancy-cleaning-london","/airbnb-cleaning-london","/office-cleaning-london","/after-builders-cleaning-london","/cleaners-islington","/cleaners-clapham","/cleaners-ealing","/guides/cleaning-prices-london","/guides/end-of-tenancy-cleaning-checklist"]
class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.h1=0; self.canon=[];self.titles=[];self.descriptions=[];self.robots=[];self.inside=False;self.links=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="h1": self.h1+=1
        if tag=="title": self.titles.append("");self.inside=True
        if tag=="link" and a.get("rel")=="canonical":self.canon.append(a.get("href"))
        if tag=="meta" and a.get("name")=="description":self.descriptions.append(a.get("content",""))
        if tag=="meta" and a.get("name")=="robots":self.robots.append(a.get("content",""))
        if tag=="a":self.links.append(a.get("href",""))
    def handle_endtag(self,tag):
        if tag=="title":self.inside=False
    def handle_data(self,data):
        if self.inside:self.titles[-1]+=data
titles=set()
for path in paths:
    with urlopen(Request(base+path,headers={"User-Agent":"GoodSpotless SEO validation"}),timeout=20) as res:
        assert res.status==200,(path,res.status)
        page=Page();page.feed(res.read().decode())
    assert page.h1==1,(path,"H1",page.h1)
    assert page.canon==["https://goodspotless.uk"+path],(path,"canonical",page.canon)
    assert len(page.titles)==1 and page.titles[0].strip() and page.titles[0] not in titles,(path,"title",page.titles)
    titles.add(page.titles[0])
    assert len(page.descriptions)==1 and page.descriptions[0],(path,"description",page.descriptions)
    if path!="/":
        assert not any("noindex" in x for x in page.robots),(path,"approved public indexing")
        assert any("#quote" in x for x in page.links),(path,"quote link")
    print("PASS",path,page.titles[0],flush=True)
for path in ["/admin"]:
    with urlopen(base+path,timeout=20) as res:
        page=Page();page.feed(res.read().decode())
    assert any("noindex" in x for x in page.robots),(path,"private indexing")
    print("PASS noindex",path,flush=True)
with urlopen(base+"/sitemap.xml",timeout=20) as res:
    xml=ET.fromstring(res.read())
    urls=[x.text for x in xml.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
    assert urls==["https://goodspotless.uk"+path for path in paths],urls
try:
    with urlopen(base+"/this-seo-test-page-must-not-exist",timeout=20) as res:
        raise AssertionError(("missing URL must return 404",res.status))
except HTTPError as e:
    assert e.code==404,e.code
print("PASS missing URL 404 and release sitemap",flush=True)

for path in ["/booking-preview","/customer-account-preview"]:
    try:
        with urlopen(base+path,timeout=20) as res:
            raise AssertionError(("unreleased prototype must be absent",path,res.status))
    except HTTPError as e:
        assert e.code==404,(path,e.code)
    print("PASS unreleased prototype absent",path,flush=True)
