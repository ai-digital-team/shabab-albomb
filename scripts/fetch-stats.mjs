// بيسحب مشاهدات ولايكات وكومنتات كل حلقة من YouTube Data API ويحفظها في stats.json
// بيشتغل أوتوماتيك كل يوم من GitHub Actions، والمفتاح محفوظ في GitHub Secrets باسم YT_API_KEY
import { readFileSync, writeFileSync } from 'node:fs';

const KEY = process.env.YT_API_KEY;
if (!KEY) { console.log('YT_API_KEY مش موجود في Secrets، الأرقام الحالية فضلت زي ما هي'); process.exit(0); }

const html = readFileSync('index.html', 'utf8');
const ids = [...new Set([...html.matchAll(/\["([\w-]{11})",\s*"/g)].map((m) => m[1]))];
console.log(`لقيت ${ids.length} حلقة`);

const videos = {};
for (let i = 0; i < ids.length; i += 50) {
  const url = `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${ids.slice(i, i + 50).join(',')}&key=${KEY}`;
  const res = await fetch(url);
  const j = await res.json();
  if (!res.ok) { console.error(JSON.stringify(j)); process.exit(1); }
  for (const it of j.items || []) {
    const s = it.statistics || {};
    videos[it.id] = { v: +s.viewCount || 0, l: +s.likeCount || 0, c: +s.commentCount || 0 };
  }
}
writeFileSync('stats.json', JSON.stringify({ updated: new Date().toISOString(), videos }, null, 0));
console.log('تم تحديث stats.json');
