import sharp from 'sharp';import fs from 'fs';
const [,, out, bg, ...f]=process.argv;const N=6,C=260;const comps=await Promise.all(f.map(async(x,i)=>({input:await sharp(`public/img/${x}.webp`).resize(C-20,C-20,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).png().toBuffer(),left:(i%N)*C+10,top:Math.floor(i/N)*C+10})));
await sharp({create:{width:N*C,height:Math.ceil(f.length/N)*C,channels:4,background:bg}}).composite(comps).jpeg({quality:88}).toFile(out);
