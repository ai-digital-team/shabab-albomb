// بيسحب مشاهدات ولايكات وكومنتات كل حلقة من YouTube Data API ويحفظها في stats.json
// وكمان أشهر التعليقات لكل حلقة في comments.json (مع فلتر الكلمات في comments-config.json)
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

// ===== أشهر التعليقات =====
let cfg = { perVideo: 5, blockWords: [], hideIds: [] };
try { cfg = { ...cfg, ...JSON.parse(readFileSync('comments-config.json', 'utf8')) }; } catch {}
const norm = (t) => String(t).toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const blocked = (cfg.blockWords || []).map(norm).filter(Boolean);
const hide = new Set(cfg.hideIds || []);
const comments = {};
for (const id of ids) {
  const url = `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${id}&order=relevance&maxResults=20&textFormat=plainText&key=${KEY}`;
  const res = await fetch(url);
  if (!res.ok) { console.log(`التعليقات مقفولة أو مش متاحة للحلقة ${id}`); continue; }
  const j = await res.json();
  comments[id] = (j.items || []).map((it) => {
    const c = it.snippet.topLevelComment.snippet;
    return { id: it.snippet.topLevelComment.id, author: c.authorDisplayName, img: c.authorProfileImageUrl, channel: c.authorChannelUrl, text: c.textDisplay, likes: c.likeCount, at: c.publishedAt };
  }).filter((c) => !hide.has(c.id) && !blocked.some((w) => norm(c.text).includes(w)) && c.text.length < 1500).slice(0, cfg.perVideo || 5);
}
writeFileSync('comments.json', JSON.stringify({ updated: new Date().toISOString(), videos: comments }));
console.log('تم تحديث comments.json');
