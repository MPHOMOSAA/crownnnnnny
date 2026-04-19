/* CROWN LINE CHAUFFEURS — script.js v4 */

/* ══ LAMBORGHINI CURSOR ══ */
(function(){
  if(window.innerWidth<=768)return;
  const lamboB64=typeof LAMBO_CURSOR!=='undefined'?LAMBO_CURSOR:'';
  if(!lamboB64)return;
  document.documentElement.style.setProperty('--lambo-cursor',`url("data:image/png;base64,${lamboB64}") 20 20, auto`);
})();

/* ══ BOOKING STORAGE ══ */
const BK_KEY='crownline_bookings_v1';
function getBookings(){try{const s=localStorage.getItem(BK_KEY);return s?JSON.parse(s):[]}catch{return[]}}
function saveBookings(b){try{localStorage.setItem(BK_KEY,JSON.stringify(b))}catch{}}

/* ══ SWIRL CANVAS BACKGROUND ══ */
(function(){
  const cv=document.getElementById('bgCanvas'),ctx=cv.getContext('2d');
  let W,H;
  function rsz(){W=cv.width=innerWidth;H=cv.height=innerHeight}
  rsz();addEventListener('resize',rsz);

  // Color palette: gold, orange, amber, rose-gold, cream
  const COLORS=[
    [245,197,24],   // gold
    [232,145,26],   // orange
    [255,159,28],   // amber
    [210,120,15],   // deep orange
    [255,220,100],  // cream gold
    [200,160,50],   // antique gold
  ];

  /* Spiral particle - dots that follow a spiral path */
  class SpiralDot{
    constructor(){this.rst(true)}
    rst(init){
      this.cx=Math.random()*W;
      this.cy=Math.random()*H;
      this.a=Math.random()*Math.PI*2;
      this.r=init?Math.random()*100+10:5;
      this.rMax=Math.random()*180+60;
      this.rSpeed=Math.random()*0.35+0.08;
      this.aSpeed=(Math.random()-0.5)*0.025+0.01;
      this.c=COLORS[Math.floor(Math.random()*COLORS.length)];
      this.size=Math.random()*1.4+0.4;
      this.alpha=0;
      this.life=0;
      this.maxLife=Math.random()*300+150;
    }
    upd(){
      this.a+=this.aSpeed;
      this.r+=this.rSpeed;
      this.life++;
      const p=this.life/this.maxLife;
      this.alpha=Math.sin(p*Math.PI)*0.35;
      if(this.r>this.rMax||this.life>this.maxLife)this.rst(false);
    }
    drw(){
      const x=this.cx+Math.cos(this.a)*this.r;
      const y=this.cy+Math.sin(this.a)*this.r;
      ctx.beginPath();
      ctx.arc(x,y,this.size,0,Math.PI*2);
      ctx.fillStyle=`rgba(${this.c[0]},${this.c[1]},${this.c[2]},${this.alpha})`;
      ctx.fill();
    }
  }

  /* Swirl arc - actual curving arc segments */
  class SwirlArc{
    constructor(){this.rst()}
    rst(){
      this.cx=Math.random()*W;
      this.cy=Math.random()*H;
      this.r=Math.random()*120+30;
      this.startA=Math.random()*Math.PI*2;
      this.arcLen=Math.PI*(0.5+Math.random()*2.5);
      this.progress=0;
      this.speed=0.003+Math.random()*0.005;
      this.c=COLORS[Math.floor(Math.random()*COLORS.length)];
      this.maxAlpha=Math.random()*0.12+0.03;
      this.lw=Math.random()*1.2+0.3;
      this.life=0;
      this.maxLife=Math.random()*250+100;
    }
    upd(){
      this.progress=Math.min(1,this.progress+this.speed);
      this.life++;
      if(this.life>this.maxLife)this.rst();
    }
    drw(){
      const p=this.life/this.maxLife;
      const alpha=this.maxAlpha*Math.sin(p*Math.PI);
      const endA=this.startA+this.arcLen*this.progress;
      ctx.beginPath();
      ctx.arc(this.cx,this.cy,this.r,this.startA,endA);
      ctx.strokeStyle=`rgba(${this.c[0]},${this.c[1]},${this.c[2]},${alpha})`;
      ctx.lineWidth=this.lw;
      ctx.stroke();
    }
  }

  /* Flowing swirl line - bezier curve that sweeps */
  class FlowLine{
    constructor(){this.rst()}
    rst(){
      this.x1=Math.random()*W;
      this.y1=Math.random()*H;
      this.cpx=Math.random()*W;
      this.cpy=Math.random()*H;
      this.x2=Math.random()*W;
      this.y2=Math.random()*H;
      this.progress=0;
      this.speed=0.002+Math.random()*0.004;
      this.c=COLORS[Math.floor(Math.random()*COLORS.length)];
      this.maxAlpha=Math.random()*0.08+0.02;
      this.lw=Math.random()*0.8+0.2;
      this.life=0;
      this.maxLife=Math.random()*400+200;
    }
    upd(){
      this.progress=Math.min(1,this.progress+this.speed);
      this.life++;
      if(this.life>this.maxLife)this.rst();
    }
    drw(){
      const p=this.life/this.maxLife;
      const alpha=this.maxAlpha*Math.sin(p*Math.PI);
      // Draw bezier up to progress point
      const steps=Math.floor(this.progress*40);
      if(steps<2)return;
      ctx.beginPath();
      for(let i=0;i<=steps;i++){
        const t=i/40;
        const mt=1-t;
        const x=mt*mt*this.x1+2*mt*t*this.cpx+t*t*this.x2;
        const y=mt*mt*this.y1+2*mt*t*this.cpy+t*t*this.y2;
        i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
      }
      ctx.strokeStyle=`rgba(${this.c[0]},${this.c[1]},${this.c[2]},${alpha})`;
      ctx.lineWidth=this.lw;
      ctx.stroke();
    }
  }

  const spirals=Array.from({length:90},()=>new SpiralDot());
  const arcs=Array.from({length:18},()=>new SwirlArc());
  const flows=Array.from({length:12},()=>new FlowLine());

  (function loop(){
    ctx.clearRect(0,0,W,H);
    spirals.forEach(s=>{s.upd();s.drw()});
    arcs.forEach(a=>{a.upd();a.drw()});
    flows.forEach(f=>{f.upd();f.drw()});
    requestAnimationFrame(loop);
  })();
})();

