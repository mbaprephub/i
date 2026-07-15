/* ══════════════════════════════════════════════════════
   SHELL: user gate (name + mobile, no OTP) + hash routing
   ══════════════════════════════════════════════════════ */
function getUser(){ try{ return JSON.parse(localStorage.getItem('mbaHubUser')||'null'); }catch(e){ return null; } }
function setUser(u){ localStorage.setItem('mbaHubUser', JSON.stringify(u)); }
function userKey(base){ const u=getUser(); return base+'::'+((u&&u.mobile)?u.mobile:'guest'); }

function showLogin(){
  document.getElementById('loginGate').classList.remove('hidden');
  document.getElementById('shellBar').classList.add('hidden');
  document.getElementById('app-news').classList.add('hidden');
  document.getElementById('app-apt').classList.add('hidden');
}
function doLogin(){
  const name=document.getElementById('loginName').value.trim();
  const mob=document.getElementById('loginMobile').value.trim();
  const err=document.getElementById('loginErr');
  if(name.length<2){ err.textContent='Please enter your name.'; return; }
  if(!/^\d{10}$/.test(mob)){ err.textContent='Enter a valid 10-digit mobile number.'; return; }
  err.textContent='';
  setUser({name:name, mobile:mob});
  document.getElementById('loginGate').classList.add('hidden');
  startHub();
}
function logout(){
  localStorage.removeItem('mbaHubUser');           // history stays saved under the mobile number
  if(location.hash) location.hash='';
  document.getElementById('loginName').value='';
  document.getElementById('loginMobile').value='';
  showLogin();
}
function startHub(){
  const u=getUser();
  document.getElementById('shellBar').classList.remove('hidden');
  document.getElementById('userChip').innerHTML='👤 <b>'+(u?u.name:'')+'</b> · '+(u?u.mobile:'');
  initNews();      // date + vault + terms + live feed
  initHome();      // aptitude home for this user
  applyHash();     // route to whatever section the URL points at (default: aptitude)
}
function setShellActive(app){
  document.querySelectorAll('.shell-nav button').forEach(b=>b.classList.toggle('active', b.dataset.app===app));
}
function goApp(app){
  if(app==='news'){
    document.getElementById('app-apt').classList.add('hidden');
    document.getElementById('app-news').classList.remove('hidden');
    setShellActive('news');
  } else if(app==='apt'){
    document.getElementById('app-news').classList.add('hidden');
    document.getElementById('app-apt').classList.remove('hidden');
    show('home');
    setShellActive('apt');
  } else if(app==='history'){
    document.getElementById('app-news').classList.add('hidden');
    document.getElementById('app-apt').classList.remove('hidden');
    renderAnalytics(); show('analytics');
    setShellActive('history');
  }
  window.scrollTo(0,0);
}
function newsTab(name){
  document.getElementById('app-apt').classList.add('hidden');
  document.getElementById('app-news').classList.remove('hidden');
  setShellActive('news');
  document.querySelectorAll('#app-news nav button').forEach(b=>b.classList.remove('active'));
  document.querySelectorAll('#app-news section').forEach(s=>s.classList.remove('visible'));
  const btn=document.querySelector('#app-news nav button[data-tab="'+name+'"]');
  if(btn) btn.classList.add('active');
  const sec=document.getElementById(name);
  if(sec) sec.classList.add('visible');
  window.scrollTo(0,0);
}
function applyHash(){
  if(!getUser()){ showLogin(); return; }
  const h=(location.hash||'').replace('#','').toLowerCase();
  if(['vault','concepts'].includes(h)) return newsTab('vault');
  if(['terms','daily5','words'].includes(h)) return newsTab('terms');
  if(['news','market-lens','marketlens','feed','headlines'].includes(h)) return newsTab('feed');
  if(['history','analytics','progress','dashboard'].includes(h)) return goApp('history');
  if(['gdpi','gd-pi','gd','pi','mock'].includes(h)){ renderGDPI(); document.getElementById('app-news').classList.add('hidden'); document.getElementById('app-apt').classList.remove('hidden'); show('gdpi'); setShellActive('apt'); window.scrollTo(0,0); return; }
  if(['aptitude','test','portal','home','prep'].includes(h)) return goApp('apt');
  return goApp('apt'); // default landing
}

/* ══════════════════════════════════════════════════════
   MARKET LENS — Concept Vault
   ══════════════════════════════════════════════════════ */
