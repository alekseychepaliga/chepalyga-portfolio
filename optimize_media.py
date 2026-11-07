#!/usr/bin/env python3
"""Build-time media optimization. Never shrink a file below 50% of its original size."""
from pathlib import Path
from PIL import Image, ImageOps
import subprocess, tempfile, os, re

ROOT=Path(__file__).resolve().parent
EXCLUDED={"portrait-scroll.mp4"}  # frame-accurate scroll seeking
MIN_RATIO=0.50
converted={}
stats={"before":0,"after":0,"files":0}
media=[p for p in ROOT.rglob("*") if p.is_file() and p.suffix.lower() in {".png",".jpg",".jpeg",".webp",".mp4"} and ".git" not in p.parts]
for p in media:
    original=p.stat().st_size
    stats["before"]+=original
    if original<100_000 or p.name in EXCLUDED:
        stats["after"]+=original
        continue
    result=None
    try:
        if p.suffix.lower() in {".png",".jpg",".jpeg",".webp"}:
            with Image.open(p) as source:
                source.load()
                if getattr(source,"is_animated",False):
                    stats["after"]+=original;continue
                # Do not resize: retain the source resolution, proportions and alpha.
                im=ImageOps.exif_transpose(source).convert("RGBA" if "A" in source.getbands() else "RGB")
                candidate=p.with_name(p.stem+".optimized.webp")
                for quality in (82,88,93,97,100):
                    im.save(candidate,"WEBP",quality=quality,method=6)
                    size=candidate.stat().st_size
                    if original*MIN_RATIO<=size<original:
                        result=candidate;break
                if result is None:
                    candidate.unlink(missing_ok=True)
        elif p.suffix.lower()==".mp4":
            candidate=p.with_name(p.stem+".optimized.mp4")
            # Quality-first H.264; keep frame rate and dimensions unchanged.
            for crf in (22,20,18,16,14):
                command=["ffmpeg","-hide_banner","-loglevel","error","-y","-i",str(p),"-map","0:v:0","-map","0:a?","-c:v","libx264","-preset","medium","-crf",str(crf),"-pix_fmt","yuv420p","-movflags","+faststart","-c:a","aac","-b:a","160k",str(candidate)]
                subprocess.run(command,check=True,timeout=240)
                size=candidate.stat().st_size
                if original*MIN_RATIO<=size<original:
                    result=candidate;break
            if result is None:
                candidate.unlink(missing_ok=True)
        if result:
            size=result.stat().st_size
            if p.suffix.lower()==".mp4":
                os.replace(result,p)
            else:
                final=p.with_suffix(".webp")
                if final.exists() and final != p:
                    result.unlink(missing_ok=True)
                    stats["after"]+=original
                    continue
                os.replace(result,final)
                if final != p:
                    converted[p.name]=final.name
                    p.unlink()
            stats["after"]+=size
            stats["files"]+=1
        else:
            stats["after"]+=original
    except Exception as exc:
        print(f"Skipped {p.name}: {exc}",flush=True)
        if 'candidate' in locals():
            candidate.unlink(missing_ok=True)
        stats["after"]+=original

# Rewrite only filenames for assets actually converted.
if converted:
    for path in ROOT.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in {".html",".css",".js"} or ".git" in path.parts:
            continue
        content=path.read_text(encoding="utf-8")
        updated=content
        for old,new in converted.items():
            updated=updated.replace(old,new).replace(old.replace(" ","%20"),new.replace(" ","%20"))
        if updated!=content:
            path.write_text(updated,encoding="utf-8")
print(f"Optimized {stats['files']} assets; {stats['before']/1048576:.1f} MiB -> {stats['after']/1048576:.1f} MiB (minimum 50% size per asset).",flush=True)