/* ══ BETTER CAR IMAGE URLS ══ */
// Using verified Unsplash photo IDs matched to car types
const IMGS={
  // Mercedes-Benz S-Class (dark luxury sedan)
  merc_s:   'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=800&auto=format&fit=crop&q=70',
  // BMW 7 Series (executive saloon)
  bmw7:     'https://images.unsplash.com/photo-1543796076-02e8a9e62f9e?w=800&auto=format&fit=crop&q=70',
  // Range Rover (luxury SUV, British)
  rr_vogue: 'https://images.unsplash.com/photo-1469285994282-454ceb49e63c?w=800&auto=format&fit=crop&q=70',
  // Bentley Continental GT
  bentley:  'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&auto=format&fit=crop&q=70',
  // Lamborghini Urus (orange SUV)
  lambo:    'https://images.unsplash.com/photo-1553440569-bcc63803a83d?w=800&auto=format&fit=crop&q=70',
  // Mercedes-AMG GT (sports car)
  amg_gt:   'https://images.unsplash.com/photo-1617654112368-307921291f42?w=800&auto=format&fit=crop&q=70',
  // Audi A8 L (luxury sedan front)
  audi_a8:  'https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?w=800&auto=format&fit=crop&q=70',
  // Cadillac Escalade
  escalade: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&auto=format&fit=crop&q=70',
  // BMW M4 (coupe sports)
  bmw_m4:   'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&auto=format&fit=crop&q=70',
  // BMW M2 (compact sports)
  bmw_m2:   'https://images.unsplash.com/photo-1617531653332-bd46c16f4b28?w=800&auto=format&fit=crop&q=70',
  // BMW M8 (gran coupe)
  bmw_m8:   'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=70',
  // Mercedes C200 (compact executive)
  merc_c:   'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&auto=format&fit=crop&q=70',
  // Mercedes Maybach S (ultra luxury)
  maybach:  'https://images.unsplash.com/photo-1567818735868-e71b99932e29?w=800&auto=format&fit=crop&q=70',
  // Rolls-Royce Cullinan (black badge SUV)
  cullinan: 'https://images.unsplash.com/photo-1631295868223-63265b40d9e4?w=800&auto=format&fit=crop&q=70',
  // Mercedes V-Class (luxury van interior)
  vclass:   'https://images.unsplash.com/photo-1553440569-bcc63803a83d?w=800&auto=format&fit=crop&q=70',
  // Mercedes Viano (MPV)
  viano:    'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=800&auto=format&fit=crop&q=70',
  // Porsche Panamera
  panamera: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=70',
  // Rolls-Royce Ghost
  rr_ghost: 'https://images.unsplash.com/photo-1567818735868-e71b99932e29?w=800&auto=format&fit=crop&q=70',
};
const FB='https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=60';

