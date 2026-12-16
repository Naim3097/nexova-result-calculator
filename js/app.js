/* ---------- Page ---------- */
const $=id=>document.getElementById(id);
const set=(id,t)=>{$(id).textContent=t};
const num=el=>{const s=el.value.replace(/rm|,|\s/gi,'');return /^\d*\.?\d+$|^\d+\.$/.test(s)?cents(parseFloat(s)):NaN};
const PACK='package' in document.documentElement.dataset;   // true on a package page, false on the home page
let lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'bm', id='tudung', pick='target';

function choose(next){
  id=next; pick='target';
  $('price').value=OFFERS[id].price; $('cost').value=OFFERS[id].cost;
  render();
}
function chips(box,list,onPick){
  box.replaceChildren(...list.map(({label,on,value})=>{
    const b=document.createElement('button');
    b.type='button'; b.id=box.id+'-'+value; b.textContent=label; b.setAttribute('aria-pressed',on);
    b.onclick=()=>{const key=b.id; onPick(value); $(key)?.focus()};
    return b;
  }));
}
function fix(text,label,act){
  $('fix').hidden=!text; if(!text) return;
  set('fix-text',text); $('fix-btn').hidden=!label;
  if(label){set('fix-btn',label); $('fix-btn').onclick=act}
}
function fill(price,cost){$('price').value=price; $('cost').value=cost; pick='target'; render(); $('price').focus()}

const at=v=>(v/MARKET.max*100).toFixed(2)+'%';
const cards=EVIDENCE.map(e=>{
  const el=document.createElement('article'); el.className='tile'+(e.wide?' half':'');
  el.innerHTML=`<p class="tag"><span></span><em></em></p><p class="fig"></p><p class="text"></p><p class="limit"></p><p class="src"><a href="${e.url}" target="_blank" rel="noopener nofollow">${e.src}</a></p>`;
  document.querySelector('#bukti .tiles').append(el); return el;
});
Object.assign(document.querySelector('.axis .mid').style,{left:at(MARKET.low),width:at(MARKET.high-MARKET.low)});
document.querySelector('.axis .med').style.left=at(MARKET.median);
document.querySelector('.ticks').append(...[0,MARKET.low,MARKET.median,MARKET.high,100].map(v=>{
  const s=document.createElement('span'); s.textContent='RM'+v; s.style.left=at(v); s.classList.toggle('on',v===MARKET.median); return s;
}));

function evidence(t,o,name){
  set('ev-h',t.evH); set('ev-s',t.evS); set('bm-tag',t.bmTag); set('bm-p',t.bmP); set('bm-l',t.bmL);
  const p=o.per, z=p<MARKET.low?'below':p<MARKET.median?'under':p<=MARKET.high?'over':'above';
  $('bm-h').innerHTML=t.bmH(`<span class="nw">${name.toLowerCase()}</span>`,rm(p),rm(o.price),z);
  set('mark',`Autopilot ${rm(p)}`); $('mark').style.setProperty('--x',at(p));
  document.querySelector('.axis .you').style.left=at(p);
  $('scale').setAttribute('aria-label',$('bm-h').textContent+' '+t.bmP);
  EVIDENCE.forEach((e,i)=>{
    const c=cards[i], w=e[lang], mine=e.for.includes(id), put=(s,v)=>{c.querySelector(s).textContent=v};
    c.classList.toggle('mine',mine);
    put('.tag span',w.tag); put('.tag em',mine?t.mine(name):''); put('.fig',e.fig.replace(' to ',` ${t.to} `)); put('.text',w.text); put('.limit',w.limit);
  });
  const own=EVIDENCE.find(e=>e.for.includes(id));
  set('ref',own?own[lang].ref:t.refNone(name)); set('ref-a',t.refA);
}

// A page of this site, keeping the language and product. 0 is the home page.
const page=v=>`${v?`rm${v}.html`:'./'}${lang==='en'?'?lang=en':''}#${id}`;

// The three packages side by side, for the chosen product
function packs(t,o,name,p,c){
  set('cp-h',t.cpH); set('cp-s',t.cpS(name,rm(p)));
  $('packs').innerHTML=PACKAGES.map(v=>{
    const q=quote(o,p,c,v), net=q.net(q.target), here=PACK&&v===BUDGET;
    return `<article class="tile${here?' mine':''}"><p class="tag"><span>${rm(v)}</span><em>${here?t.here:''}</em></p><p class="fig">${q.target} ${t.orders}</p><p>${t.sales(rm(cents(q.target*p)))}</p><p>${(net<0?t.loss:t.net)(rm(Math.abs(net)))}</p><p class="limit">${t.who[v]}</p>${here?'':`<p class="src"><a href="${page(v)}">${t.go(rm(v))}</a></p>`}</article>`;
  }).join('');
}