const CONCEPTS = {
  stp: {
    name:"STP: Segmentation, Targeting, Positioning",
    tag:"The master framework behind every strategy",
    def:"Divide the market into groups (segmentation), pick which group to serve (targeting), and craft how you want to be perceived by them (positioning).",
    example:"<b>Real case:</b> Maruti sells the Alto to first-time buyers and the Grand Vitara to premium families — same company, different segments, different positioning.",
    align:h=>`Behind this story sits a segmentation decision. Ask: <b>who exactly is this move aimed at, and how does it reposition the company in that group's mind?</b> Every strategic action either sharpens or blurs a brand's position.`
  },
  skimming: {
    name:"Price Skimming & Product Life Cycle",
    tag:"Launch high, harvest early adopters, then descend",
    def:"Setting a high initial price at launch to capture early adopters and maximize margin, then lowering it in stages as the product moves through its life cycle toward the mass market.",
    example:"<b>Real case:</b> Apple launched Vision Pro at $3,499 for status-driven early adopters — funding the cheaper versions that follow.",
    align:h=>`A launch is the <b>Introduction stage</b> of the product life cycle. Watch the price and the volume: a premium price with limited supply signals skimming and status-building; a low price signals penetration — buying market share fast before rivals react.`
  },
  integration: {
    name:"Horizontal Integration & Market Consolidation",
    tag:"Buy the competitor, buy the market",
    def:"When a company acquires or merges with another at the same stage of the value chain, it removes a rival, gains their customers instantly, and increases pricing power.",
    example:"<b>Real case:</b> Facebook buying Instagram — eliminating a future rival while acquiring its young audience overnight.",
    align:h=>`Deals like this are <b>distribution and customer-base shortcuts</b>. Instead of winning customers one by one, the acquirer buys them in bulk. Watch what happens next to prices, choice, and the combined brand architecture.`
  },
  signaling: {
    name:"Signaling Theory & Brand Equity",
    tag:"What companies say to markets without ads",
    def:"Actions like IPOs, big investor moves, or stock performance send signals about a firm's confidence and health. Brand equity — accumulated trust — determines how those signals are received.",
    example:"<b>Real case:</b> When a startup files for IPO, the roadshow is essentially a brand campaign aimed at investors instead of consumers.",
    align:h=>`This is <b>marketing to investors</b>. An IPO or market move is a giant positioning statement: the prospectus is the brochure, the valuation is the price tag, and brand equity decides whether the market believes the story.`
  },
  pestle: {
    name:"PESTLE: The Macro-Environment",
    tag:"Forces no marketer controls but every marketer must read",
    def:"Political, Economic, Social, Technological, Legal, and Environmental forces shape demand and strategy from outside. Tariffs, currency moves, and regulation are classic P, E, and L factors.",
    example:"<b>Real case:</b> US tariffs on imports force brands to either absorb costs (thinner margins) or raise prices (risking demand) — a pure macro-environment squeeze.",
    align:h=>`This is the <b>macro-environment</b> acting on business. No 4-Ps decision caused it, yet it forces 4-Ps responses: pricing changes, new sourcing (place), even repositioning as 'locally made'. Smart marketers read PESTLE before it reads them.`
  },
  diffusion: {
    name:"Diffusion of Innovation",
    tag:"Innovators → Early Adopters → Majority → Laggards",
    def:"New technology spreads through predictable adopter groups. Marketing must change its message at each stage: novelty for innovators, proof for the majority, simplicity for laggards.",
    example:"<b>Real case:</b> AI tools were marketed as futuristic in 2023 (innovators); by 2026, they're marketed as time-savers your competitor already uses (early majority).",
    align:h=>`Tech stories are diffusion stories. Ask: <b>which adopter group is this aimed at right now?</b> The vocabulary in the announcement — 'revolutionary' vs 'reliable' — tells you exactly where the product sits on the adoption curve.`
  },
  costlead: {
    name:"Porter's Cost Leadership",
    tag:"Win by being the cheapest to operate, not just cheapest to buy",
    def:"One of Porter's generic strategies: build a structurally lower cost base than rivals so you can either undercut on price or bank fatter margins at the same price.",
    example:"<b>Real case:</b> IKEA's flat-packs, self-assembly, and warehouse stores strip cost out of every step — funding permanently low prices.",
    align:h=>`Cost-cutting news is strategy news. A leaner cost base gives a firm <b>pricing ammunition</b> — room to discount, outlast rivals, or reinvest in the brand. The question: is this trimming fat, or cutting the muscle that customers actually value?`
  },
  alliance: {
    name:"Co-branding & Strategic Alliances",
    tag:"Borrowed equity: 1 + 1 = 3",
    def:"Two brands pair up so each borrows the other's credibility, audience, or capability — sharing cost and risk while multiplying reach.",
    example:"<b>Real case:</b> Nike × Apple (Nike Run Club on Apple Watch) — Apple gains fitness credibility, Nike gains a tech platform.",
    align:h=>`Partnerships are <b>equity transfers</b>. Each side is renting something it lacks: an audience, trust, technology, or distribution. Judge the deal by asking what each brand borrows — and what it risks if the partner stumbles.`
  },
  imc: {
    name:"Integrated Marketing Communications (IMC)",
    tag:"One brand, one voice, every channel",
    def:"Coordinating advertising, PR, sponsorships, digital, and sales promotion so every touchpoint tells the same story and reinforces the same position.",
    example:"<b>Real case:</b> Coca-Cola's 'Share a Coke' ran identically on packaging, billboards, social media, and in-store — one idea, everywhere.",
    align:h=>`Campaign news tests <b>message consistency</b>. A campaign only compounds when every channel — ad, PR, packaging, social — pushes the same single idea. Fragmented messages spend the same money for a fraction of the recall.`
  },
  ansoff: {
    name:"Ansoff Matrix: Growth Strategies",
    tag:"Four doors to growth, each riskier than the last",
    def:"Growth comes from four moves: market penetration (same product, same market), market development (same product, new market), product development (new product, same market), or diversification (new + new).",
    example:"<b>Real case:</b> Starbucks entering Italy = market development. Starbucks launching olive-oil coffee = product development.",
    align:h=>`Expansion news maps straight onto Ansoff. Identify the quadrant: <b>new market? new product? both?</b> The further from home base, the higher the risk — and the more the brand must localize or educate to win.`
  },
  crisis: {
    name:"Public Relations & Crisis Management",
    tag:"Reputation is earned in years, spent in hours",
    def:"How organizations protect brand trust when facing scrutiny — regulatory probes, lawsuits, recalls, or scandals. Speed, transparency, and consistency decide whether trust survives.",
    example:"<b>Real case:</b> Johnson & Johnson's 1982 Tylenol recall — pulling every bottle instantly — remains the gold standard of trust-preserving crisis response.",
    align:h=>`Regulatory or legal heat is a <b>brand trust event</b>. Watch the response playbook: deny, deflect, or own it? The communication choices made in the first 48 hours will shape customer perception far longer than the ruling itself.`
  },
  kpi: {
    name:"Marketing ROI & Performance Metrics",
    tag:"Revenue is the scoreboard of past marketing",
    def:"Earnings, sales growth, and margins are lagging indicators of marketing effectiveness — pricing power, retention, and brand strength show up in the numbers quarters later.",
    example:"<b>Real case:</b> When a brand raises prices and revenue still grows, that's measurable brand equity — customers stayed despite paying more.",
    align:h=>`Results announcements are <b>marketing report cards</b>. Rising revenue with stable prices = demand strength. Rising revenue via discounts = bought growth. Falling revenue despite ad spend = a positioning problem no budget can fix.`
  },
  green: {
    name:"Green Marketing & Sustainability Positioning",
    tag:"Values as a value proposition",
    def:"Building brand preference around environmental responsibility. Powerful with younger consumers — but 'greenwashing' (claims without substance) destroys trust faster than silence.",
    example:"<b>Real case:</b> Patagonia's 'Don't Buy This Jacket' ad — anti-consumption messaging that paradoxically deepened loyalty and sales.",
    align:h=>`Sustainability moves are <b>positioning plays on values</b>. The test is substance: real operational change earns durable loyalty; cosmetic claims invite greenwashing backlash. Watch whether the story is backed by verifiable action.`
  },
  place: {
    name:"Distribution & Channel Strategy (Place)",
    tag:"The forgotten P that decides who can even buy you",
    def:"How products reach buyers — retail, e-commerce, direct-to-consumer, quick commerce. Channel choice shapes price, brand experience, and who your real customer is.",
    example:"<b>Real case:</b> Nike cutting ties with some retailers to push its own app and stores — trading reach for control and richer customer data.",
    align:h=>`This is a <b>Place decision</b> in the 4 Ps. Every channel shift re-answers three questions: who reaches the customer, who owns the customer data, and who keeps the margin. Distribution is strategy wearing work clothes.`
  },
  fourps: {
    name:"The 4 Ps: Marketing Mix",
    tag:"Product, Price, Place, Promotion — the control panel",
    def:"The four levers every marketer actually controls: what you sell (Product), what you charge (Price), where it's available (Place), and how you communicate it (Promotion). Strategy is how you set all four coherently.",
    example:"<b>Real case:</b> A premium chocolate brand: artisan product, high price, boutique-only distribution, minimalist ads — all four Ps agree, so the position is believable.",
    align:h=>`Run this story through the control panel: <b>which P just moved?</b> Then check coherence — a price change that contradicts the product's positioning, or a channel that cheapens a premium brand, creates strategic friction customers can feel.`
  },
  penetration: {
    name:"Penetration Pricing",
    tag:"Price low, land fast, lock in",
    def:"The opposite of skimming: launching at a deliberately low price to grab market share quickly, build habits, and create scale advantages before raising prices later.",
    example:"<b>Real case:</b> Jio launched with free data — acquiring hundreds of millions of users before monetizing, permanently reshaping Indian telecom.",
    align:h=>`Aggressively low pricing is a <b>land-grab</b>. The bet: today's losses buy tomorrow's habits, scale, and switching costs. Watch for the monetization turn — the moment the acquired base starts paying is when the strategy is judged.`
  }
};