/* ══ CAR DATA WITH BRANDS ══ */
const LS_KEY='crownline_v4_cars';
const DEFAULT_CARS=[
  {id:1,  name:'Mercedes-Benz S-Class',      brand:'Mercedes-Benz', year:2023, category:'luxury', transmission:'Automatic', seats:4, price:4500, image:IMGS.merc_s,   description:'The pinnacle of German luxury. Massaging seats, Burmester sound system, and an air of royalty that commands every street.'},
  {id:2,  name:'BMW 7 Series',               brand:'BMW',           year:2023, category:'luxury', transmission:'Automatic', seats:4, price:3800, image:IMGS.bmw7,     description:'Executive presence meets Bavarian precision. The ultimate luxury saloon with world-class driver assistance technology.'},
  {id:3,  name:'Range Rover Vogue',          brand:'Range Rover',   year:2023, category:'suv',    transmission:'Automatic', seats:5, price:4200, image:IMGS.rr_vogue, description:'British luxury redefined. The Vogue commands the road with regal composure and unmistakeable presence.'},
  {id:4,  name:'Bentley Continental GT',     brand:'Bentley',       year:2023, category:'luxury', transmission:'Automatic', seats:4, price:8500, image:IMGS.bentley,  description:'Handcrafted in Crewe, England. The Continental GT is art in motion — a grand tourer that makes every journey theatre.'},
  {id:5,  name:'Lamborghini Urus',           brand:'Lamborghini',   year:2023, category:'sport',  transmission:'Automatic', seats:4, price:9800, image:IMGS.lambo,    description:'When luxury meets supercar DNA. The Urus redefines what an SUV can be — visceral, fast, and impossibly dramatic.'},
  {id:6,  name:'Mercedes-AMG GT',            brand:'Mercedes-Benz', year:2023, category:'sport',  transmission:'Automatic', seats:2, price:7500, image:IMGS.amg_gt,   description:'Pure performance. Pure drama. The AMG GT is for moments when your arrival should turn every head in the room.'},
  {id:7,  name:'Audi A8 L',                  brand:'Audi',          year:2023, category:'sedan',  transmission:'Automatic', seats:4, price:3200, image:IMGS.audi_a8,  description:'Four-wheel steering, predictive suspension, and a cabin of unmatched refinement. A marvel of engineering.'},
  {id:8,  name:'Cadillac Escalade',          brand:'Cadillac',      year:2023, category:'suv',    transmission:'Automatic', seats:7, price:5200, image:IMGS.escalade, description:'The definition of American luxury. Bold, commanding, and spacious — perfect for VIP group transport.'},
  {id:9,  name:'BMW M4 Competition',         brand:'BMW',           year:2023, category:'sport',  transmission:'Automatic', seats:4, price:5800, image:IMGS.bmw_m4,   description:'Track-bred aggression dressed in luxury. The M4 Competition delivers intoxicating performance.'},
  {id:10, name:'BMW M2',                     brand:'BMW',           year:2023, category:'sport',  transmission:'Manual',    seats:4, price:4200, image:IMGS.bmw_m2,   description:'Raw, rear-wheel-drive perfection. The M2 is the purists\' choice — compact, angry, and phenomenally fun.'},
  {id:11, name:'BMW M8 Gran Coupé',          brand:'BMW',           year:2023, category:'luxury', transmission:'Automatic', seats:4, price:6800, image:IMGS.bmw_m8,   description:'Where grand touring meets M-power. BMW\'s most dramatic luxury statement.'},
  {id:12, name:'Mercedes-Benz C 200',        brand:'Mercedes-Benz', year:2023, category:'sedan',  transmission:'Automatic', seats:4, price:2400, image:IMGS.merc_c,   description:'Compact luxury perfected. The new C-Class brings S-Class technology to an accessible, elegant form.'},
  {id:13, name:'Mercedes-Maybach S-Class',   brand:'Mercedes-Benz', year:2023, category:'luxury', transmission:'Automatic', seats:4, price:12000,image:IMGS.maybach,  description:'Ultra-luxury redefined. The Maybach is built for those who demand the absolute finest in space and opulence.'},
  {id:14, name:'Rolls-Royce Cullinan',       brand:'Rolls-Royce',   year:2023, category:'luxury', transmission:'Automatic', seats:5, price:18000,image:IMGS.cullinan, description:'The world\'s finest luxury SUV. No road is unworthy of the Cullinan\'s effortless touring ability.'},
  {id:15, name:'Mercedes-Benz V-Class',      brand:'Mercedes-Benz', year:2023, category:'van',    transmission:'Automatic', seats:7, price:3500, image:IMGS.vclass,   description:'The luxury van of choice. Business-class comfort and executive styling for airport and group transfers.'},
  {id:16, name:'Mercedes-Benz Viano',        brand:'Mercedes-Benz', year:2022, category:'van',    transmission:'Automatic', seats:8, price:3200, image:IMGS.viano,    description:'Spacious and refined. The Viano seats up to 8 passengers in premium comfort — ideal for families and groups.'},
  {id:17, name:'Porsche Panamera Turbo',     brand:'Porsche',       year:2023, category:'sedan',  transmission:'Automatic', seats:4, price:5500, image:IMGS.panamera, description:'The sport saloon that refused to compromise. Athletic, elegant, and devastatingly fast.'},
  {id:18, name:'Rolls-Royce Ghost',          brand:'Rolls-Royce',   year:2022, category:'luxury', transmission:'Automatic', seats:4, price:16000,image:IMGS.rr_ghost, description:'Post Opulent. The Ghost is Rolls-Royce\'s most contemporary statement — reserved yet magnificent.'},
];