// The sections only a package page has: its targets and who it suits
function packagePage(t,name,target,c){
  const all=Object.entries(OFFERS).map(([k,x])=>{const n=Math.floor(BUDGET/x.per); return {k,x,n,sales:n*x.price}});
  const least=f=>Math.min(...all.map(f)), most=f=>Math.max(...all.map(f)), b=rm(BUDGET);
  set('h1',t.h1(b,least(a=>a.n),most(a=>a.n))); set('sub',t.who[BUDGET]+' '+t.run);
  set('tg-h',t.tgH(b)); set('tg-s',t.tgS(rm(least(a=>a.sales)),rm(most(a=>a.sales)))); set('tg-n',t.tgN);
  $('tg-head').innerHTML=t.cols.map(c=>`<th scope="col">${c}</th>`).join('');
  $('tg-body').innerHTML=GROUPS.flatMap(g=>g.items).map(k=>{
    const {x,n,sales}=all.find(a=>a.k===k);
    return `<tr${k===id?' class="on"':''}><th scope="row"><a href="#kira" data-id="${k}">${x[lang]}</a><small>${t.small(rm(x.price),rm(x.per))}</small></th><td>${rm(x.price)}</td><td>${rm(x.per)}</td><td>${n}</td><td>${rm(sales)}</td></tr>`;
  }).join('');

  set('fit-h',t.fitH[BUDGET]);
  $('fit').innerHTML=t.fit[BUDGET](name,target,t.money(name,target,rm(cents(target*c)))).map(([h,d])=>`<div><h3>${h}</h3><p>${d}</p></div>`).join('');
}

