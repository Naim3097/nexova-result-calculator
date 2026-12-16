/* The sums. No page code in here. */
const cents = n => Math.round(n*100)/100;

function rm(n){
  const a=Math.abs(n), whole=Math.abs(a-Math.round(a))<0.005;
  return (n<0&&a>=0.005?'\u2212':'')+'RM'+a.toLocaleString('en-MY',{minimumFractionDigits:whole?0:2,maximumFractionDigits:whole?0:2});
}

/* The merchant pays offer.per for each paid order that arrives, so profit per order decides everything. */
function quote(offer,price,cost,budget=BUDGET){
  const target=Math.floor(budget/offer.per), margin=cents(price-cost), keep=cents(margin-offer.per);
  const out={target,half:Math.floor(target/2),margin,keep,net:n=>cents(n*keep)};
  if(!(price>0)||!(cost>=0)) out.state='empty';
  else if(price>offer.price*PRICE_LIMIT) out.state='unknown';
  else if(margin<=0) out.state='under';
  else if(keep<=0){
    out.state='bad';
    const k=Math.floor(offer.per/margin+1e-9)+1;
    if(k<=4&&k*price<=offer.price*PRICE_LIMIT) out.bundle=k;
  }
  else out.state=keep<price*THIN?'tight':'good';
  return out;
}