function getCars(){try{const s=localStorage.getItem(LS_KEY);return s?JSON.parse(s):[...DEFAULT_CARS]}catch{return[...DEFAULT_CARS]}}
function saveCars(c){try{localStorage.setItem(LS_KEY,JSON.stringify(c))}catch{}}
if(!localStorage.getItem(LS_KEY))saveCars(DEFAULT_CARS);

/* ══ NAVBAR & NAV ══ */
addEventListener('scroll',()=>document.getElementById('navbar').classList.toggle('scrolled',scrollY>20));
const ham=document.getElementById('hamburger'),navEl=document.getElementById('navLinks');
ham.addEventListener('click',()=>{ham.classList.toggle('open');navEl.classList.toggle('open')});
document.querySelectorAll('.nav-link,.nav-book').forEach(el=>el.addEventListener('click',()=>{ham.classList.remove('open');navEl.classList.remove('open')}));

/* ══ PAGE TRANSITION ══ */
let busy=false;
function navigateTo(pg){
  if(busy)return;
  const cur=document.querySelector('.page.active');
  if(cur&&cur.id==='page-'+pg)return;
  busy=true;
  const w=document.getElementById('pageWipe');
  w.className='page-wipe';
  void w.offsetWidth;
  w.classList.add('wi');
  setTimeout(()=>{
    cur&&cur.classList.remove('active');
    const t=document.getElementById('page-'+pg);
    if(t){t.classList.add('active');scrollTo({top:0,behavior:'instant'})}
    document.querySelectorAll('.nav-link').forEach(l=>l.classList.toggle('active',l.dataset.page===pg));
    if(pg==='fleet')renderFleet('all');
    if(pg==='contact')initBookingCalendar();
    void w.offsetWidth;
    w.className='page-wipe wo';
    setTimeout(()=>{w.className='page-wipe';busy=false;triggerReveal()},360);
  },360);
}

