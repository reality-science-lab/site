// 言葉から回を探す窓口。画面側は Finder.find() の結果だけを使うので、探す先はここで足せる。
//
// 結果の形：[{ i: ゲストの番号, score, hits: [{ kind, text, url?, at? }] }]（score の高い順）
//   kind … 'quote'（答え）/ 'chapter'（レポートの章）/ 'cl'・'sh'（Clips・ショートの題名）/ 'talk'（文字起こし・これから）
//   at   … 動画の秒数。あれば「12:34」と出し、動画のその場面へ飛ぶ
//
// 文字起こしの全文検索を足すとき：
//   Finder.add(async q => [{ i, score, hits:[{ kind:'talk', text:'前後の一文', at: 754 }] }])
//   検索の仕組み（索引ファイル、検索サービス、意味の近さで探すAI）は、この関数の中だけで決められる。
// 4秒たっても返事のない検索先と、形の合わない結果は飛ばして、残りだけを出す。
const Finder=(()=>{
  const WAIT=4000,src=[],norm=s=>s.normalize('NFKC').toLowerCase();
  return{norm,add(f){src.push(f)},
    async find(q){q=norm(q).trim();if(!q)return null;
      const m=new Map();
      for(const r of await Promise.allSettled(src.map(f=>Promise.race([f(q),new Promise((_,no)=>setTimeout(no,WAIT))]))))if(r.status==='fulfilled'&&Array.isArray(r.value))for(const x of r.value){if(!G[x.i]||!Number.isFinite(x.score)||!Array.isArray(x.hits))continue;const o=m.get(x.i)||{i:x.i,score:0,hits:[]};o.score+=x.score;o.hits.push(...x.hits);m.set(x.i,o)}
      return[...m.values()].sort((a,b)=>b.score-a.score)}}})();
// いま探せるもの：ゲスト名、答え、レポートの章見出し、Clipsとショートの題名
Finder.add(async q=>G.map((g,i)=>{const w=q.split(/\s+/),has=s=>w.every(x=>Finder.norm(s).includes(x)),h=[];
  if(has(g.q))h.push({kind:'quote',text:g.q});g.ch.forEach((t,k)=>has(t)&&h.push({kind:'chapter',text:t,k}));for(const v of['cl','sh'])g[v]?.forEach((x,k)=>has(x.t)&&h.push({kind:v,text:x.t,k}));
  const n=has(g.g);return{i,score:(n?10:0)+h.reduce((s,x)=>s+(x.kind==='quote'?4:1),0),hits:h}}).filter(x=>x.score));
