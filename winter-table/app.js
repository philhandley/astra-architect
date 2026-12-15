const el=id=>document.getElementById(id)
const pathIcons={day:'M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM7 2v4m10-4v4M3 10h18m-13 5 3 3 5-5',menu:'M3 4q5-2 9 1 4-3 9-1v16q-5-2-9 1-4-3-9-1zM12 5v16',shop:'M2 10h20l-3 10H5zM6 10l4-7m8 7-4-7M9 14v3m6-3v3',train:'M7 7v10M4 9v6m13-8v10m3-8v6M7 12h10M1 12h3m16 0h3',next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7',close:'M6 6l12 12M6 18 18 6',time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',bowl:'M2 11h20a10 8 0 0 1-20 0Zm6 10h8M8 8q-2-2 0-5m4 5q-2-2 0-5m4 5q-2-2 0-5',star:'M12 2v20M2 12h20M5 5l14 14M19 5 5 19',check:'M4 12l5 5L20 6',play:'M7 4v16l13-8z',copy:'M8 8h12v13H8ZM5 16H3V3h12v2',swap:'M3 7h17l-4-4M21 17H4l4 4',walk:'M13 4a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0ZM5 13l2-4 5-2 4 5h4M12 7l-2 7 5 3 1 5M10 14l-2 5-4 2'}
const ico=(k,z=20)=>`<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${pathIcons[k]}"/></svg>`
const sources=['./food.jpg','./plates.jpg','./meals.jpg']
function photo(n,cl=''){
 const more=n>=18,idx=more?n-18:n%9,d=more?4:3,coord=x=>(100*(x+.03)/(d-1+.06)).toFixed(3)+'%'
 return `<span aria-hidden="true" class="photo ${cl}"><i style="background-image:url('${sources[more?2:n>8?1:0]}');background-size:${d*106}% auto;background-position:${coord(idx%d)} ${coord(Math.floor(idx/d))}"></i></span>`
}
const pill=(text,action,cl='')=>`<button class="btn ${cl}" onclick="${action}">${text}</button>`
const ext=(url,label)=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${label}</a>`
const hint=(s,c='')=>`<div class="tip ${c}">${ico('star',22)}<div>${s}</div></div>`
const setKey='winterTable.2026.v1'
let state={tick:{},swap:{},alt:{},treat:true,morning:{},guests:''}
try{
 const saved=JSON.parse(localStorage.getItem(setKey)||'{}')
 for(const key of Object.keys(state))if(saved[key]!=null)state[key]=saved[key]
}catch{}
function save(){try{localStorage.setItem(setKey,JSON.stringify(state))}catch{toast('Storage unavailable. Changes last this visit only.')}}
const date=i=>new Date(Date.UTC(2026,11,15+i,12))
const fmt=(i,opts={day:'numeric',month:'short'})=>date(i).toLocaleDateString('en-GB',{timeZone:'UTC',...opts})
const todayIndex=()=>Math.floor((Date.now()-Date.UTC(2026,11,15))/86400000)
const today=()=>todayIndex()<0||todayIndex()>20?0:todayIndex()
const special={9:'Christmas Eve',10:'Christmas Day',11:'Boxing Day',16:'New Year’s Eve',17:'New Year’s Day'}
const events={
 8:['Lobster','Side to be decided'],
 9:['Chinese takeaway','Christmas Eve'],
 10:['Christmas dinner out','Brunch and dinner out'],
 12:['Desserts evening',''],
 13:['Cheese and wine evening',''],
 16:['Sushi and champagne','New Year’s Eve']
}
if(state.alt[17]===undefined&&state.alt[16]!==undefined)state.alt[17]=state.alt[16]
const guestDefault='Guests'
function guestLunch(){
 const names=typeof state.guests==='string'&&/^[A-Za-z ]{1,55}$/.test(state.guests)?state.guests:guestDefault
 return names+' for lunch'
}
const lunchEvent=i=>i===15?guestLunch():i===11?'Boxing Day lunch out':'Included in brunch'
const dinnerTitle=i=>events[i]?.[0]||dinner(i).n.title
const eventCaption=i=>[12,13].includes(i)?'Evening':'Dinner'
const dateName=i=>special[i]||fmt(i,{weekday:'long',day:'numeric',month:'short'})
const navs={day:'Plan',menu:'Recipes',shop:'Shop',train:'Train'}
const shopOf=i=>shops.findIndex(([a,b])=>i>=a&&i<=b)
let openedOn=todayIndex();let day=today(),tab='day',shop=shopOf(day),filter='all',remaining=false,timerEnd=0
function dinner(i){
 const a=batches.slice(0,8).find(b=>i>=b.start&&i<b.start+b.nights.length)
 if(!a)return null
 const b=a.start===11&&!state.alt[11]?batches[8]:a.start===17&&!state.alt[17]?batches[9]:a
 const j=i-b.start,n=b.nights[j]
 return {b,j,n}
}
const morningChoices=['crumble','brunch']
// 21 December is the first Monday. Keep alternating across week boundaries.
const isFast=i=>i!==10&&(state.morning[i]??(i%2===0))
const breakfastOf=i=>{
 if(i===10||isFast(i))return null
 const chosen=state.swap['b'+i]
 return morningChoices.includes(chosen)?chosen:morningChoices[Math.floor(i/2)%2]
}
const lunchOf=i=>[10,11,15].includes(i)?null:(state.swap['l'+i]||lunches[i])
const withBowl=i=>isFast(i)&&!!lunchOf(i)
const smoothieTime=i=>i===10?'With brunch':isFast(i)?'With lunch':'With breakfast'
function menuOf(i){
 return ['smoothie',breakfastOf(i),lunchOf(i),withBowl(i)?'bowl':null].filter(Boolean)
}
function morningText(i){
 if(i===10)return 'Smoothie with Christmas brunch out'
 return isFast(i)?'Fast until lunch · smoothie with lunch':'Smoothie + '+meals[breakfastOf(i)].title
}
function setMorning(i,fast){
 if(i===10||isFast(i)===fast)return
 state.morning[i]=fast
 save();draw();toast('Updated '+fmt(i)+' and the shopping list')
}
function nums(k){let m=meals[k]
 if(k==='soup2'||k==='soup')return add(calc(meals.soup.items,4),calc(meals.dipper.items,2))
 return calc(m.items,m.count)
}
function add(...a){return a.reduce((t,b)=>t.map((x,i)=>x+b[i]),[0,0,0,0])}
function nightNums(x){return add(calc(x.b.items,x.b.count),calc(x.n.items,2))}
function totals(i){let x=dinner(i);return add(...menuOf(i).map(nums),...(x?[nightNums(x)]:[]))}
function noteFor(i){
 if(i===5&&!state.alt[11])return 'Freeze the chicken breast for Boxing Day on purchase. Check use-by dates and freeze extra bread.'
 if(i===8)return state.treat?'Make the ten Twix-style bars and freeze any spares.':''
 if(i===10)return 'If frozen, thaw tomorrow’s '+(state.alt[11]?'fish':'chicken')+' in a covered dish on the bottom fridge shelf. Allow enough time to defrost fully.'
 if(i===14)return 'Chill half the dhal for tomorrow’s dinner. Warm the naan and make the raita for tonight only.'
 if(i===16)return 'If frozen, defrost the '+(state.alt[17]?'sausages':'turkey mince')+' in the fridge in good time for New Year’s Day.'
 return reminders[i]||''
}
function basket(which){
 const [a,b]=shops[which],lists=[]
 for(let i=a;i<=b;i++){
  for(let key of menuOf(i)){
   if(key!=='soup2')lists.push(meals[key].items)
   if(key==='soup'||key==='soup2')lists.push(meals.dipper.items)
  }
  let x=dinner(i)
  if(x){if(!x.j)lists.push(x.b.items);lists.push(x.n.items)}
  if(i===8&&state.treat)lists.push(meals.bar.items)
 }
 return sum(...lists)
}
function quantity(k,n,buy=false){
 const u=goods[k].u
 if(buy&&!['g','ml','tsp','pinch'].includes(u))n=Math.ceil(n)
 if(u==='g'||u==='ml')return n>=1000?`${+(n/1000).toFixed(3)} ${u==='g'?'kg':'L'}`:`${+n.toFixed(1)} ${u}`
 const suffix={ea:'',slice:'slice',clove:'clove',tsp:'tsp',pouch:'pouch',sheet:'sheet',jar:'jar',pinch:'pinch',tin:'tin',cube:'cube'}[u]
 return `${String(n).replace(/^0\\.5$/,'½')} ${suffix}${suffix&&n>1&&u!=='tsp'?['pinch','pouch'].includes(u)?'es':'s':''}`.trim()
}
const cost=n=>'£'+(n/100).toFixed(2)
const statLine=a=>`≈ ${Math.round(a[0]/10)*10} kcal · ${Math.round(a[1])} g protein · ${Math.round(a[2])} g fibre`
const metrics=(a,s)=>`<div class="metricwrap"><button class="card metrics" onclick="nutrition()" aria-label="Nutrition estimates and portion guide">${['kcal','g protein','g fibre'].map((k,i)=>`<span><b>${i===0?'≈ '+Math.round(a[i]/10)*10:Math.round(a[i])}</b><small>${k}</small></span>`).join('')}</button><div class="statnote">${s}</div></div>`
function check(key,label,qty='',refresh=false){
 return `<label class="step"><input type="checkbox" ${state.tick[key]?'checked':''} onchange="mark('${key}',this.checked,${refresh})"><span>${label}</span><strong>${qty}</strong></label>`
}
function mark(k,v,refresh){state.tick[k]=v;save();if(refresh)draw()}
function toast(msg){el('note').textContent=msg;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el('note').textContent='',2900)}
function gotoPage(t,i=day){
 if(el('sheet').open)el('sheet').close()
 if(t==='shop'&&tab!=='shop')shop=shopOf(i)
 if(t==='menu')filter='all'
 tab=t;day=i
 const url='#'+t+'-'+i
 if(location.hash!==url)history.pushState(null,'',url)
 draw();window.scrollTo(0,0)
}
function route(){
 const [path,params]=location.hash.slice(1).split('?')
 if(params){
  const guests=new URLSearchParams(params).get('guests')
  if(guests&&/^[A-Za-z ]{1,55}$/.test(guests)){state.guests=guests.trim();save()}
  history.replaceState(null,'','#'+path)
 }
 const [k,i]=path.split('-')
 if(el('sheet').open)el('sheet').close()
 tab=Object.hasOwn(navs,k)?k:'day'
 day=i!==undefined&&Number.isInteger(+i)&&+i>=0&&+i<21?+i:today()
 if(tab==='shop')shop=shopOf(day)
 if(tab==='menu')filter=i==='saved'?'saved':'all'
 draw()
 if(k==='cook'&&dinner(day))cook(day)
 if(k==='recipe'&&['bar','soup','pesto'].includes(i))recipe(i,({bar:8,soup:2,pesto:4})[i]);window.scrollTo(0,0)
 if(tab==='train'&&i==='videos')allMoves()
}
function dateNav(){
 const w=Math.floor(day/7),name=dateName(day)
 return `<div class="topline"><div class="title"><div><h1>${tab==='train'?'Training':'Meal plan'}</h1><div class="cal-date">${name}${special[day]?' · '+fmt(day):''}${day===todayIndex()?'<strong>Today</strong>':''}</div></div><div class="row">
 <button class="mini" aria-label="Previous week" onclick="gotoPage(tab,day-7)" ${w===0?'disabled':''}>${ico('prev',17)}</button>
 <button class="mini" aria-label="Go to today" onclick="gotoPage(tab,today())">Today</button>
 <button class="mini" aria-label="Next week" onclick="gotoPage(tab,day+7)" ${w===2?'disabled':''}>${ico('next',17)}</button></div></div>
 <div class="week">${Array.from({length:7},(_,n)=>{let i=w*7+n;return `<button class="${i===day?'on ':''}${i===todayIndex()?'now':''}" aria-label="${fmt(i,{weekday:'long',day:'numeric',month:'long'})}" aria-pressed="${i===day}" onclick="gotoPage(tab,${i})"><span>${fmt(i,{weekday:'short'})}</span><strong>${date(i).getUTCDate()}</strong></button>`}).join('')}</div></div>`
}
function morningSwitch(i){
 if(i===10)return '<span class="count">Christmas brunch</span>'
 return `<div class="morning" role="group" aria-label="Morning plan for ${fmt(i)}">${[true,false].map(f=>`<button aria-pressed="${isFast(i)===f}" onclick="setMorning(${i},${f})">${f?'Fast until lunch':'Have breakfast'}</button>`).join('')}</div>`
}
function dishCard({label,title,pic,time,nutrition,detail,action,button,swap}){
 const visual=pic!=null?photo(pic):`<span class="occasion">${ico('star',35)}</span>`
 return `<article class="dish ${action?'':'event'}">
 ${visual}<div class="dish-content">
 <div class="dish-meta"><span class="kicker">${label}</span>${time?`<small>${ico('time',14)}${time} min</small>`:''}</div>
 <h3>${title}</h3>
 ${detail?`<p class="dish-description">${detail}</p>`:''}
 ${nutrition?`<div class="dish-stats">≈${Math.round(nutrition[0]/10)*10} kcal <span>${Math.round(nutrition[1])} g protein</span></div>`:''}
 ${action?`<div class="dish-actions"><button class="btn" onclick="${action}" aria-label="${button} · ${title}">${button}${ico('next',16)}</button>${swap?`<button class="swap-action" aria-label="Swap ${label.toLowerCase()}" onclick="${swap}">${ico('swap',15)}Swap</button>`:''}</div>`:''}
 </div></article>`
}
function mealRow(key,label,i=day){
 const m=meals[key],bowl=label==='Lunch'&&withBowl(i),second=key==='soup2'
 const note=key==='soup'?'Save half the soup for tomorrow.':second?'Use yesterday’s soup. Make the toasties fresh.':''
 return dishCard({label,title:m.title,pic:pics[key],time:m.time+(bowl?meals.bowl.time:0),
 nutrition:bowl?add(nums(key),nums('bowl')):nums(key),
 detail:[bowl?'+ Banana & nut yoghurt bowl':'',note].filter(Boolean).join(' · '),
 action:`recipe('${key}',${i})`,button:second?'Finish lunch':'Cook this',swap:second||key==='soup'?'':`swapMenu('${label==='Breakfast'?'b':'l'}',${i})`})
}
function dayMeals(i){
 const b=breakfastOf(i),l=lunchOf(i)
 let table=dishCard({label:smoothieTime(i),title:meals.smoothie.title,pic:pics.smoothie,time:2,nutrition:nums('smoothie'),
 detail:'Two small glasses · one each',action:`recipe('smoothie',${i})`,button:'Make smoothie'})
 if(i===10)return table+outRow('Brunch','Christmas brunch out')
 return table+(b?mealRow(b,'Breakfast',i):'')+(l?mealRow(l,'Lunch',i):outRow('Lunch',lunchEvent(i)))
}
function smoothieRecipe(i){
 const m=meals.smoothie
 popup(m.title,`<p class="small">${statLine(nums('smoothie'))} per glass</p>
 ${hint(`<b>${smoothieTime(i)}</b>${i===10?'Take the two glasses to brunch.':isFast(i)?'Water, black coffee or plain tea in the morning. Break the fast with this smoothie as you sit down to lunch.':'Have a glass each alongside breakfast.'}`)}
 <h3>For two small glasses</h3>${list(m.items,'smooth'+i)}
 <h3>Blend and pour</h3>${steps(m.steps)}
 <div class="creatine"><b>Optional creatine · one glass only</b><p>If you already take creatine monohydrate, stir your usual daily serving into your own glass just before drinking. Skip this step if you have already taken it today. Leave the other glass plain.</p></div>
 <p class="small">The NHS suggests up to 150 ml of juice and smoothies combined each day, with a meal. ${ext('https://www.nhs.uk/live-well/eat-well/5-a-day/portion-sizes/','NHS portions guide')}</p>
 ${pill('Done',"el('sheet').close()")}`,fmt(i)+' · '+smoothieTime(i))
}
function outRow(label,title,detail=''){
 return dishCard({label,title,detail})
}
function dinnerRow(x,i){
 if(!x)return outRow(eventCaption(i),dinnerTitle(i),i===8?events[i][1]:'')
 const {b,j,n}=x
 return dishCard({label:'Dinner',title:n.title,pic:n.pic??b.pic,time:j?n.time:b.time,nutrition:nightNums(x),
 detail:j?'Night '+(j+1)+' of '+b.nights.length+' · from '+fmt(b.start):b.count===2?'Dinner for two':`Cook ${b.count} portions · ${b.nights.length} nights`,
 action:`cook(${i})`,button:j?'Finish dinner':'Cook this'})
}
function dayView(){
 const x=dinner(day),s=workouts[day],w=sessions[s]
 return dateNav()+`<section class="table-section">
 <div class="spread table-head"><div class="row"><h2>On the table</h2><small class="count">2 adults</small></div>${morningSwitch(day)}</div>
 <div class="dish-list ${breakfastOf(day)?'four':''}">${dayMeals(day)}${dinnerRow(x,day)}</div></section>
 <div class="below-menu">
 ${noteFor(day)?hint(`<b>${[1,19].includes(day)?'Freezer reminder':'Kitchen note'}</b>${noteFor(day)}`):''}
 <button class="traincard" onclick="gotoPage('train')"><span class="tile">${ico(s==='W'?'walk':s==='X'?'star':'train',28)}</span><span><small>${state.tick['work'+day]?'Completed':w[1]?w[1]+' min · Training':'Recovery'}</small><h3>${w[0]}</h3></span><span class="right">${ico('next')}</span></button></div>
 ${day===10?'':metrics(totals(day),'Per adult · '+(!x?'excludes evening plans':!lunchOf(day)?'excludes lunch':isFast(day)?'smoothie, lunch & dinner':'smoothie & three meals'))}
 <div class="actions home-actions">${pill(ico('shop')+'Shopping list',"gotoPage('shop')")}${pill(ico('menu')+'All dinners',"gotoPage('menu')",'line')}${pill(ico('star')+'Saved recipes',"location.hash='menu-saved'",'line')}${pill(ico('train')+'Exercise library',"location.hash='train-videos'",'line')}</div>`
}
function popup(title,body,kicker='Kitchen notes'){
 el('paper').innerHTML=`<div class="cap"><div class="kicker">${kicker}</div><button aria-label="Close" class="mini" onclick="el('sheet').close()">${ico('close')}</button></div><h2 id="heading">${title}</h2>${body}`
 if(!el('sheet').open)el('sheet').showModal()
 el('sheet').scrollTop=0
}
const list=(d,k)=>Object.entries(d).map(([id,n])=>check(k+'_'+id,goods[id].name,quantity(id,n))).join('')
const steps=s=>`<ol>${s.map(p=>`<li>${p}</li>`).join('')}</ol>`
const safety=`<details><summary>Chilling, freezing & reheating</summary><p>Separate extra portions before serving. Cool quickly in shallow tubs and put in a fridge at 0–5°C or freeze within 1–2 hours. Eat refrigerated leftovers within 48 hours. Freeze the third night’s pair on cook day.</p><p>Thaw in the fridge until fully defrosted and use within 24 hours of thawing. Reheat only what you need, only once, until steaming hot throughout. Stir well, especially in a microwave. Cook rice fresh each time and follow the pack. Respect use-by dates.</p><p>Cook poultry, mince and sausages thoroughly. Check the centre with a clean food thermometer, aiming for 75°C for 30 seconds. Keep raw meat away from ready-to-eat foods. ${ext('https://www.food.gov.uk/safety-hygiene/cooking-your-food','Food Standards Agency')}</p></details>`
function recipe(k,i){
 if(k==='smoothie')return smoothieRecipe(i)
 let m=meals[k],isBar=k==='bar',soup=k==='soup',second=k==='soup2'
 const type=morningChoices.includes(k)?'b':'l'
 const bowl=k===lunchOf(i)&&withBowl(i)
 const values=bowl?add(nums(k),nums('bowl')):nums(k)
 const change=!isBar&&!soup&&!second&&k!=='bowl'
 popup(m.title,`${pics[k]!=null?photo(pics[k],'cover'):''}<p class="small">${statLine(values)} per ${isBar?'bar':'adult'}${bowl?' · includes yoghurt bowl':''}</p>
 ${change?`<div class="space">${pill('Swap '+(type==='b'?'breakfast':'lunch')+' '+ico('swap',16),`swapMenu('${type}',${i})`,'line')}</div>`:''}
 ${isBar?hint('Make on 23 Dec. A soft bean and date filling under dark chocolate. Rice cakes lose their crunch in the fridge, so keep the spare bars frozen.'):''}
 <h3>${soup?'Soup for four':second?'Today’s toasties for two':isBar?'For ten bars':'For two'}</h3>${list(second?meals.dipper.items:m.items,'m'+i+k)}
 ${soup?`<h3>Toasties for two today</h3>${list(meals.dipper.items,'to'+i)}<p class="small space">The shopping list includes another pair for tomorrow.</p>`:''}
 <h3>Method</h3>${steps(m.steps)}
 ${bowl?`<h3>Finish lunch with a banana & nut yoghurt bowl</h3><p class="small">For two · 2 minutes</p>${list(meals.bowl.items,'bowl'+i)}<p class="space">${meals.bowl.steps[0]}</p>`:''}${m.source?`<p class="small space">${m.source}</p>`:''}${safety}${pill('Done',"el('sheet').close()")}`,`${m.time+(bowl?meals.bowl.time:0)} min${isBar?' + chilling':' · '+fmt(i)}`)
}
function swapMenu(t,i){
 let choices=t==='b'?morningChoices:lunches
 popup('Choose a '+(t==='b'?'breakfast':'lunch'),`<p class="small">Shopping quantities update automatically. Check any changed items again.</p>`+[...new Set(choices)].filter(k=>!['-','soup','soup2'].includes(k)).map(k=>`<button class="meal" onclick="changeMeal('${t}',${i},'${k}')"><span class="body"><b>${meals[k].title}</b><small>${meals[k].time+(t==='l'&&withBowl(i)?2:0)} min · ${Math.round(nums(k)[2]+(t==='l'&&withBowl(i)?nums('bowl')[2]:0))} g fibre</small></span>${ico('swap')}</button>`).join(''),fmt(i))
}
function changeMeal(t,i,k){state.swap[t+i]=k;save();draw();recipe(k,i)}
function cook(i,preview){
 const x=preview?{b:preview,j:0,n:preview.nights[0]}:dinner(i),{b,j,n}=x
 const count=b.nights.length
 const meta=`${fmt(i)} · ${j?n.time:b.time} min · ${j?'Finish for 2':'Cook '+b.count}`
 const next=b.nights.map((a,h)=>`<button class="night" onclick="cook(${b.start+h})"><small>${fmt(b.start+h)}</small><span>${a.title}</span>${j===h?ico('check'):ico('next',16)}</button>`).join('')
 const method=`<h3>Make the base</h3>${steps(b.steps)}`
 const future=j===0&&count>1?`<h3>Save for later</h3>${hint('Cool in shallow tubs and chill within two hours. Refrigerate two portions for '+fmt(i+1)+'. '+(count===3?'Freeze two today for '+fmt(i+2)+'. Thaw in the fridge the night before.':''),'green')}`:''
 popup(n.title,`${photo(n.pic??b.pic,'cover')}<p class="small">${statLine(nightNums(x))} per adult</p><p class="space">${j?`Use two ${j===2?'fully thawed':'chilled'} portions from ${fmt(b.start)}. ${j===2?'If still frozen, allow time to defrost fully in the fridge.':''}`:b.desc}</p>
 ${j?pill('See original batch',`cook(${b.start})`,'tint'):`<h3>${count===1?'Ingredients':'Batch ingredients'} · ${b.count} portions</h3>${list(b.items,'base'+b.pic)}`}
 <h3>Add tonight · 2 portions</h3>${list(n.items,'side'+b.pic+'_'+i)}
 ${j?'':method}<h3>${j?'Finish tonight':'To serve tonight'}</h3><p>${n.how}</p>${future}
 ${safety}${count>1?'<h3>All '+count+' nights</h3>'+next:''}<p class="small space">${b.source}</p>
 ${pill('View this day',`gotoPage('day',${i})`)}`,meta)
}
function switchBatch(i){state.alt[i]=!state.alt[i];save();draw();toast('Menu and shopping updated')}
function savedRecipes(){
 const options=[
  ['soup',13,'Red pepper & chickpea soup with honey-feta cottage cheese toasties','17–18 and 28–29 Dec · lunch','@emthenutritionist','One pot of soup serves four. Make the toasties fresh each day.',`recipe('soup',2)`],
  ['pesto',12,'Creamy red pepper & sun-dried tomato pasta','19, 27 and 31 Dec · lunch','@emthenutritionist','Silken tofu makes the sauce creamy. Finish with fresh basil and parmesan.',`recipe('pesto',4)`],
  ['bar',8,'Vegan Twix-style chocolate caramel bars','23 Dec · Christmas treat','@firsttakehadrian','Ten freezer bars with a chickpea base, date and cannellini caramel and dark chocolate.',`recipe('bar',8)`],
  [11,9,'Sticky gochujang chicken, coconut broth & rice','26 Dec · dinner','@georgiamaysalamat','Two portions with a lighter honey glaze, pak choi and brown rice.',`cook(11,batches[8])`],
  [17,10,'Gnocchi lasagne','1 Jan · dinner','@emthenutritionist','For two with turkey mince, cheesy béchamel and a sharp apple slaw.',`cook(17,batches[9])`]
 ]
 return '<div class="saved-grid">'+options.map(([k,pic,title,d,author,desc,action])=>{
 const alt=typeof k==='number'&&state.alt[k]
 return `<article class="card">${photo(pic,'cover')}<div class="kicker">${d}</div><h2>${title}</h2><small>Adapted from ${author}</small><p class="space">${desc}</p>${pill('Open recipe '+ico('next',16),action)}${alt?`<p class="small part">An alternative dinner is currently selected.</p>${pill('Use this dinner',`switchBatch(${k})`,'line')}`:k==='bar'?setting('treat','Include in the Christmas shop'):''}</article>`
 }).join('')+'</div>'
}
function menuPage(){
 return `<div class="title"><div><div class="kicker">15 December – 4 January</div><h1>Recipes</h1></div></div><p>15 home dinners for two, six special evenings and five saved recipes.</p>
 <div class="pills">${['all','week','saved'].map((k,i)=>`<button class="${k===filter?'on':''}" onclick="filter='${k}';draw()">${['All dinners','Daily menus','Saved recipes'][i]}</button>`).join('')}</div>
 ${filter==='saved'?savedRecipes():
 filter==='week'?`<div class="card narrow">${Array.from({length:21},(_,i)=>`<button class="meal" onclick="gotoPage('day',${i})"><span class="body"><span class="kicker">${fmt(i,{weekday:'short',month:'short',day:'numeric'})}</span><b>${dinnerTitle(i)}</b><small>${morningText(i)}</small><small>${lunchOf(i)?meals[lunchOf(i)].title+(withBowl(i)?' + yoghurt bowl':''):lunchEvent(i)}</small></span>${ico('next')}</button>`).join('')}</div>`:
 `<div class="collection"><article class="card"><h2>Special evenings</h2><p class="small space">These dates are outside the recipe shopping lists.</p>${Object.keys(events).map(Number).map(i=>`<button class="night" onclick="gotoPage('day',${i})"><small>${fmt(i)}</small><span>${dinnerTitle(i)}${i===8?' · side to decide':''}</span>${ico('next',16)}</button>`).join('')}</article>${batches.slice(0,8).sort((a,b)=>a.start-b.start).map(({start})=>{let b=dinner(start).b
 return `<article class="card">${photo(b.pic,'cover')}<div class="kicker">${b.prep} min prep · ${b.time} min total · ${b.count} portions</div><h2>${b.title}</h2><p class="small space">${b.desc}</p>${b.nights.map((q,j)=>`<button class="night" onclick="cook(${start+j})"><small>${fmt(start+j)}</small><span>${q.title}</span>${ico('next',16)}</button>`).join('')}${[11,17].includes(start)?`<div class="part">${pill(ico('swap',17)+'Swap to '+(start===11?(state.alt[start]?'sticky chicken':'Thai fish curry'):(state.alt[start]?'gnocchi lasagne':'sausage lasagne')),`switchBatch(${start})`,'tint')}</div>`:''}</article>`}).join('')}</div>`}`
}
function setting(key,name){return `<label class="step"><input type="checkbox" ${state[key]?'checked':''} onchange="state['${key}']=this.checked;save();draw()"><span>${name}</span></label>`}
const itemKey=(id,n)=>'shop'+shop+'_'+id+'_'+n
function shopItems(){
 const list=basket(shop)
 return Object.keys(list).sort((a,b)=>goods[a].g-goods[b].g||goods[a].name.localeCompare(goods[b].name)).map(id=>({id,n:list[id],...goods[id],key:itemKey(id,list[id])}))
}
function separatePlans(j){
 if(j===1)return '23 Dec · Lobster, side to decide. 24 Dec · Chinese takeaway. 25 Dec · Brunch and dinner out. 26 Dec · Lunch out. 27 Dec · '+dinnerTitle(12)+'.'
 if(j===2)return '28 Dec · Cheese and wine evening. 30 Dec · '+guestLunch()+'. 31 Dec · Sushi and champagne.'
 return ''
}
function shopPage(){
 const items=shopItems(),picked=items.filter(v=>state.tick[v.key]).length,a=shops[shop]
 const tip=shop===1&&!state.alt[11]?'Buy ahead of Christmas. Freeze the chicken for Boxing Day now. Check dates on dairy, tofu and vegetables. Freeze spare bread.':shop===2&&!state.alt[17]?'Check the turkey use-by date for 1 January. Freeze it on purchase if needed.':a[3]
 const dinners=batches.slice(0,8).sort((a,b)=>a.start-b.start).filter(b=>b.start>=a[0]&&b.start<=a[1]).map(b=>dinner(b.start).b)
 const amount=calc(basket(shop))[3]
 return `<div class="title"><div><div class="kicker">Four shops · 2 adults</div><h1>Shopping list</h1></div>${pill(ico('copy',16)+'Copy','copyShop()','line')}</div>
 <div class="pills shoprange">${shops.map((v,i)=>`<button onclick="shop=${i};draw()" class="${shop===i?'on':''}">${v[2]}</button>`).join('')}</div>
 <div class="card"><div class="spread"><h2>${a[2]}</h2><strong>${picked} / ${items.length}</strong></div><progress max="${items.length}" value="${picked}"></progress>
 <p class="space">${tip}</p><div class="small">${dinners.map(b=>b.title).join(' · ')}</div>
 ${separatePlans(shop)?hint('<b>Arranged separately</b>'+separatePlans(shop)):''}
 <details><summary>About £${Math.round(amount/100)} of food used · options</summary><p>Illustrative UK ingredient costs at rough own-brand prices, rounded for this shop. These are planning estimates. Whole packs can cost more at checkout. Reuse the previous shop’s leftover cupboard ingredients.</p>
 <p>Each shop includes two small smoothies a day. Check the juice label for storage after opening. Keep any personal creatine supply separate from the shared groceries.</p><p>Amounts cover home meals only. Drain standard 400 g bean tins (about 240 g drained). Tinned tomatoes and coconut milk use standard 400 g or 400 ml tins. Weights for pasta, oats and lentils are dry. Buy the next pack size up where needed.</p>
 ${setting('treat','Include 10 bars in the 20 Dec shop')}</details>
 </div>
 <div class="spread space"><button class="mini" onclick="remaining=!remaining;draw()">${remaining?'Show everything':'Hide ticked items'}</button><button class="under small" onclick="resetShop()">Reset this list</button></div>
 <div class="collection">${groups.map((name,g)=>{
 let arr=items.filter(v=>g===v.g&&(!remaining||!state.tick[v.key]))
 return arr.length?`<section class="card"><h2>${name}</h2>${arr.map(v=>check(v.key,v.name,quantity(v.id,v.n,true),true)).join('')}</section>`:''
 }).join('')}</div>
 ${remaining&&picked===items.length?hint('All items ticked.','green'):''}<div class="part small">Ticks save on this device. Copy includes unticked items for this shop.</div>`
}
function resetShop(){if(confirm('Clear the ticks for '+shops[shop][2]+'?')){for(let k in state.tick)if(k.startsWith('shop'+shop+'_'))delete state.tick[k];save();draw()}}
async function copyShop(){
 let arr=shopItems().filter(v=>!state.tick[v.key])
 if(!arr.length)return toast('Everything is already ticked.')
 const text='Winter Table · '+shops[shop][2]+'\n'+(separatePlans(shop)?'Arranged separately · '+separatePlans(shop)+'\n':'')+groups.map((name,g)=>{const sub=arr.filter(v=>v.g===g);return sub.length?'\n'+name+'\n'+sub.map(v=>'□ '+v.name+' — '+quantity(v.id,v.n,true)).join('\n')+'\n':''}).join('')
 try{await navigator.clipboard.writeText(text);toast('Shopping list copied')}catch{popup('Copy your list','<textarea aria-label="Shopping list" readonly style="width:100%;height:55vh;font:inherit">'+text+'</textarea>');el('paper').querySelector('textarea').select()}
}
function mapMuscles(keys){
 const active=keys.split(' ')
 const muscle=(k,d)=>`<path d="${d}" fill="${active.includes(k)?'#2945c4':'#c4cbd6'}" stroke="#ffffff" stroke-width="1.1"/>`
 const shape='M50 29L57 29L58 36Q63 39 73 41Q81 43 82 55L87 81L95 110L91 121L86 115L84 105L73 82L69 66L64 85L68 106Q74 118 67 150L66 160Q69 175 62 192L63 200L69 205L55 205L53 193L51 163L50 157L50 128Z'
 const side=rear=>`<path d="${shape}" stroke="#95a1b5" stroke-width=".8" fill="#e2e7f2"/>
 ${muscle('shoulders','M67 40Q81 40 82 56L74 54L70 48Z')}
 ${muscle(rear?'triceps':'biceps','M74 54L82 57L86 79L78 76Q71 68 74 54Z')}
 ${muscle('forearms','M78 78L86 80L94 108L87 105Z')}
 ${rear?muscle('back','M51 33L57 34L68 41L73 56L65 78L63 93L51 88Z')+muscle('glutes','M51 92Q63 88 68 103L70 118Q55 126 51 117Z')+muscle('ham','M51 122Q59 126 69 120L66 147L62 156L54 149Z'):muscle('chest','M51 45Q64 39 71 50L71 61Q61 70 51 64Z')+muscle('core','M51 67L65 68L63 88L65 98L51 110Z')+muscle('quads','M51 114L65 102Q74 119 66 145L61 154L54 146Z')}
 ${muscle('calf','M53 162L65 160Q68 173 61 188L56 181Z')}`
 const figure=(rear,x)=>`<g transform="translate(${x} 0)"><ellipse cx="50" cy="18" rx="12" ry="15" fill="#c4cbd6"/>${side(rear)}<g transform="translate(100 0) scale(-1 1)">${side(rear)}</g><text x="50" y="225" text-anchor="middle" font-size="13" fill="#3c4554">${rear?'Back':'Front'}</text></g>`
 return `<div class="anatomy"><svg viewBox="0 0 235 232" role="img" aria-label="Approximate muscle areas, highlighted in blue">${figure(false,6)}${figure(true,129)}</svg></div>`
}
function sessionSet(i){return ['A','B'].includes(workouts[i])?2:1}
const setId=(i,k,j)=>'set'+i+k+j
function complete(i,k){return Array.from({length:sessionSet(i)},(_,j)=>state.tick[setId(i,k,j)]).filter(Boolean).length}
function trained(i){
 const s=workouts[i],c=sessions[s]
 return `<button class="night" onclick="gotoPage('train',${i})"><small>${fmt(i)}</small><span>${c[0]}</span><small>${state.tick['work'+i]?'Done':c[1]?c[1]+' min':'Rest'}</small>${ico('next',16)}</button>`
}
function trainPage(){
 const s=workouts[day],a=sessions[s],lift=s==='A'||s==='B',week=Math.floor(day/7),done=state.tick['work'+day]
 return dateNav()+`<button class="traincard browse" onclick="allMoves()"><span class="tile">${ico("play",24)}</span><span><h3>Exercise library</h3><small>3D muscle views · Form videos · Rowing</small></span><span class="right">${ico("next")}</span></button><div class="grid"><div class="stack"><div class="card"><div class="kicker">${lift?'Strength '+s:s==='R'?'Rowing machine':'Outdoors'}${a[1]?' · '+a[1]+' min':''}</div><h2>${a[0]}</h2><p class="part">${a[3]}</p>
 ${lift?`<p class="small">Rest 60–90 seconds between sets or longer if needed. Finish each set with about two good reps left. One set per move is enough for an easier start.</p>`:''}
 <div class="part">${a[2].map(k=>{let [name,m,_,reps]=strength[k];return `<button class="move" onclick="move('${k}')"><span class="tile" style="width:42px">${ico('play',18)}</span><span class="body"><b>${name}</b><small>${lift?'2 × '+reps+' · ':''}${m}</small></span><small>${complete(day,k)}/${sessionSet(day)}</small>${ico('next',16)}</button>`}).join('')}</div>
 ${s==='X'?'':pill((done?ico('check')+'Completed · undo':'Mark session done'),'finish()',done?'tint':'')}
 </div>
 ${lift?hint(['Week 1. Learn the movements. Use bodyweight or lighter loads until each repetition feels steady.','Week 2. If last week felt comfortable, add one repetition per set within the listed range.','Week 3. Repeat your best clean sets. When you reach the top of the range easily, try a slower three-second lowering phase.'][week],'green'):''}
 </div><div class="stack"><div class="card"><h2>Week ${week+1}</h2>${Array.from({length:7},(_,i)=>trained(i+week*7)).join('')}</div>
 <div class="card"><h2>Training notes</h2><p>Use a steady bench, a pair of 10 kg dumbbells and the rower. An 8 or 16 kg kettlebell can work for goblet squats. Use lighter objects for curls if needed. No solo barbell pressing required.</p>
 <p>Build towards 150 minutes of moderate activity each week. Add a 15–20 minute brisk walk on lifting days and after a row if comfortable. The walks can be split up.</p>
 <p class="small">Work at your own level. If you have an injury, symptoms or a condition that affects exercise, check with a clinician first. Stop for pain, dizziness or unusual breathlessness. Allow recovery between strength days.</p><div class="part">${pill('Movement & food guide','nutrition()','tint')}</div></div></div></div>`
}
function finish(){mark('work'+day,!state.tick['work'+day],true)}
const depthLinks={press:'dumbbell-floor-press',row:'db-row',squat:'goblet-squat',curl:'dumbbell-curl',close:'diamond-push-up',push:'incline-push-up',hinge:'db-romanian-deadlift',hammer:'hammer-curl',bug:'dead-bug'}
const muscleCue={
 press:'Watch the upper arms move inwards as the chest works, and the elbows straighten as the triceps take over. Keep the wrists above the elbows.',
 row:'Follow the elbow towards the hip. The lat draws the upper arm back while the biceps bend the elbow. Keep the torso still.',
 squat:'Look at the knees and hips on the way up. The quads straighten the knees while the glutes extend the hips.',
 curl:'Keep the upper arm quiet. Watch the elbow bend with the palm turned up, then control the lowering phase.',
 close:'The triceps straighten the elbows. The 3D example uses a narrower diamond grip. For this workout keep your hands comfortably just inside shoulder width.',
 push:'The pectorals draw your upper arms in as the triceps straighten your elbows. Keep your body moving as one unit.',
 hinge:'Watch the hips travel back. A small knee bend lets the hamstrings lengthen. The glutes and hamstrings bring you upright again.',
 hammer:'Hold the thumb upwards. The muscles in the upper arm and on the thumb side of the forearm bend the elbow together.',
 bug:'Hold the trunk steady as opposite limbs move apart. End each reach before your lower back starts to arch.',
 erg:'On the drive, the legs push before the arms pull. On the recovery, let the handle clear your knees before you slide forwards.'
}
function allMoves(){
 popup('Exercise library',`<p class="small">Choose a movement for its form video, muscle guide and cues. These links open the original demonstrations in your browser.</p>`+
 [['Chest & triceps',['press','push','close']],['Back & biceps',['row','curl','hammer']],['Legs & core',['squat','hinge','bug']],['Rowing',['erg']]].map(([group,keys])=>`<h3>${group}</h3>`+keys.map(k=>`<button class="move" onclick="move('${k}',true)"><span class="tile" style="width:42px">${ico('play',17)}</span><span class="body"><b>${strength[k][0]}</b><small>${k==='erg'?'Concept2 · Stroke guide':'Full Depth · 3D muscles'}</small></span>${ico('next',16)}</button>`).join('')).join(''),'9 strength exercises · 1 rowing guide')
}
function move(k,library=false){
 const [name,mus,keys,reps,url,desc,easy]=strength[k],idx=sessions[workouts[day]][2],next=idx[idx.indexOf(k)+1],isRow=k==='erg'
 const form=isRow?'https://www.concept2.com/training/rowing-technique':'https://www.muscleandstrength.com/exercises/'+url
 const model=isRow?'https://www.concept2.com/training/articles/rowing-muscles-used':'https://www.trainfulldepth.com/library/'+depthLinks[k]
 const log=`<div class="row space"><b>${isRow?'Row':'Sets'}</b>${Array.from({length:sessionSet(day)},(_,i)=>`<button class="circle ${state.tick[setId(day,k,i)]?'done':''}" aria-label="Mark ${isRow?'row':'set '+(i+1)}" aria-pressed="${!!state.tick[setId(day,k,i)]}" onclick="logSet('${k}',${i},this)">${i+1}</button>`).join('')}${!isRow?`<button class="mini right" id="clock" onclick="clockStart()">Rest 75s</button>`:''}</div>
 ${next?pill('Next · '+strength[next][0],`move('${next}')`,'tint'):pill('Back to session',"el('sheet').close()",'line')}`
 popup(name,`<p class="space">${mus}</p>
 <div class="watch"><a class="btn" target="_blank" rel="noopener noreferrer" href="${model}">${ico('star',18)} ${isRow?'Stroke muscles':k==='close'?'3D diamond grip':'See muscles in 3D'}</a>
 <a class="btn line" target="_blank" rel="noopener noreferrer" href="${form}">${ico('play',16)} Form video</a></div>
 <small class="part">${isRow?'Concept2 · Stroke illustrations and video':'Full Depth · 3D view &nbsp; / &nbsp; Muscle &amp; Strength · Video'}</small>
 ${mapMuscles(keys)}
 <p class="part">${muscleCue[k]}</p><h3>${isRow?'Stroke sequence':'2 sets · '+reps+' reps'}</h3><p>${desc}</p><p class="small">${easy}</p>
 ${library?pill('All exercises','allMoves()','tint'):log}
 `,library?'Exercise library':fmt(day)+' · Form guide')
 tickClock()
}
function logSet(k,i,btn){
 let id=setId(day,k,i);mark(id,!state.tick[id],true);btn.classList.toggle('done',state.tick[id]);btn.setAttribute('aria-pressed',state.tick[id]);if(k!=='erg'&&state.tick[id]){timerEnd=Date.now()+75000;tickClock()}
}
function clockStart(){timerEnd=timerEnd>Date.now()?0:Date.now()+75000;tickClock()}
function tickClock(){let btn=el('clock');if(btn){let n=Math.ceil((timerEnd-Date.now())/1000);btn.textContent=n>0?'Rest '+n+'s · stop':timerEnd?'Ready · restart':'Rest 75s'}}
setInterval(tickClock,400)
function nutrition(){
 popup('Feeling satisfied',`<p>Use steady weight through Christmas as a perfectly good outcome. Start with a serving, eat slowly and pause before seconds. If you are hungry after training, add more food. There is no need to skip meals around a celebration.</p>
 <h3>Morning choices</h3><p>Fasting is optional. Switch to breakfast if you need it. Check with a clinician before fasting if you take medication affected by meals or blood sugar. Avoid fasting during pregnancy or breastfeeding, or with a history of disordered eating.</p>
 <h3>Fibre & protein</h3><p>The UK adult fibre guideline is 30 g a day. These meals can exceed it. If beans and wholegrains are a jump for you, start with smaller portions of beans, build up slowly and drink regularly. A little more rice or potato can take their place.</p><p>On most days aim for plenty of veg, a protein food and a filling starchy side. Adjust portions to each person.</p>
 <h3>Chest, arms & waist</h3><p>Presses work the chest and triceps, while rows and curls train the back and biceps. Abdominal work builds strength. It cannot selectively burn fat around the waist. Changes in overall body fat happen over time.</p>
 <h3>Reading the figures</h3><p>Numbers are rough estimates per adult using typical ingredient values, divided between equal portions. Brands, drained weights, fruit size and cooking losses vary. These are menu totals, not a prescribed calorie target. Drinks, extras, treats and meals out are excluded.</p>
 <h3>Further reading</h3><ul><li>${ext('https://www.nhs.uk/live-well/eat-well/digestive-health/how-to-get-more-fibre-into-your-diet/','NHS fibre guide')}</li><li>${ext('https://www.nhs.uk/better-health/lose-weight/healthy-eating-when-trying-to-lose-weight/','NHS portion guidance')}</li><li>${ext('https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-for-adults-aged-19-to-64/','NHS activity guidelines')}</li><li>${ext('https://www.mayoclinic.org/healthy-lifestyle/mens-health/in-depth/belly-fat/art-20045685','Mayo Clinic on waist size')}</li></ul>`,'Food & movement')
}
function info(){
 popup('Winter Table',`<p>15 December 2026 – 4 January 2027 · Two adults</p>
 <p>Tap Recipes for all dinners and the five saved Instagram dishes. Tap Train for daily workouts, form videos and muscle guides. Breakfast and most lunch recipes have a swap button. The pepper soup makes four portions across consecutive days, so those lunches stay together.</p>
 <h3>Morning routine</h3><p>Alternate fasting until lunch and having breakfast. Use the switch above the smoothie to change just one date for both adults. This updates the meals, estimates and shopping on this device. Christmas brunch stays as planned.</p><p>On mornings without breakfast, have the smoothie with lunch. A banana and nut yoghurt bowl is part of that lunch at home. Tap the smoothie for mixing instructions.</p>
 <h3>On your iPhone</h3><p>In Safari, tap Share, then Add to Home Screen. Switch on Open as Web App and tap Add. Open from the new icon before you start ticking items. Changes are stored in this browser on this device only.</p>
 <h3>Shopping options</h3>${setting('treat','Include Twix-style bars on 23 Dec')}
 ${pill('Portions & nutrition','nutrition()','line')}${safety}
 <h3>Recipe shelf</h3><p>Original adaptations inspired by Emily English’s <i>So Good</i>, Dr Rupy Aujla’s <i>Healthy High Protein</i>, <i>BOSH! More Plants</i>, Tim Spector’s <i>The Food for Life Cookbook</i> and selected recipes from @emthenutritionist, @georgiamaysalamat and @firsttakehadrian.</p>
 <ul class="part"><li>${ext('https://www.youtube.com/watch?v=T12q_Jo5KxQ','Emily English’s meatball recipe')}</li><li>${ext('https://zoe.com/learn/recipe-peanut-and-sweet-potato-stew','ZOE peanut stew')}</li><li>${ext('https://zoe.com/learn/recipe-greens-and-beans-soup','ZOE greens and beans soup')}</li><li>${ext('https://www.concept2.com/rowerg-start','Concept2 rowing tutorial')}</li><li>${ext('https://anatobase.com/en/pages/product-video','AnatoBase video library')} · separate access may be needed</li></ul>
 <p class="small">The dish pictures are AI illustrations. Second and third nights may look different. Check ingredient labels for allergies, especially peanuts, nuts, sesame, milk, soya, fish, egg, gluten and mustard.</p>`)
}
function draw(){
 el('nav').innerHTML=Object.entries(navs).map(([k,v])=>`<button class="${tab===k?'on':''}" ${tab===k?'aria-current="page"':''} onclick="gotoPage('${k}')">${ico(k,22)}${v}</button>`).join('')
 el('main').innerHTML=({day:dayView,menu:menuPage,train:trainPage,shop:shopPage})[tab]()
}
el('sheet').addEventListener('click',e=>{if(e.target===el('sheet'))el('sheet').close()})
window.addEventListener('hashchange',route);window.addEventListener('popstate',route)
window.addEventListener('pageshow',()=>{if(openedOn!==todayIndex()){openedOn=todayIndex();gotoPage('day',today())}})
route()
;