/* ══ REVEAL ══ */
function triggerReveal(){
  const obs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');obs.unobserve(e.target)}})},{threshold:.08});
  document.querySelectorAll('.page.active .reveal,.page.active .reveal-right,.page.active .reveal-up').forEach(el=>obs.observe(el));
}

/* ══ COUNTERS ══ */
function animateStats(){
  document.querySelectorAll('.stat-num').forEach(el=>{
    const t=parseInt(el.dataset.target,10);let c=0;
    const step=Math.max(1,Math.floor(t/60));
    const tm=setInterval(()=>{c=Math.min(c+step,t);el.textContent=c.toLocaleString();if(c>=t)clearInterval(tm)},16);
  });
}

/* ══ FLEET — TWO-TIER FILTERING ══ */
let activeFilter='all',activeBrand='all';

function getBrandsForCategory(cat){
  const cars=getCars();
  const filtered=cat==='all'?cars:cars.filter(c=>c.category===cat);
  const brands=[...new Set(filtered.map(c=>c.brand))].sort();
  return brands;
}

function renderFleet(filter,brand='all'){
  activeFilter=filter;activeBrand=brand;
  const grid=document.getElementById('fleetGrid'),empty=document.getElementById('fleetEmpty');
  const brandBar=document.getElementById('fleetBrandBar');
  let cars=getCars();
  let filtered=filter==='all'?cars:cars.filter(c=>c.category===filter);
  if(brand&&brand!=='all')filtered=filtered.filter(c=>c.brand===brand);

  // Update category buttons
  document.querySelectorAll('#fleetCatFilters .filter-btn').forEach(b=>b.classList.toggle('active',b.dataset.filter===filter));

  // Show/hide brand bar
  const brands=getBrandsForCategory(filter);
  if(brands.length>1){
    brandBar.style.display='flex';
    brandBar.innerHTML='<button class="brand-btn '+(activeBrand==='all'?'active':'')+'" data-brand="all" onclick="renderFleet(\''+filter+'\',\'all\')">All</button>'+
      brands.map(b=>`<button class="brand-btn ${activeBrand===b?'active':''}" data-brand="${b}" onclick="renderFleet('${filter}','${b}')">${b}</button>`).join('');
  }else{
    brandBar.style.display='none';
  }

  if(!filtered.length){grid.innerHTML='';empty.style.display='block';return}
  empty.style.display='none';

  // Group by brand if showing all brands in a category
  let html='';
  if(brand==='all'&&filter!=='all'){
    const brandGroups={};
    filtered.forEach(car=>{
      if(!brandGroups[car.brand])brandGroups[car.brand]=[];
      brandGroups[car.brand].push(car);
    });
    Object.entries(brandGroups).forEach(([bName,bCars])=>{
      html+=`<div class="brand-group-header"><span>${bName}</span><span class="bg-count">${bCars.length} vehicle${bCars.length>1?'s':''}</span></div>`;
      bCars.forEach(car=>{html+=carCardHTML(car)});
    });
  }else{
    html=filtered.map(carCardHTML).join('');
  }

  grid.innerHTML=html;
  setTimeout(triggerReveal,50);
}

function carCardHTML(car){
  return`<div class="car-card" onclick="openModal(${car.id})">
    <div class="car-img-wrap">
      <img src="${car.image}" alt="${car.name}" loading="lazy" onerror="this.onerror=null;this.src='${FB}'"/>
      <div class="car-badge">${cap(car.category)}</div>
    </div>
    <div class="car-body">
      <p class="car-year">${car.year} &bull; ${car.brand}</p>
      <h3 class="car-name">${car.name}</h3>
      <div class="car-specs">
        <span class="spec-tag"><i class="fas fa-cog"></i> ${car.transmission}</span>
        <span class="spec-tag"><i class="fas fa-user-group"></i> ${car.seats} Seats</span>
      </div>
      <div class="car-footer">
        <div class="car-price">R${car.price.toLocaleString()}<small>Per Day</small></div>
        <span class="car-cta">View <i class="fas fa-arrow-right"></i></span>
      </div>
    </div>
  </div>`;
}