/* Alignment Engine (headline → concept) */
const RULES = [
  {re:/(merger|acquisit|acquire|takeover|buyout|buys? \d|stake in|to buy)/i, c:"integration"},
  {re:/(ipo|drhp|files? for (listing|ipo)|public issue|listing|nasdaq|debut on)/i, c:"signaling"},
  {re:/(tariff|trade war|export|import|duty|sanction|trade deal)/i, c:"pestle"},
  {re:/(free|zero cost|cheapest|undercut|slash(es|ed)? price|price war)/i, c:"penetration"},
  {re:/(launch|unveil|introduc|debut|rolls? out|new model|flagship)/i, c:"skimming"},
  {re:/(price|pricing|discount|hike|costlier|cheaper|premium)/i, c:"fourps"},
  {re:/(rupee|dollar|currency|forex|inflation|interest rate|rbi|fed |central bank|gdp)/i, c:"pestle"},
  {re:/(sensex|nifty|stock|shares|market cap|rally|investor|valuation|earnings call)/i, c:"signaling"},
  {re:/\b(ai|artificial intelligence|chip|semiconductor|tech|digital|robot|quantum|5g|6g)\b/i, c:"diffusion"},
  {re:/(layoff|job cut|restructur|cost[- ]cut|downsiz|efficiency drive)/i, c:"costlead"},
  {re:/(partnership|tie[- ]up|collaborat|joint venture|alliance|teams? up)/i, c:"alliance"},
  {re:/(ad campaign|advertis|brand ambassador|sponsor|endorse|commercial)/i, c:"imc"},
  {re:/(expan|enters|new market|opens? (store|plant|factory)|foray|global push)/i, c:"ansoff"},
  {re:/(regulat|notice to|probe|fine[ds]?|ban(s|ned)?|lawsuit|court|sebi|antitrust|investigat)/i, c:"crisis"},
  {re:/(revenue|profit|quarterly|q[1-4] results|earnings|sales (rise|fall|jump|drop)|net income)/i, c:"kpi"},
  {re:/\b(ev|electric vehicle|solar|green|sustainab|carbon|renewable|climate)\b/i, c:"green"},
  {re:/(retail|e-?commerce|online (store|sales)|delivery|quick commerce|supermarket|d2c)/i, c:"place"},
];
function matchConcept(title){ for(const r of RULES){ if(r.re.test(title)) return r.c; } return "stp"; }

/* Daily 5 Terms */
const GLOSSARY = [
  {t:"Value Proposition", d:"The clear reason a customer should choose you — the specific benefit you promise better than anyone else.", u:"“What's the <b>value proposition</b> of this canteen over the one next door? Speed? Taste? Price?”"},
  {t:"Brand Equity", d:"The extra value a product carries purely because of its name — the trust and recognition built over time.", u:"“People pay ₹300 for that coffee because of <b>brand equity</b>, not the beans.”"},
  {t:"Target Audience", d:"The specific group of people a product or message is designed for.", u:"“Before you post that, who's the <b>target audience</b> — students or working professionals?”"},
  {t:"Positioning", d:"The distinct place a brand occupies in the customer's mind relative to competitors.", u:"“Volvo's <b>positioning</b> is safety. Say 'Volvo' and the mind says 'safe'.”"},
  {t:"Call to Action (CTA)", d:"The instruction that tells the audience exactly what to do next — buy, subscribe, register.", u:"“Your poster looks great, but it has no <b>CTA</b>. What should people do after seeing it?”"},
  {t:"Churn", d:"The rate at which customers stop buying or unsubscribe over a period.", u:"“The gym has huge January signups but massive <b>churn</b> by March.”"},
  {t:"Conversion Rate", d:"The percentage of people who take the desired action out of everyone who saw the offer.", u:"“100 people saw the stall, 8 bought — that's an 8% <b>conversion rate</b>.”"},
  {t:"Word of Mouth (WOM)", d:"Recommendations passed between people — the most trusted and cheapest form of promotion.", u:"“That bakery does zero ads. Pure <b>word of mouth</b> keeps the queue long.”"},
  {t:"Unique Selling Proposition (USP)", d:"The one specific thing that makes your offer different from every alternative.", u:"“Every café here sells coffee. What's your <b>USP</b> — is it the rooftop? The books?”"},
  {t:"Market Share", d:"Your slice of total sales in a category, expressed as a percentage.", u:"“Two shops on this street sell momos, but that one has 80% of the <b>market share</b>.”"},
  {t:"Impulse Purchase", d:"An unplanned buy triggered by placement, mood, or offer — not by need.", u:"“The chocolates at the billing counter exist purely for the <b>impulse purchase</b>.”"},
  {t:"Loss Leader", d:"A product sold at a loss to pull customers in, who then buy profitable items.", u:"“₹10 cold drink is the <b>loss leader</b>; they profit on the fries you add.”"},
  {t:"Customer Retention", d:"Keeping existing customers coming back — usually 5x cheaper than acquiring new ones.", u:"“The loyalty card isn't generosity, it's <b>customer retention</b> strategy.”"},
  {t:"Niche Market", d:"A small, specific segment with distinct needs that big players often ignore.", u:"“Left-handed guitars are a <b>niche market</b> — small, loyal, underserved.”"},
  {t:"Brand Loyalty", d:"When customers repeatedly choose the same brand and resist switching, even at a higher price.", u:"“He won't touch any phone but iPhone — that's <b>brand loyalty</b> at work.”"},
  {t:"Anchor Pricing", d:"Showing a higher reference price first so the actual price feels like a bargain.", u:"“'Was ₹4,999, now ₹1,999' — the old price is just an <b>anchor</b>.”"},
  {t:"FOMO Marketing", d:"Creating fear of missing out through limited time, limited stock, or exclusivity.", u:"“'Only 3 seats left' is textbook <b>FOMO marketing</b> — check if it's even true.”"},
  {t:"Freemium", d:"Offering a free basic version to build a user base, then charging for premium features.", u:"“Spotify's <b>freemium</b> model: the ads exist to sell you the ad-free version.”"},
  {t:"Guerrilla Marketing", d:"Unconventional, low-budget tactics that create outsized attention through surprise or creativity.", u:"“Flash mobs and chalk art outside the mall — pure <b>guerrilla marketing</b>.”"},
  {t:"Touchpoint", d:"Any moment a customer interacts with a brand — ad, store, app, delivery box, support call.", u:"“The delivery bag is a <b>touchpoint</b> too. A greasy one undoes a great meal.”"},
  {t:"Cannibalization", d:"When a company's new product eats the sales of its own existing product.", u:"“The mini version is <b>cannibalizing</b> the flagship — same buyers, lower margin.”"},
  {t:"Early Adopter", d:"Customers who embrace new products first, tolerate flaws, and influence the majority.", u:"“He queued overnight for a phone with known bugs — a classic <b>early adopter</b>.”"},
  {t:"Halo Effect", d:"When positive feelings about one product spill over onto everything else the brand makes.", u:"“People trust the company's new watch instantly — that's the phone's <b>halo effect</b>.”"},
  {t:"Price Elasticity", d:"How sensitively demand reacts to price changes. Essentials are inelastic; luxuries are elastic.", u:"“Petrol demand barely moves with price — low <b>price elasticity</b>.”"},
  {t:"Point of Sale (POS)", d:"The place and moment where the transaction happens — a powerful last-second influence zone.", u:"“Gum, batteries, magazines — the <b>POS</b> display is the store's best salesman.”"},
  {t:"Upselling", d:"Persuading a customer to buy a more expensive version of what they came for.", u:"“'For just ₹40 more, make it large' — smooth <b>upselling</b>.”"},
  {t:"Cross-selling", d:"Offering related add-ons to what the customer is already buying.", u:"“'Would you like a screen guard with that phone?' — that's <b>cross-selling</b>.”"},
  {t:"Brand Ambassador", d:"A person — celebrity or loyal customer — who publicly represents and promotes a brand.", u:"“Your friend who convinces everyone to switch banks is an unpaid <b>brand ambassador</b>.”"},
  {t:"Market Penetration", d:"Increasing sales of existing products in existing markets — the lowest-risk growth route.", u:"“'Buy 2 get 1' isn't about profit today; it's <b>market penetration</b>.”"},
  {t:"Perceived Value", d:"What customers believe something is worth — which matters more than what it costs to make.", u:"“Same water, glass bottle, ₹200 — packaging created the <b>perceived value</b>.”"},
  {t:"Scarcity Principle", d:"People desire things more when they seem rare or running out.", u:"“'Limited edition' turns an ordinary sneaker into a hunt — the <b>scarcity principle</b>.”"},
  {t:"Customer Journey", d:"The full path from first hearing about a product to buying and beyond.", u:"“Map the <b>customer journey</b>: where do people hear of us, and where do we lose them?”"},
  {t:"Pain Point", d:"A specific problem or frustration a customer has that a product promises to solve.", u:"“Long queues are the <b>pain point</b>; the app's whole pitch is skipping them.”"},
  {t:"Brand Voice", d:"The consistent personality in all of a brand's communication — witty, formal, warm, bold.", u:"“Zomato's notifications sound like a funny friend — that's deliberate <b>brand voice</b>.”"},
  {t:"Product-Market Fit", d:"When a product satisfies a strong market demand so well that growth starts pulling itself.", u:"“They stopped chasing customers; customers chase them — that's <b>product-market fit</b>.”"},
  {t:"A/B Testing", d:"Showing two versions to different groups to measure which performs better before committing.", u:"“Don't argue about the poster color — <b>A/B test</b> both and let the data decide.”"},
  {t:"Organic Reach", d:"The audience you reach without paying — through shares, search, and follows.", u:"“The reel got 50k views with zero ad spend — pure <b>organic reach</b>.”"},
  {t:"Influencer Marketing", d:"Partnering with individuals who have engaged audiences to promote products with borrowed trust.", u:"“Her 10k loyal followers beat a billboard — micro-<b>influencer marketing</b> works.”"},
  {t:"Decoy Pricing", d:"Adding a deliberately unattractive option to make another option look like the obvious choice.", u:"“Small ₹200, Medium ₹380, Large ₹400 — the medium is a <b>decoy</b> to sell larges.”"},
  {t:"First-Mover Advantage", d:"The edge gained by being first into a market: recognition, loyalty, and setting the standard.", u:"“Everyone says 'book an Ola/Uber' — naming rights are a <b>first-mover advantage</b>.”"}
];