function render(){
  const t=COPY[lang], o=OFFERS[id], name=o[lang], price=num($('price')), cost=num($('cost')), r=quote(o,price,cost);
  document.documentElement.lang=lang==='bm'?'ms':'en';
  document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
  set('nav-all',t.pack.all); document.querySelectorAll('#nav a[href]').forEach(a=>{a.href=page(+a.dataset.page)});
  set('contact',t.contact); set('q-sell',t.sell); if(!PACK){set('h1',t.h1); set('sub',t.sub)}
  set('l-price',t.price); set('s-price',t.priceS); set('l-cost',t.cost); set('s-cost',t.costS);
  set('tip-t',t.tip(name)); set('tip',o.tip[lang]);
  set('note',t.note); $('note').hidden=price!==o.price||cost!==o.cost;

  const g=GROUPS.findIndex(x=>x.items.includes(id));
  chips($('groups'),GROUPS.map((x,i)=>({label:x[lang],on:i===g,value:i})),i=>{if(i!==g)choose(GROUPS[i].items[0])});
  chips($('products'),GROUPS[g].items.map(k=>({label:OFFERS[k][lang],on:k===id,value:k})),choose);

  if(!PACK){
    $('sizes').setAttribute('aria-label',t.pack.sizes);
    chips($('sizes'),PACKAGES.map(v=>({label:rm(v),on:v===BUDGET,value:v})),v=>{BUDGET=v; render()});
  }

  // verdict and advice
  const up=o.up&&OFFERS[o.up];
  $('offer').innerHTML=t.offer(name.toLowerCase(),rm(o.per)); $('offer').hidden=r.state==='unknown';
  if(r.state==='empty'){set('verdict',t.empty); set('why',t.emptyWhy); fix()}
  if(r.state==='unknown'){
    set('verdict',t.unknown); set('why',t.unknownWhy(rm(o.price)));
    if(up&&price<=up.price*PRICE_LIMIT) fix(t.unknownFix(up[lang]),t.unknownBtn(up[lang]),()=>{id=o.up; fill($('price').value,$('cost').value)});
    else fix(t.resetFix(),t.resetBtn(rm(o.price)),()=>fill(o.price,o.cost));
  }
  if(r.state==='under'){set('verdict',t.under); set('why',t.underWhy); fix()}
  if(r.state==='bad'){
    set('verdict',t.bad); set('why',t.badWhy(rm(r.margin),rm(o.per)));
    const k=r.bundle;
    if(k) fix(t.bundle(k,rm(cents(k*price)),rm(cents(k*cost))),t.bundleBtn(k),()=>fill(cents(k*price),cents(k*cost)));
    else fix(t.badFix(rm(cents(cost+o.per))));
  }
  if(r.state==='tight'){
    set('verdict',t.tight); set('why',t.tightWhy(rm(r.keep)));
    const c=Math.floor(price*(1-THIN)-o.per); fix(c>0?t.tightFix(rm(c)):'');
  }
  if(r.state==='good'){set('verdict',t.good); set('why',t.goodWhy(rm(r.keep))); fix()}

  // one order split three ways, then the receipt
  const show=r.state!=='empty'&&r.state!=='unknown';
  $('numbers').hidden=$('range').hidden=!show;
  if(show){
    const n=r[pick], net=r.net(n), full=Math.max(price,cost+o.per);
    $('p-cost').style.width=cost/full*100+'%'; $('p-fee').style.width=o.per/full*100+'%'; $('p-you').style.width=Math.max(0,r.keep)/full*100+'%';
    $('cap').innerHTML=(r.keep>0?t.cap:t.capShort)(rm(price),rm(cost),rm(o.per),rm(Math.abs(r.keep)));
    $('split').setAttribute('aria-label',$('cap').textContent);
    $('range').setAttribute('aria-label',t.range);
    $('range').replaceChildren(...['target','half'].map(k=>{
      const b=document.createElement('button'); b.type='button'; b.id='case-'+k; b.setAttribute('aria-pressed',k===pick);
      b.innerHTML=`<span>${t[k]}</span><b>${r[k]}</b><i>order${lang==='en'?'s':''}</i><em>${rm(cents(r[k]*price))} sales</em>`;
      b.onclick=()=>{pick=k; render(); $('case-'+k).focus()};
      return b;
    }));
    set('r-sales',t.sales); set('r-sales-how',`${n} × ${rm(price)}`); set('r-sales-v',rm(cents(n*price)));
    set('r-cost',t.cost); set('r-cost-how',`${n} × ${rm(cost)}`); set('r-cost-v',rm(-cents(n*cost)));
    set('r-fee-how',`${n} × ${rm(o.per)}`); set('r-fee-v',rm(-cents(n*o.per)));
    set('r-net',net<0?t.loss:t.net); set('r-net-v',rm(Math.abs(net))); $('total').classList.toggle('loss',net<0);
  }

  const sure=r.state==='good'||r.state==='tight';
  set('cta',sure?t.pack.cta(rm(BUDGET)):t.ctaAsk); set('cta2',t.cta2); set('est',t.est); set('est-a',t.estA);
  $('cta').href=$('cta2').href=`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t.pack.wa(rm(BUDGET),name,price>0?rm(price):rm(o.price),rm(o.per),sure?r.target:0))}`;

  evidence(t,o,name);
  // without usable inputs, fall back to this product's example numbers
  const p=show?price:o.price, c=show?cost:o.cost;
  packs(t.pack,o,name.toLowerCase(),p,c);
  if(PACK) packagePage(t.pack,name.toLowerCase(),r.target,c);
  set('tm-h',t.tmH); set('tm-s',t.tmS);
  $('team').innerHTML=t.team.map(([h,p])=>`<div><h3>${h}</h3><p>${p}</p></div>`).join('');
  set('faq-h',t.faqH);
  const qa=t.faq(name.toLowerCase(),rm(o.per),r.target), box=$('faq');
  qa.splice(5,0,t.pack.faq);
  if(!box.children.length) box.innerHTML=qa.map((_,i)=>`<details${i===1?' open':''}><summary></summary></details>`).join('');
  qa.forEach(([q,...p],i)=>{
    const d=box.children[i]; d.firstChild.textContent=q;
    while(d.children.length>1) d.lastChild.remove();
    d.append(...p.map(x=>{const el=document.createElement('p'); el.textContent=x; return el}));
  });
}

// Keep a merchant's own numbers when they move between package pages. They stay in this browser tab.
const keep=()=>{try{sessionStorage.setItem('calc',JSON.stringify([id,$('price').value,$('cost').value]))}catch{}};
const kept=()=>{try{const k=JSON.parse(sessionStorage.getItem('calc')); return k&&Object.hasOwn(OFFERS,k[0])?k:null}catch{return null}};
addEventListener('pagehide',keep);

$('price').oninput=$('cost').oninput=render;
$('tg-body')?.addEventListener('click',e=>{const k=e.target.closest('[data-id]')?.dataset.id; if(k) choose(k)});
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang; render()});
// Link straight to a business with its id from prices.js, e.g. /#skincare or /?lang=en#skincare
const linked=()=>{const h=location.hash.slice(1); return Object.hasOwn(OFFERS,h)?h:null};
addEventListener('hashchange',()=>{const h=linked(); if(h) choose(h)});
const mine=kept();
choose(linked()||mine?.[0]||id);
if(mine&&mine[0]===id){$('price').value=mine[1]; $('cost').value=mine[2]; render()}