document.querySelectorAll('#fleetCatFilters .filter-btn').forEach(b=>
  b.addEventListener('click',()=>renderFleet(b.dataset.filter,'all'))
);

/* ══ MODAL ══ */
function openModal(id){
  const car=getCars().find(c=>c.id==id);if(!car)return;
  const img=document.getElementById('modalImg');
  img.src=car.image;img.onerror=()=>{img.onerror=null;img.src=FB};
  document.getElementById('modalName').textContent=car.name;
  document.getElementById('modalYear').textContent=`${car.year} · ${car.brand}`;
  document.getElementById('modalCategory').textContent=cap(car.category);
  document.getElementById('modalDesc').textContent=car.description;
  document.getElementById('modalPrice').textContent=`R${car.price.toLocaleString()} / Day`;
  document.getElementById('modalSpecs').innerHTML=`
    <span class="spec-tag"><i class="fas fa-cog"></i> ${car.transmission}</span>
    <span class="spec-tag"><i class="fas fa-user-group"></i> ${car.seats} Seats</span>
    <span class="spec-tag"><i class="fas fa-tag"></i> ${cap(car.category)}</span>`;
  document.getElementById('carModal').classList.add('open');
  document.body.style.overflow='hidden';
}
function closeCarModal(){document.getElementById('carModal').classList.remove('open');document.body.style.overflow=''}
document.getElementById('carModal').addEventListener('click',function(e){if(e.target===this)closeCarModal()});

/* ══ BOOKING CALENDAR ══ */
let calYear,calMonth;

function getBookedDates(){
  const bks=getBookings();
  const confirmed=bks.filter(b=>b.status==='confirmed').map(b=>b.date);
  const pending=bks.filter(b=>b.status==='pending').map(b=>b.date);
  return{confirmed,pending};
}

function checkDateAvailability(dateStr){
  const status=document.getElementById('dateStatus');
  if(!dateStr){status.style.display='none';return}
  const {confirmed,pending}=getBookedDates();
  const today=new Date().toISOString().split('T')[0];
  if(dateStr<today){
    status.className='date-status taken';
    status.textContent='This date has passed.';return;
  }
  if(confirmed.includes(dateStr)){
    status.className='date-status taken';
    status.textContent='⚠ This date is fully booked. Please choose another.';
  }else if(pending.includes(dateStr)){
    status.className='date-status pending';
    status.textContent='⏳ This date has a pending booking — availability not guaranteed.';
  }else{
    status.className='date-status avail';
    status.textContent='✓ This date is available!';
  }
}

function initBookingCalendar(){
  const now=new Date();
  calYear=now.getFullYear();calMonth=now.getMonth();
  renderCalendar();
  // Set min date on booking input
  const inp=document.getElementById('bookingDate');
  if(inp)inp.min=now.toISOString().split('T')[0];
}

function calNav(dir){calMonth+=dir;if(calMonth>11){calMonth=0;calYear++}if(calMonth<0){calMonth=11;calYear--}renderCalendar()}

