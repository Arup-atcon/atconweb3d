#!/bin/sh
# Renders every website asset from the Remotion project into ../public/landing.
set -e
OUT=../public/landing
npx remotion render HeroScrub out/hero-seq --sequence --image-format=jpeg --jpeg-quality=92
node -e "
const sharp=require('../node_modules/sharp');const fs=require('fs');
const files=fs.readdirSync('out/hero-seq').filter(f=>f.endsWith('.jpeg')||f.endsWith('.jpg')).sort();
(async()=>{for(const [i,f] of files.entries()){const n=String(i).padStart(3,'0');
await sharp('out/hero-seq/'+f).webp({quality:72}).toFile('$OUT/hero/'+n+'.webp');
await sharp('out/hero-seq/'+f).resize(960).webp({quality:68}).toFile('$OUT/hero-sm/'+n+'.webp');}
console.log('hero frames',files.length);})();"
for c in Simplify Embed Data Scale Automate; do
  k=$(echo $c | tr '[:upper:]' '[:lower:]')
  npx remotion render Service$c $OUT/services/$k.mp4 --codec=h264 --crf=24 --pixel-format=yuv420p
  npx remotion still Service$c $OUT/services/$k.jpg --frame=0 --image-format=jpeg --jpeg-quality=85
done
npx remotion render AutomateDark $OUT/services/automate-dark.mp4 --codec=h264 --crf=24 --pixel-format=yuv420p
npx remotion still AutomateDark $OUT/services/automate-dark.jpg --frame=0 --image-format=jpeg --jpeg-quality=85
du -sh $OUT/hero $OUT/hero-sm $OUT/services/*
