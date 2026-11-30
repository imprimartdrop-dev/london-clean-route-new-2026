"""Convert original source images without AI, cropping, or upscaling.
Lossless full-size WebP, plus a smaller mobile hero if useful.
Original PNGs remain in the repository. Only this preview branch is modified.
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageOps
import json

root=Path("src/assets")
route=Path("src/routes/index.tsx")
source=route.read_text()
files=[
 ("6946F2FD-E78D-44E7-B145-4DC10A11E592.png","brandedHero"),
 ("8E99BFF5-8792-42BE-85B0-B9CB3E0A0D99.png","tenancyPhoto"),
 ("0BE17092-01EE-4FD0-8C19-E960D7293714.png","buildersPhoto"),
 ("EA4F9977-3A1E-479D-B3AE-425B62C0D7C8.png","deepPhoto"),
]
report=[]
for filename,var in files:
    p=root/filename
    with Image.open(p) as raw:
        image=ImageOps.exif_transpose(raw).convert("RGBA" if "A" in raw.getbands() or "transparency" in raw.info else "RGB")
        icc=raw.info.get("icc_profile")
        kwargs={"lossless":True,"method":6,"exact":True}
        if icc: kwargs["icc_profile"]=icc
        out=p.with_suffix(".webp")
        image.save(out,format="WEBP",**kwargs)
        with Image.open(out) as actual:
            assert actual.size==image.size
            assert ImageChops.difference(image,actual.convert(image.mode)).getbbox(alpha_only=False) is None, f"Pixel mismatch: {filename}"
        used=out.stat().st_size < p.stat().st_size
        if used:
            source=source.replace("../assets/"+filename,"../assets/"+out.name)
        report.append({"source":filename,"output":out.name,"width":image.width,"height":image.height,"original_bytes":p.stat().st_size,"webp_bytes":out.stat().st_size,"pixel_identical":True,"used":used})
        if var=="brandedHero" and image.width>900:
            mobile=image.copy()
            mobile.thumbnail((900,9000),Image.Resampling.LANCZOS)
            small=out.with_name(out.stem+"-900.webp")
            mobile.save(small,format="WEBP",**kwargs)
            if small.stat().st_size < min(p.stat().st_size,out.stat().st_size):
                if "import brandedHeroMobile " not in source:
                    source='import brandedHeroMobile from "../assets/'+small.name+'";\n'+source
                old='src={brandedHero} fetchPriority="high"'
                if old in source:
                    source=source.replace(old,'src={brandedHero} srcSet={brandedHeroMobile+" '+str(mobile.width)+'w, "+brandedHero+" '+str(image.width)+'w"} sizes="100vw" fetchPriority="high"')
                report.append({"source":filename,"output":small.name,"width":mobile.width,"height":mobile.height,"webp_bytes":small.stat().st_size,"resized_only":True,"used":True})
route.write_text(source)
Path("docs/image-optimization-report.json").write_text(json.dumps(report,indent=2)+"\n")
print(json.dumps(report,indent=2))