function renderCalendar(){
  const cont=document.getElementById('availCalendar');
  if(!cont)return;
  const {confirmed,pending}=getBookedDates();
  const today=new Date();
  const todayStr=today.toISOString().split('T')[0];
  const firstDay=new Date(calYear,calMonth,1).getDay();
  const daysInMonth=new Date(calYear,calMonth+1,0).getDate();
  const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const dayNames=['Su','Mo','Tu','We','Th','Fr','Sa'];
  const selected=document.getElementById('bookingDate')?.value||'';

  let html=`<div class="cal-header">
    <button class="cal-nav" onclick="calNav(-1)"><i class="fas fa-chevron-left"></i></button>
    <span class="cal-month-label">${monthNames[calMonth]} ${calYear}</span>
    <button class="cal-nav" onclick="calNav(1)"><i class="fas fa-chevron-right"></i></button>
  </div>`;
  dayNames.forEach(d=>{html+=`<div class="cal-day-label">${d}</div>`});

  // Empty cells before first day
  for(let i=0;i<firstDay;i++)html+=`<div class="cal-day empty"></div>`;

  for(let d=1;d<=daysInMonth;d++){
    const ds=`${calYear}-${String(calMonth+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    let cls='cal-day';
    if(ds===todayStr)cls+=' today';
    if(ds<todayStr)cls+=' past';
    else if(confirmed.includes(ds))cls+=' taken';
    else if(pending.includes(ds))cls+=' pending';
    if(ds===selected)cls+=' selected';
    const onclick=!ds<todayStr&&!confirmed.includes(ds)?`onclick="selectCalDay('${ds}')"`:'';
    html+=`<div class="${cls}" ${onclick}>${d}</div>`;
  }

  html+=`<div class="cal-legend" style="grid-column:1/-1">
    <div class="cal-legend-item"><div class="cal-legend-dot" style="background:linear-gradient(135deg,#E8911A,#F5C518)"></div>Today</div>
    <div class="cal-legend-item"><div class="cal-legend-dot" style="background:#ff6b6b"></div>Fully Booked</div>
    <div class="cal-legend-item"><div class="cal-legend-dot" style="background:#E8911A;opacity:.6"></div>Pending</div>
    <div class="cal-legend-item"><div class="cal-legend-dot" style="background:linear-gradient(135deg,#E8911A,#F5C518)"></div>Selected</div>
  </div>`;

  cont.innerHTML=html;
}

function selectCalDay(ds){
  const inp=document.getElementById('bookingDate');
  if(inp){inp.value=ds;checkDateAvailability(ds)}
  renderCalendar();
}

/* ══ FORM SUBMIT / BOOKING ══ */
function handleForm(e){
  e.preventDefault();
  const form=document.getElementById('contactForm');
  const data=new FormData(form);
  const dateInp=document.getElementById('bookingDate');
  const date=dateInp?dateInp.value:'';
  const {confirmed}=getBookedDates();
  if(date&&confirmed.includes(date)){
    showToast('⚠ That date is fully booked. Please select another.',true);
    return;
  }
  // Create booking record
  const nameInp=form.querySelector('input[type="text"]');
  const phoneInp=form.querySelector('input[type="tel"]');
  const emailInp=form.querySelector('input[type="email"]');
  const serviceInp=form.querySelectorAll('select')[0];
  const cityInp=form.querySelectorAll('select')[1];
  const vehicleInp=form.querySelectorAll('select')[2];
  const msgInp=form.querySelector('textarea');

  const booking={
    id:Date.now(),
    clientName:nameInp?.value||'',
    phone:phoneInp?.value||'',
    email:emailInp?.value||'',
    service:serviceInp?.value||'',
    date:date,
    city:cityInp?.value||'',
    vehicle:vehicleInp?.value||'',
    message:msgInp?.value||'',
    status:'pending',
    createdAt:new Date().toISOString()
  };
  const bks=getBookings();
  bks.push(booking);
  saveBookings(bks);

  form.style.display='none';
  document.getElementById('formSuccess').style.display='block';
  showToast('Enquiry sent! We\'ll confirm within 24 hours ✓');
}

/* ══ UTILS ══ */
let toastTm;
function showToast(msg,warn=false){
  const t=document.getElementById('toast');
  t.textContent=msg;
  t.style.borderColor=warn?'#ff6b6b':'var(--or)';
  t.classList.add('show');
  clearTimeout(toastTm);
  toastTm=setTimeout(()=>t.classList.remove('show'),3500);
}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}

/* ══ BRAND GROUP HEADER ══ (CSS inline) */
const bgStyle=document.createElement('style');
bgStyle.textContent=`.brand-group-header{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;padding:.75rem 0 .5rem;border-bottom:1px solid rgba(232,145,26,.2);margin-top:1rem;font-family:var(--fc);font-size:.65rem;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--or)}.bg-count{font-family:var(--fu);font-size:.72rem;color:var(--wd);font-weight:400;letter-spacing:.05em;text-transform:none}`;
document.head.appendChild(bgStyle);

/* ══ ESC ══ */
addEventListener('keydown',e=>{if(e.key==='Escape')closeCarModal()});

/* ══ INIT ══ */
document.addEventListener('DOMContentLoaded',()=>{
  navigateTo('home');
  animateStats();
  setTimeout(triggerReveal,200);
});
