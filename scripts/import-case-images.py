"""Import the approved illustrative case images; never extract arbitrary paths."""
from pathlib import Path
from zipfile import ZipFile
from hashlib import sha256
from PIL import Image
from io import BytesIO

archive=Path("goodspotless-case-images-webp.zip")
expected_sha="ca412089f672cb640e53dee624c6d018fcfdc692a86b0191177c08529a238c61"
expected={f"src/assets/cases/{name}-{width}.webp":width for name in ["domestic-cleaning","office-cleaning","end-of-tenancy","after-builders"] for width in [640,1120]}
assert sha256(archive.read_bytes()).hexdigest()==expected_sha,"The uploaded ZIP differs from the reviewed image package."
verified={}
with ZipFile(archive) as z:
    assert len(z.namelist())==8 and set(z.namelist())==set(expected),"Unexpected archive contents"
    for name,width in expected.items():
        info=z.getinfo(name)
        assert info.file_size <= (50000 if width==640 else 110000),(name,info.file_size)
        data=z.read(info)
        with Image.open(BytesIO(data)) as im:
            assert im.format=="WEBP" and im.size==(width,width*3//4),(name,im.size,im.format)
            im.load()
        verified[name]=data
for name,data in verified.items():
    path=Path(name)
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(data)
    print("VERIFIED",name,len(data))
print("Imported eight reviewed illustrative WebP images.")
