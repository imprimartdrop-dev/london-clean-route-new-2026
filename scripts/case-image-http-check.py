"""Verify all eight approved illustrations as served by the compiled Worker."""
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import urlopen
import os

base=os.getenv("PREVIEW_URL","http://127.0.0.1:4173")
variants={
 "domestic-cleaning": {640:"a074483143801fe02130935d9fd3747cadc869d7a7b61f23d375e4a1039a8398",1120:"023c0ff970818fb43ba0501c18358e99f92cadac902536449b2164c7e9a7b21b"},
 "office-cleaning": {640:"abe2553c57a794b5d06c9835bca818b40ec580c8657a04d4e4e840ea2299b656",1120:"113fd3eaa115b79ba174cc8c39f5fb0609233896575f41bcde150e950d0c874b"},
 "end-of-tenancy": {640:"b851fea43a679e27b00b8b10db2349f416f222098ea7c6d62e3701c0776cb8e2",1120:"1b4796802fdd1ef5300ae7f7fe18b8e59c8f6b9c136017d5595706823f174cb2"},
 "after-builders": {640:"b2594040155c272c0bf525f1ec0703a078278932a5974d85681ec761f91191c9",1120:"de1d879f9b9504ca7e45354b08303f74bb6c511b45d7d31d38e52981330a47ee"},
}
routes={"/":set(variants),"/domestic-cleaning-london":{"domestic-cleaning"},"/office-cleaning-london":{"office-cleaning"},"/end-of-tenancy-cleaning-london":{"end-of-tenancy"},"/after-builders-cleaning-london":{"after-builders"}}
for key, hashes in variants.items():
    for width, digest in hashes.items():
        path=Path(f"src/assets/cases/{key}-{width}.webp")
        assert path.exists(),f"Missing {path}"
        assert sha256(path.read_bytes()).hexdigest()==digest,f"Image altered: {path}"

class Page(HTMLParser):
    def __init__(self):
        super().__init__();self.imgs=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="img" and a.get("alt","").startswith("AI-generated illustrative cleaning comparison:"):
            self.imgs.append(a)

def fetch_image(src,width):
    url=urljoin(base+"/",src)
    assert urlsplit(url).netloc==urlsplit(base).netloc,"Unexpected external image URL"
    with urlopen(url,timeout=15) as r:
        assert r.status==200 and r.headers.get_content_type()=="image/webp",(url,r.status,r.headers.get_content_type())
        data=r.read(110001)
    assert len(data)<=(50000 if width==640 else 110000),(url,len(data))
    assert data[:4]==b"RIFF" and data[8:12]==b"WEBP",url
    return sha256(data).hexdigest()

for route, expected in routes.items():
    with urlopen(base+route,timeout=20) as r:
        page=Page();page.feed(r.read().decode())
    assert len(page.imgs)==len(expected),(route,"illustrations",len(page.imgs))
    found=set()
    for img in page.imgs:
        assert img.get("loading")=="lazy" and img.get("decoding")=="async",(route,img)
        assert img.get("width")=="1120" and img.get("height")=="840",(route,img)
        pairs={int(entry.strip().rsplit(" ",1)[1].removesuffix("w")):entry.strip().rsplit(" ",1)[0] for entry in img["srcset"].split(",")}
        assert set(pairs)=={640,1120} and img.get("src")==pairs[640],(route,pairs)
        hashes={width:fetch_image(src,width) for width,src in pairs.items()}
        matches=[key for key in expected if variants[key]==hashes]
        assert len(matches)==1,(route,hashes)
        found.add(matches[0])
    assert found==expected,(route,found)
    print("PASS case-image HTTP, byte integrity, responsive sizes and lazy loading",route,flush=True)
print("PASS all eight original WebP variants delivered by compiled Worker",flush=True)