const FEEDS = {
  in:  "https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=en-IN&gl=IN&ceid=IN:en",
  us:  "https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=en-US&gl=US&ceid=US:en",
  tech:"https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=en-IN&gl=IN&ceid=IN:en"
};
function cleanTitle(t){ return t.replace(/\s+-\s+[^-]+$/, "").trim(); }
function sourceOf(t){ const m = t.match(/\s+-\s+([^-]+)$/); return m ? m[1].trim() : "News"; }
function timeAgo(dateStr){
  const then = new Date(dateStr.replace(" ", "T") + "Z");
  const mins = Math.floor((Date.now() - then) / 60000);
  if(isNaN(mins)) return "";
  if(mins < 60) return mins + " min ago";
  const h = Math.floor(mins/60);
  if(h < 24) return h + " hr ago";
  return Math.floor(h/24) + " day(s) ago";
}
async function loadNews(){
  const box = document.getElementById("newsContainer");
  box.innerHTML = '<div class="status">Loading live headlines…</div>';
  const region = document.getElementById("regionSel").value;
  const api = "https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(FEEDS[region]);
  try{
    const res = await fetch(api);
    const data = await res.json();
    if(data.status !== "ok" || !data.items || !data.items.length) throw new Error("Feed unavailable");
    box.innerHTML = "";
    data.items.slice(0, 12).forEach((item) => {
      const title = cleanTitle(item.title);
      const cKey = matchConcept(title);
      const c = CONCEPTS[cKey];
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <div class="meta">${sourceOf(item.title)} · ${timeAgo(item.pubDate)}</div>
        <h3><a href="${item.link}" target="_blank" rel="noopener">${title}</a></h3>
        <span class="concept-chip">🧭 ${c.name.split(":")[0]}</span>
        <button class="toggle-btn">Decode with Marketing Lens ▾</button>
        <div class="aaa">
          <div class="row">
            <span class="label anchor">⚓ Anchor — the news</span>
            <p>${title}. <a href="${item.link}" target="_blank" rel="noopener">Read the full story →</a></p>
          </div>
          <div class="row">
            <span class="label anatomy">🔬 Anatomy — the concept</span>
            <p><b>${c.name}.</b> ${c.def}</p>
          </div>
          <div class="row">
            <span class="label align">🧩 Alignment — the blueprint</span>
            <p>${c.align(title)}</p>
          </div>
        </div>`;
      card.querySelector(".toggle-btn").addEventListener("click", e => {
        const panel = card.querySelector(".aaa");
        panel.classList.toggle("open");
        e.target.textContent = panel.classList.contains("open")
          ? "Hide the lens ▴" : "Decode with Marketing Lens ▾";
      });
      box.appendChild(card);
    });
  }catch(err){
    box.innerHTML = `<div class="status error">⚠️ Couldn't reach the live feed right now (${err.message}).<br>
      Check your internet connection and hit ↻ Refresh.</div>`;
  }
}
function renderVault(){
  const grid = document.getElementById("vaultGrid");
  grid.innerHTML = Object.values(CONCEPTS).map(c => `
    <div class="vcard">
      <h3>${c.name}</h3>
      <div class="vtag">${c.tag}</div>
      <p>${c.def}</p>
      <div class="ex">${c.example}</div>
    </div>`).join("");
}
function renderTerms(){
  const dayIndex = Math.floor(Date.now() / 86400000);
  const start = (dayIndex * 5) % GLOSSARY.length;
  const box = document.getElementById("termsContainer");
  let html = "";
  for(let i = 0; i < 5; i++){
    const term = GLOSSARY[(start + i) % GLOSSARY.length];
    html += `
      <div class="term-card">
        <div class="term-num">${i+1}</div>
        <div>
          <h3>${term.t}</h3>
          <div class="def">${term.d}</div>
          <div class="use"><b>Use it today:</b> ${term.u}</div>
        </div>
      </div>`;
  }
  box.innerHTML = html;
}
let _newsReady=false;
function initNews(){
  if(_newsReady) return;
  _newsReady=true;
  document.getElementById("dateBar").textContent =
    new Date().toLocaleDateString("en-IN", {weekday:"long", year:"numeric", month:"long", day:"numeric"});
  renderVault();
  renderTerms();
  loadNews();
  document.getElementById("refreshBtn").addEventListener("click", loadNews);
  document.getElementById("regionSel").addEventListener("change", loadNews);
  document.querySelectorAll('#app-news nav button').forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const tab=btn.dataset.tab;
      location.hash = (tab==='feed') ? 'news' : tab;
      applyHash();
    });
  });
}

/* ══════════════════════════════════════════════════════
   APTITUDE PORTAL
   ══════════════════════════════════════════════════════ */
const Q=[
 {c:"Quantitative",t:"A can complete a piece of work in 12 days and B in 18 days. Working together, in how many days will they finish the work?",o:["6 days","7.2 days","7.5 days","8 days"],a:1,
  s:"Combined rate = 1/12 + 1/18 = 5/36 → 36/5 = 7.2 days. Shortcut: (12×18)/(12+18)."},
 {c:"Quantitative",t:"An article is sold for ₹540 at a profit of 20%. What is the cost price?",o:["₹432","₹450","₹460","₹500"],a:1,
  s:"CP = 540/1.2 = ₹450. Shortcut: ×5/6."},
 {c:"Quantitative",t:"A 150 m long train crosses a pole in 10 seconds. What is its speed in km/h?",o:["45 km/h","50 km/h","54 km/h","60 km/h"],a:2,
  s:"150/10 = 15 m/s; ×18/5 = 54 km/h."},
 {c:"Quantitative",t:"The price of sugar rises by 25%. By what percentage must a family reduce consumption to keep expenditure the same?",o:["15%","20%","25%","30%"],a:1,
  s:"25/(100+25)×100 = 20%. Formula: r/(100+r)×100."},
 {c:"Quantitative",t:"Two dice are rolled together. What is the probability that the sum is 9?",o:["1/6","1/9","1/12","5/36"],a:1,
  s:"(3,6),(4,5),(5,4),(6,3) = 4/36 = 1/9."},
 {c:"Quantitative",t:"In how many distinct ways can the letters of the word APPLE be arranged?",o:["120","60","24","240"],a:1,
  s:"5!/2! = 60 (P repeats twice)."},
 {c:"Quantitative",t:"The average of 5 numbers is 27. If one number is removed, the average becomes 25. What is the removed number?",o:["25","30","35","40"],a:2,
  s:"135 − 100 = 35. Shortcut: 27 + 4×(27−25)."},
 {c:"Quantitative",t:"What is the compound interest on ₹10,000 at 10% p.a. for 2 years, compounded annually?",o:["₹2,000","₹2,100","₹2,200","₹2,050"],a:1,
  s:"Effective 2-yr rate = 10+10+1 = 21% → ₹2,100."},
 {c:"Logical",t:"Pointing to a man in a photograph, a woman says, \"His mother is the only daughter of my mother.\" How is the woman related to the man?",o:["Sister","Aunt","Mother","Grandmother"],a:2,
  s:"'Only daughter of my mother' = the woman herself → she is his mother."},
 {c:"Logical",t:"In a certain code, CAT = 24 and DOG = 26 (sum of letter positions). What is COW?",o:["38","41","43","45"],a:1,
  s:"C=3, O=15, W=23 → 41."},
 {c:"Logical",t:"Find the next term: 2, 6, 12, 20, 30, ?",o:["36","40","42","44"],a:2,
  s:"Differences 4,6,8,10 → +12 = 42. (n²+n)."},
 {c:"Logical",t:"Statements: All pens are books. Some books are pencils.\nConclusions: I. Some books are pens.  II. Some pencils are pens.",o:["Only I follows","Only II follows","Both follow","Neither follows"],a:0,
  s:"I follows by conversion; II is not guaranteed."},
 {c:"Logical",t:"A man walks 5 km north, turns right and walks 3 km, then turns right again and walks 5 km. How far and in which direction is he from the start?",o:["3 km East","3 km West","5 km North","8 km East"],a:0,
  s:"North/south legs cancel → 3 km East remains."},
 {c:"Logical",t:"Five friends A, B, C, D, E sit in a row. A is at the extreme left, C is exactly in the middle, B is immediately right of C, and E is not adjacent to A. Who is at the extreme right?",o:["B","D","E","Cannot be determined"],a:2,
  s:"1=A, 3=C, 4=B; E≠2 → E=5, D=2. Extreme right = E."},
 {c:"Logical",t:"Find the odd one out: 8, 27, 64, 100, 125",o:["27","64","100","125"],a:2,
  s:"All others are perfect cubes; 100 is not."},
 {c:"Verbal",t:"Choose the word closest in meaning to CANDID:",o:["Secretive","Frank","Rude","Clever"],a:1,
  s:"Candid = open, honest → Frank."},
 {c:"Verbal",t:"Choose the word most OPPOSITE in meaning to OBSOLETE:",o:["Ancient","Worn","Modern","Rare"],a:2,
  s:"Obsolete = outdated → Modern."},
 {c:"Verbal",t:"Identify the correct sentence:",o:["Neither of the boys were present.","Neither of the boys was present.","Neither of the boys have been present.","Neither of the boys are present."],a:1,
  s:"'Neither of + plural noun' takes a singular verb."},
 {c:"Verbal",t:"Fill in the blank: He is averse ___ hard work.",o:["with","of","to","for"],a:2,
  s:"'Averse to' is the fixed preposition pair."},
 {c:"Verbal",t:"What does the idiom 'to bite the dust' mean?",o:["To eat quickly","To fail or be defeated","To act humbly","To work very hard"],a:1,
  s:"= to fail, be defeated, or die."},
 {c:"GK",t:"Who is widely regarded as the 'Father of Modern Marketing'?",o:["Peter Drucker","Philip Kotler","Michael Porter","Seth Godin"],a:1,
  s:"Philip Kotler — author of 'Marketing Management', the standard MBA text."},
 {c:"GK",t:"UPI (Unified Payments Interface), India's real-time payment system, is operated by:",o:["RBI directly","SBI","NPCI","SEBI"],a:2,
  s:"National Payments Corporation of India (NPCI) runs UPI; RBI regulates it."},
 {c:"GK",t:"'Just Do It' is the iconic tagline of which global brand?",o:["Adidas","Puma","Reebok","Nike"],a:3,
  s:"Nike — coined in 1988 by agency Wieden+Kennedy."},
 {c:"GK",t:"The brand 'Amul' is owned by which organisation?",o:["Mother Dairy","GCMMF","ITC Ltd","Britannia"],a:1,
  s:"Gujarat Cooperative Milk Marketing Federation — world's largest farmer-owned dairy co-op; famous 'utterly butterly' moment marketing."},
 {c:"GK",t:"Google's parent company, formed in a 2015 restructuring, is:",o:["Alphabet Inc.","Meta Platforms","GoogleX","Nest Holdings"],a:0,
  s:"Alphabet Inc. — created to separate Google from its 'other bets'."}
];
const N=Q.length;

let cur=0, answers=[], qTime=[], lastTick=null, totalStart=null, clockInt=null;
function loadHist(){ try{ return JSON.parse(localStorage.getItem(userKey('mbaPrepHistory'))||'[]'); }catch(e){ return []; } }
function saveHist(h){ try{ localStorage.setItem(userKey('mbaPrepHistory'), JSON.stringify(h)); }catch(e){} }
function show(id){
  ['home','test','results','analytics','gdpi'].forEach(x=>document.getElementById(x).classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
  window.scrollTo(0,0);
}
function initHome(){
  const u=getUser();
  const wn=document.getElementById('welcomeName');
  if(wn) wn.textContent = 'Welcome back, ' + (u?u.name:'') + ' 👋';
  const h=loadHist();
  document.getElementById('dayNum').textContent=h.length+1;
  document.getElementById('homeStatus').textContent = h.length
    ? `You've completed ${h.length} test day${h.length>1?'s':''}. Last score: ${h[h.length-1].score}/25.`
    : "Day 1 awaits — set your baseline today.";
}
function startTest(){
  cur=0; answers=Array(N).fill(null); qTime=Array(N).fill(0);
  totalStart=Date.now(); lastTick=Date.now();
  clearInterval(clockInt);
  clockInt=setInterval(()=>{
    const s=Math.floor((Date.now()-totalStart)/1000);
    document.getElementById('clock').textContent=String(Math.floor(s/60)).padStart(2,'0')+":"+String(s%60).padStart(2,'0');
  },500);
  show('test'); render();
}
function stopTest(){
  if(confirm("Stop the test and return home? This attempt will NOT be saved.")){
    clearInterval(clockInt); initHome(); show('home');
  }
}
function accumulate(){ if(lastTick!==null){ qTime[cur]+=(Date.now()-lastTick)/1000; lastTick=Date.now(); } }
function tagClass(c){ return c==="Quantitative"?"quant":c==="Logical"?"logic":c==="Verbal"?"verbal":"gk"; }
function render(){
  const q=Q[cur];
  let h=`<span class="tag ${tagClass(q.c)}">${q.c==="GK"?"Business & Marketing GK":q.c}</span>
    <div class="qtext"><b>Q${cur+1}.</b> ${q.t}</div>`;
  q.o.forEach((o,i)=>{ h+=`<button class="opt ${answers[cur]===i?'sel':''}" onclick="pick(${i})"><b>${'ABCD'[i]}</b>${o}</button>`; });
  document.getElementById('qcard').innerHTML=h;
  document.getElementById('prevBtn').disabled=cur===0;
  document.getElementById('nextBtn').disabled=cur===N-1;
  let d="";
  for(let i=0;i<N;i++) d+=`<div class="dot ${answers[i]!==null?'answered':''} ${i===cur?'current':''}" onclick="jump(${i})">${i+1}</div>`;
  document.getElementById('dots').innerHTML=d;
  document.getElementById('count').textContent=answers.filter(a=>a!==null).length;
}
function pick(i){ answers[cur]=i; render(); }
function go(d){ accumulate(); cur=Math.min(N-1,Math.max(0,cur+d)); render(); }
function jump(i){ accumulate(); cur=i; render(); }
function confirmSubmit(){
  const un=answers.filter(a=>a===null).length;
  if(un>0 && !confirm(un+" question(s) unanswered. Submit anyway?")) return;
  submit();
}
function fmt(s){ return s>=60 ? Math.floor(s/60)+"m "+Math.round(s%60)+"s" : Math.round(s)+"s"; }
function submit(){
  accumulate(); clearInterval(clockInt);
  const total=(Date.now()-totalStart)/1000;
  let score=0, cat={Quantitative:[0,8],Logical:[0,7],Verbal:[0,5],GK:[0,5]};
  Q.forEach((q,i)=>{ if(answers[i]===q.a){score++; cat[q.c][0]++;} });
  const avg=total/N;
  const pace = avg>105 ? '<span class="warn">⚠ Lagging — target ~90 sec/question. Drill mental math daily.</span>'
             : avg<40 ? '<span class="warn">⚠ Possibly rushing — under 40 sec/question invites careless errors.</span>'
             : '<span class="ok">✔ Good pacing — right in the placement sweet spot.</span>';
  let rows="";
  Q.forEach((q,i)=>{
    const ya=answers[i]===null?"—":'ABCD'[answers[i]];
    const ok=answers[i]===q.a, slow=qTime[i]>120;
    rows+=`<tr><td>Q${i+1}</td><td>${q.c}</td><td>${ya}</td><td>${'ABCD'[q.a]}</td>
      <td class="${ok?'ok':'bad'}">${ok?'✔':'✘ '+(answers[i]===null?'Skipped':'Wrong')}</td>
      <td class="${slow?'warn':''}">${fmt(qTime[i])}${slow?' ⚠':''}</td></tr>`;
  });
  let sols="";
  Q.forEach((q,i)=>{
    if(answers[i]!==q.a || qTime[i]>120)
      sols+=`<div class="sol"><div class="qn">Q${i+1} — ${answers[i]===q.a?'Correct but slow ('+fmt(qTime[i])+')':'Answer: '+('ABCD'[q.a])+') '+q.o[q.a]}</div>${q.s}</div>`;
  });
  if(!sols) sols='<div class="sol">Flawless — nothing to fix today. 🔥</div>';
  const hist=loadHist(); const day=hist.length+1;
  hist.push({day, date:new Date().toLocaleDateString(), score, q:cat.Quantitative[0], l:cat.Logical[0], v:cat.Verbal[0], g:cat.GK[0], sec:Math.round(total)});
  saveHist(hist);
  const verdict = score>=21?"Outstanding — product-company territory!":score>=16?"Solid — cutoffs are within reach. Push the weakest category tomorrow.":score>=11?"Decent base. Revise categories under 60%.":"Day "+day+" logged. Consistency beats intensity — show up tomorrow.";
  const r=document.getElementById('results');
  r.innerHTML=`
   <div class="home-link"><button class="btn ghost" onclick="location.hash='aptitude'; applyHash();">🏠 Home</button>
     <button class="btn ghost" onclick="location.hash='history'; applyHash();">📈 Analytics</button></div>
   <div class="card center">
     <div class="score-big">${score}/25</div>
     <div style="color:var(--muted); margin-top:4px;">Day ${day} · ${new Date().toLocaleDateString()} · Saved to Analytics ✔</div>
     <p style="margin-top:12px;">${verdict}</p>
   </div>
   <div class="card">
     <h3>⏱ Time Analysis</h3>
     <div class="statgrid">
       <div class="stat"><div class="v">${fmt(total)}</div><div class="l">Total Time</div></div>
       <div class="stat"><div class="v">${fmt(avg)}</div><div class="l">Avg / Question</div></div>
       <div class="stat"><div class="v">${Math.round(score/25*100)}%</div><div class="l">Accuracy</div></div>
     </div>
     <p>${pace}</p>
   </div>
   <div class="card">
     <h3>📊 Category Breakdown</h3>
     <div class="statgrid">
       ${Object.entries(cat).map(([k,v])=>`<div class="stat"><div class="v ${v[0]/v[1]>=0.7?'ok':'bad'}">${v[0]}/${v[1]}</div><div class="l">${k==="GK"?"Business GK":k}</div></div>`).join('')}
     </div>
   </div>
   <div class="card">
     <h3>🗝 Answer Key</h3>
     <div style="overflow-x:auto;"><table>
       <tr><th>Q#</th><th>Category</th><th>Your Ans</th><th>Correct</th><th>Status</th><th>Time</th></tr>${rows}
     </table></div>
   </div>
   <div class="card">
     <h3>💡 Solutions &amp; Shortcuts (wrong or &gt;2 min)</h3>
     <div style="margin-top:12px;">${sols}</div>
   </div>
   <div class="card center">
     <p style="color:var(--muted);">Copy this line to your coach to sync your Progress Dashboard:</p>
     <p style="margin-top:8px; font-weight:700;">Day ${day} → ${score}/25 | Quant ${cat.Quantitative[0]}/8 | Logical ${cat.Logical[0]}/7 | Verbal ${cat.Verbal[0]}/5 | GK ${cat.GK[0]}/5 | ${fmt(total)}</p>
   </div>`;
  show('results');
}
function renderAnalytics(){
  const h=loadHist(); const el=document.getElementById('analyticsBody');
  if(!h.length){ el.innerHTML='<div class="card center"><h3>📈 Analytics</h3><p class="sub" style="margin-top:8px;">No attempts yet under this mobile number. Complete a test to see your trends here.</p></div>'; return; }
  const best=Math.max(...h.map(x=>x.score));
  const avgScore=(h.reduce((a,x)=>a+x.score,0)/h.length).toFixed(1);
  const avgTime=Math.round(h.reduce((a,x)=>a+x.sec,0)/h.length);
  const catAvg=['q','l','v','g'].map(k=>h.reduce((a,x)=>a+x[k],0)/h.length);
  const catMax=[8,7,5,5], catNames=['Quant','Logical','Verbal','Biz GK'];
  const weakest=catNames[catAvg.map((v,i)=>v/catMax[i]).indexOf(Math.min(...catAvg.map((v,i)=>v/catMax[i])))];
  let trend="";
  if(h.length>=2){ const d=h[h.length-1].score-h[h.length-2].score;
    trend=d>0?`<span class="ok">▲ +${d} vs previous day</span>`:d<0?`<span class="bad">▼ ${d} vs previous day</span>`:'<span class="warn">— flat vs previous day</span>'; }
  let bars=h.slice(-14).map(x=>`
    <div class="bar-row"><div class="lbl">Day ${x.day}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.max(8,x.score/25*100)}%">${x.score}</div></div></div>`).join('');
  let catBars=catNames.map((n,i)=>`
    <div class="bar-row"><div class="lbl">${n}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.max(8,catAvg[i]/catMax[i]*100)}%">${Math.round(catAvg[i]/catMax[i]*100)}%</div></div></div>`).join('');
  let rows=h.map(x=>`<tr><td>Day ${x.day}</td><td>${x.date}</td><td><b>${x.score}/25</b></td><td>${x.q}/8</td><td>${x.l}/7</td><td>${x.v}/5</td><td>${x.g}/5</td><td>${fmt(x.sec)}</td></tr>`).join('');
  el.innerHTML=`
   <div class="card">
     <h3>📈 Progress Dashboard</h3>
     <div class="statgrid">
       <div class="stat"><div class="v">${h.length}</div><div class="l">Days Done</div></div>
       <div class="stat"><div class="v">${best}/25</div><div class="l">Best Score</div></div>
       <div class="stat"><div class="v">${avgScore}</div><div class="l">Avg Score</div></div>
       <div class="stat"><div class="v">${fmt(avgTime)}</div><div class="l">Avg Test Time</div></div>
     </div>
     <p>${trend}${trend?' · ':''}Weakest area: <b class="warn">${weakest}</b> — prioritise it in revision.</p>
   </div>
   <div class="card"><h3>Score Trend (last 14 days)</h3><div style="margin-top:12px;">${bars}</div></div>
   <div class="card"><h3>Category Accuracy (all days)</h3><div style="margin-top:12px;">${catBars}</div></div>
   <div class="card"><h3>Full History</h3>
     <div style="overflow-x:auto;"><table>
       <tr><th>Day</th><th>Date</th><th>Score</th><th>Quant</th><th>Logical</th><th>Verbal</th><th>GK</th><th>Time</th></tr>${rows}
     </table></div>
     <button class="btn ghost" onclick="if(confirm('Erase ALL test history for this mobile number?')){saveHist([]); renderAnalytics(); initHome();}">🗑 Reset History</button>
   </div>`;
}

/* ══════════════════════════════════════════════════════
   AI MOCK GD & PI  (asks questions → you type → auto-marks)
   ══════════════════════════════════════════════════════ */
const GD_TOPICS=[
 "Is Artificial Intelligence a bigger job creator or job destroyer for India?",
 "UPI going global — can India export its digital public infrastructure?",
 "Startups vs. corporate jobs: what should a fresh MBA choose?",
 "'Make in India' vs. 'Assemble in India' — are we truly manufacturing?",
 "Sustainability and profit: can Indian businesses afford to be green?",
 "Influencer marketing: the death of traditional advertising?",
 "India as the world's 3rd largest economy — hype or inevitability?",
 "Work from home is dead. Agree or disagree?",
 "EV adoption in India: infrastructure problem or mindset problem?",
 "Should social media platforms be regulated like publishers?",
 "Rural markets are the next battleground for Indian FMCG. Discuss.",
 "Ethics in advertising: dark patterns and surrogate ads in India."
];
const PI_SETS=[
 ["Tell me about yourself in 90 seconds.","Why MBA, and why this specialisation?","A brand you admire and why — analyse its positioning.","Where do you see yourself in 5 years?"],
 ["Walk me through your resume.","What's your biggest failure and what did it teach you?","Pitch any product to me in 60 seconds.","Why should we hire you over other candidates?"],
 ["What business news did you read this week? Your take?","Describe a time you led a team under pressure.","Which Indian company's strategy impresses you most right now?","What are your salary expectations and why?"],
 ["What differentiates marketing from sales?","Tell me about a conflict you resolved in a group.","If you were CEO of a struggling retail chain, what are your first 3 moves?","What's your Plan B if placements don't work out?"]
];
function weekIdx(){ return Math.floor(Date.now()/(7*24*3600*1000)); }
function loadR(){ try{ return JSON.parse(localStorage.getItem(userKey('mbaGdPiRatings'))||'[]'); }catch(e){ return []; } }
function saveR(r){ try{ localStorage.setItem(userKey('mbaGdPiRatings'), JSON.stringify(r)); }catch(e){} }

/* ---------- mock state ---------- */
let mock=null;   // {type, questions:[], answers:[], idx}

function startMock(type){
  stopMedia();
  const w=weekIdx();
  let questions;
  if(type==='PI'){
    questions = PI_SETS[w%PI_SETS.length].slice();
  } else {
    const topic=GD_TOPICS[w%GD_TOPICS.length];
    questions = [
      'GD TOPIC: "'+topic+'"\n\nGive your OPENING statement — define and frame the topic in 2–3 sentences.',
      'Make your strongest point IN FAVOUR of the motion, with a reason or real example.',
      'Now argue the OTHER SIDE — a counter-point or rebuttal, acknowledging the group.',
      'Give your balanced CONCLUSION and the single key takeaway.'
    ];
  }
  mock={type:type, questions:questions, answers:Array(questions.length).fill(''), idx:0};
  renderMock();
}
/* ---------- speech: AI speaks the question, you answer by voice ---------- */
let recog=null, listening=false;
function srSupported(){ return ('webkitSpeechRecognition' in window)||('SpeechRecognition' in window); }
function speakText(text){
  try{
    if(!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text); u.lang='en-IN'; u.rate=1; speechSynthesis.speak(u);
  }catch(e){}
}
function speakCurrent(){ if(mock) speakText(mock.questions[mock.idx]); }
function stopMedia(){ try{ if('speechSynthesis' in window) speechSynthesis.cancel(); }catch(e){} stopListen(); }
function updateMicBtn(){
  const b=document.getElementById('micBtn');
  if(b){ b.textContent=listening?'⏹ Stop answering':'🎤 Start answering'; b.classList.toggle('stop',listening); }
  const s=document.getElementById('micState'); if(s) s.textContent=listening?'● Listening… speak now':'';
}
function toggleListen(){
  if(listening){ stopListen(); return; }
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){ alert('Voice input needs Google Chrome or Microsoft Edge (and the page opened over https). You can type in the box for now.'); return; }
  try{ if('speechSynthesis' in window) speechSynthesis.cancel(); }catch(e){}
  recog=new SR(); recog.lang='en-IN'; recog.interimResults=true; recog.continuous=true;
  let base=(mock.answers[mock.idx]||'');
  recog.onresult=e=>{
    let interim='';
    for(let i=e.resultIndex;i<e.results.length;i++){
      const tr=e.results[i][0].transcript;
      if(e.results[i].isFinal) base+=(base&&!/\s$/.test(base)?' ':'')+tr; else interim+=tr;
    }
    mock.answers[mock.idx]=base.trim();
    const box=document.getElementById('liveTranscript');
    if(box) box.textContent=(base+' '+interim).trim()||'…';
  };
  recog.onerror=()=>{ listening=false; updateMicBtn(); };
  recog.onend=()=>{ listening=false; updateMicBtn(); };
  try{ recog.start(); listening=true; updateMicBtn(); }catch(e){}
}
function stopListen(){ if(recog){ try{recog.stop();}catch(e){} recog=null; } listening=false; updateMicBtn(); }

function renderMock(){
  const m=mock, el=document.getElementById('gdpiBody');
  const q=m.questions[m.idx];
  const dots=m.questions.map((_,i)=>`<div class="dot ${(m.answers[i]||'').trim()?'answered':''} ${i===m.idx?'current':''}">${i+1}</div>`).join('');
  const supported=srSupported();
  el.innerHTML=`
    <div class="card">
      <div class="topbar">
        <span class="tag ${m.type==='GD'?'logic':'verbal'}">${m.type==='GD'?'AI GD Mock':'AI PI Mock'}</span>
        <div class="timer" style="font-size:.85rem;">Question ${m.idx+1} / ${m.questions.length}</div>
      </div>
      <div class="dots">${dots}</div>
      <div class="gd-topic"><b style="color:var(--accent);">${m.type==='GD'?'🧑‍⚖️ Moderator:':'🧑‍💼 Interviewer:'}</b>
        <div class="qtext" style="margin-top:8px; white-space:pre-line;">${q}</div>
        <button class="btn ghost" style="margin-top:6px;" onclick="speakCurrent()">🔊 Hear it again</button></div>
      <div class="center" style="margin:18px 0;">
        <button class="btn" id="micBtn" onclick="toggleListen()">🎤 Start answering</button>
        <div id="micState" style="color:var(--red); font-weight:700; margin-top:8px; min-height:18px;"></div>
      </div>
      <label style="font-size:.72rem;color:var(--muted);text-transform:uppercase;letter-spacing:.5px;">${supported?'Live transcript (what the AI heard)':'Voice not supported here — type your answer'}</label>
      ${supported
        ? `<div id="liveTranscript" style="background:var(--card2); border:1px solid #334155; border-radius:8px; padding:12px; min-height:80px; line-height:1.5; white-space:pre-wrap;">${(m.answers[m.idx]||'').trim()||'…'}</div>`
        : `<textarea id="mockAns" style="min-height:110px;" oninput="mock.answers[mock.idx]=this.value;">${m.answers[m.idx]||''}</textarea>`}
      <div class="nav">
        <button class="btn ghost" onclick="mockNav(-1)" ${m.idx===0?'disabled':''}>← Previous</button>
        ${m.idx<m.questions.length-1
          ? '<button class="btn" onclick="mockNav(1)">Next question →</button>'
          : '<button class="btn" onclick="finishMock()">Finish &amp; Get Marks ✔</button>'}
      </div>
      <div style="margin-top:12px;"><button class="btn stop" onclick="quitMock()">⏹ Quit</button></div>
    </div>`;
  speakText(q); // AI reads the question aloud
}
function saveMockCurrent(){ const t=document.getElementById('mockAns'); if(t&&mock) mock.answers[mock.idx]=t.value; }
function mockNav(d){ stopMedia(); saveMockCurrent(); mock.idx=Math.min(mock.questions.length-1,Math.max(0,mock.idx+d)); renderMock(); }
function quitMock(){ stopMedia(); if(confirm('Quit this mock round? Your answers won\'t be saved.')){ mock=null; renderGDPI(); } else { renderMock(); } }

/* ---------- built-in scoring engine ---------- */
function clampScore(x){ return Math.max(2, Math.min(10, Math.round(x))); }
function scoreAnswer(text, type){
  const t=(text||'').trim();
  const words = t ? t.split(/\s+/) : [];
  const wc = words.length;
  const lower = ' '+t.toLowerCase().replace(/[^a-z0-9%. ]/g,' ')+' ';
  const sentences = t.split(/[.!?]+/).filter(s=>s.trim().length>0);
  const cnt = arr => arr.reduce((a,w)=>a+(lower.split(w).length-1),0);
  const fillers   = cnt([' um ',' uh ',' like ',' basically ',' actually ',' you know ',' i mean ',' sort of ',' kind of ',' stuff ',' things ']);
  const hedges    = cnt([' maybe ',' i think ',' i guess ',' probably ',' not sure ',' perhaps ',' might ',' possibly ']);
  const structure = cnt([' firstly ',' secondly ',' first ',' second ',' third ',' however ',' moreover ',' furthermore ',' therefore ',' in conclusion ',' to conclude ',' on the other hand ',' additionally ',' finally ',' because ',' for example ',' for instance ']);
  const hasData   = /\d/.test(t) || / percent | crore | lakh | billion | million | market share /.test(lower);
  const hasExample= / for example | for instance | such as | like when | e g | example /.test(lower);
  const assertive = cnt([' i believe ',' i am confident ',' clearly ',' definitely ',' strongly ',' i will ',' i can ']);
  const leadGD    = cnt([' i agree ',' building on ',' as mentioned ',' good point ',' to add ',' i would add ',' we should ',' as a group ',' listening ',' others ',' point about ']);
  const leadPI    = cnt([' i led ',' i took ',' i decided ',' i organized ',' i initiated ',' my team ',' we ',' responsibility ',' i managed ',' i handled ',' i drove ']);

  let content=3;
  if(wc>=40) content+=2; if(wc>=80) content+=1; if(wc>=130) content+=1;
  content+=Math.min(2,structure);
  if(hasData) content+=1; if(hasExample) content+=1;
  content=clampScore(content);

  let comm=5;
  comm-=Math.min(3,fillers);
  if(sentences.length>=2) comm+=2; if(sentences.length>=4) comm+=1;
  const avgLen = wc/Math.max(1,sentences.length);
  if(avgLen>=8 && avgLen<=26) comm+=1;
  if(wc<20) comm-=2;
  comm=clampScore(comm);

  let conf=6;
  conf-=Math.min(3,hedges);
  if(wc<25) conf-=2;
  conf+=Math.min(2,assertive);
  if(wc>=60) conf+=1;
  conf=clampScore(conf);

  let lead=4;
  lead+=Math.min(3, type==='GD'?leadGD:leadPI);
  if(wc>=50) lead+=1;
  lead+=Math.min(2,structure);
  lead=clampScore(lead);

  const tips=[];
  if(wc<40) tips.push('expand your answer — aim for 60–120 words');
  if(fillers>=2) tips.push('cut filler words (um, like, basically)');
  if(hedges>=2) tips.push('sound more decisive — drop "maybe / I think"');
  if(!structure) tips.push('signpost with firstly / however / in conclusion');
  if(!hasData && !hasExample) tips.push('back a claim with a number or example');
  if(type==='GD' && leadGD===0) tips.push('acknowledge the group ("building on that…")');
  if(type==='PI' && leadPI===0) tips.push('show ownership ("I led / I decided…")');
  
