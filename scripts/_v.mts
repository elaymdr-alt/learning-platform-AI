import { findVideos } from '../apps/api/src/coach/videos.js';
const r = await findVideos('مهندسی پرامپت');
console.log(r.source, r.videos.map((v) => `${v.title} | ${v.channel} | ${v.duration}`));
