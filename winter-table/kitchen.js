// Values for a planning unit: kcal, protein (g), fibre (g), illustrative cost (pence).
const groups=['Fruit & veg','Meat, fish & tofu','Dairy & eggs','Bakery & grains','Tins & jars','Freezer','Check the cupboard','Kitchen']
const goods={}
function foods(g,s){for(let line of s.trim().split('\n')){let [id,u,e,p,f,c,...name]=line.trim().split(' ');goods[id]={g,u,e:+e,p:+p,f:+f,c:+c,name:name.join(' ')}}}
foods(0,`
onion ea 44 1 1.8 15 Onions
red ea 44 1 1.8 20 Red onions
leek g 30 1.6 2.2 270 Leeks
garlic clove 4 0.2 0 4 Garlic
pot g 77 2 2 85 Potatoes, skin on
sweet g 86 1.6 3 125 Sweet potatoes
mush g 22 3 1 315 Mushrooms
carrot g 41 0.9 2.8 70 Carrots
pep ea 40 1.3 2.8 50 Peppers
cab g 30 1.4 2.5 115 Red cabbage
tom g 18 0.9 1.2 250 Tomatoes
cuke ea 45 2 1.8 85 Cucumber
lemon ea 14 0.5 0.4 27 Lemons
lime ea 12 0.3 0.4 28 Limes
ginger g 80 1.8 2 480 Root ginger
apple ea 74 0.4 3.5 30 Apples
pear ea 88 0.6 4.5 35 Pears
banana ea 103 1.3 2.8 18 Bananas
orange ea 65 1 3 35 Oranges
`)
foods(1,`
chick g 125 20 0 650 Skinless chicken thigh fillets
beef g 137 21 0 960 Beef mince, 5% fat
lamb g 210 19 0 1200 Lamb mince, about 15% fat
turkey g 142 21 0 740 Lean turkey mince
saus g 160 17 1 770 Chicken sausages
tofu g 145 15 1.5 540 Firm tofu
`)
foods(2,`
yog g 69 10 0 260 Plain strained Greek yoghurt, 2%
cottage g 85 12 0 330 Cottage cheese
milk ml 47 3.6 0 90 Semi-skimmed milk
cream g 156 8 0 490 Light cream cheese
cheese g 410 25 0 665 Mature cheddar
feta g 265 14 0 780 Feta
egg ea 72 6.5 0 24 Eggs
filo g 300 8 2 720 Filo pastry
`)
foods(3,`
oat g 375 12 9 115 Porridge oats
bread slice 99 4.2 2.8 7 Wholemeal bread
naan ea 180 5.5 2 35 Mini naan breads, about 65 g each
pitta ea 173 6 4 17 Wholemeal pittas
wrap ea 190 5 4 20 Wholemeal wraps
orzo g 355 12 3 330 Orzo
pasta g 345 12 8 175 Wholewheat pasta
las g 352 12 3 245 Dried lasagne sheets
rice pouch 370 7.5 4 70 Brown rice, 250 g microwave pouches
cake ea 30 0.6 0.3 8 Plain rice cakes
`)
foods(4,`
butter tin 220 15 13 65 Butter beans
black tin 244 17 16 65 Black beans
pea tin 301 17 13 55 Chickpeas
cannel tin 231 16 15 60 Cannellini beans
toms tin 92 4 4 48 Chopped tomatoes
coco tin 300 3 0 100 Light coconut milk
tuna tin 123 27 0 95 Tuna in spring water, 110 g drained
mack tin 214 20 0 100 Mackerel in tomato sauce, 125 g
salmon tin 180 28 0 180 Pink salmon, 120 g drained
lent g 345 24 11 245 Red split lentils, dry
puree g 90 4 4 360 Tomato purée
har g 174 3 3 1460 Harissa paste
chip g 190 3 2 2050 Chipotle paste
thai g 110 2 3 1330 Thai yellow curry paste
tikka g 170 4 4 860 Tikka masala paste
`)
foods(5,`
peas g 78 5.2 5.5 140 Frozen peas
spin g 29 3 2.6 195 Frozen chopped spinach
broc g 34 3 3 170 Frozen broccoli
corn g 86 3 2.5 200 Frozen sweetcorn
fish g 85 18 0 650 Frozen white fish fillets
berry g 50 1 4 475 Frozen mixed berries
`)
foods(6,`
oil ml 820 0 0 830 Extra virgin olive oil
stock cube 18 0 0 12 Reduced-salt stock
must tsp 7 0.4 0.2 4 Dijon mustard
flour g 350 10 3 80 Plain flour
pap tsp 6 0 0 8 Smoked paprika
cumin tsp 8 0 0 9 Ground cumin
oreg tsp 3 0 0 6 Dried oregano
sage tsp 3 0 0 6 Dried sage
chilli tsp 6 0 0 9 Chilli flakes
cinn tsp 6 0 0 7 Cinnamon
pb g 602 26 7 535 Peanut butter
nuts g 635 16 7 1050 Unsalted mixed nuts
seed g 559 30 6 960 Pumpkin seeds
soy ml 55 6 0 450 Reduced-salt soy sauce
vine ml 20 0 0 210 Cider vinegar
choc g 570 7 9 1350 Dark chocolate
dates g 282 2 7 690 Pitted dates
van tsp 12 0 0 18 Vanilla extract
salt pinch 0 0 0 1 Salt
pepper pinch 0 0 0 1 Black pepper
`)
foods(4,'beet ml 34 0.8 0 390 Beetroot juice, regular strength')
foods(5,'blue g 45 0.9 1.5 600 Frozen blueberries')
foods(7,'paper sheet 0 0 0 5 Baking parchment')
const parse=s=>s?Object.fromEntries(s.split(' ').map(x=>{const [,id,n]=x.match(/^([a-z]+)([0-9.]+)$/);if(!goods[id])throw Error(x);return [id,Number(n)]})):{} 
function sum(...lists){let b={};for(const obj of lists)for(let [k,v] of Object.entries(obj))b[k]=(b[k]||0)+v;return b}
function calc(items,portions=1){let totals=[0,0,0,0];for(let [key,n] of Object.entries(items)){let {u,e,p,f,c}=goods[key];[e,p,f,c].forEach((v,i)=>totals[i]+=v*n/portions/(u=='g'||u=='ml'?i==3?1000:100:1))}return totals}
const meals={}
function quick(key,title,time,list,method){meals[key]={key,title,time,items:parse(list),steps:method.split('|'),count:2}}
quick('smoothie','Beetroot & blueberry smoothie',2,'beet150 blue120','Use fresh washed blueberries or prepare frozen berries as directed on the pack. If cooking is required, cook first and chill before blending.|Blend with chilled beetroot juice until smooth. Divide between two small glasses, up to 150 ml each. Use ordinary juice, not concentrated shots.')
quick('bowl','Banana & nut yoghurt bowl',2,'yog400 banana2 oat40 nuts70','Divide the Greek yoghurt between two bowls. Slice a banana over each, then scatter the oats and roughly chopped nuts on top. Serve as the second part of lunch.')
quick('crumble','Apple crumble porridge',8,'oat110 milk350 apple2 yog300 nuts30 cinn1','Grate one apple and dice the other, leaving both skins on. Toast the nuts in a dry pan and set aside.|Simmer oats, grated apple, cinnamon, milk and a splash of water for 5 minutes. Divide and finish with yoghurt, diced apple and crushed nuts.')
quick('brunch','Paprika eggs & whipped feta toast',12,'egg4 feta60 yog100 bread4 tom250 spin100 oil5 pap1','Mash feta with yoghurt and toast the bread. Warm the oil in a frying pan, soften chopped tomatoes with paprika and stir in spinach. Cook until hot and most liquid has evaporated.|Make four wells, break in the eggs, cover and cook until set. Spread toast with whipped feta and top with the eggs and veg.')
quick('pear','Pear & ginger cheesecake bowls',6,'pear2 cottage300 yog150 oat80 nuts30 ginger8 dates30','Beat cottage cheese with yoghurt and finely grated ginger. Toast oats and chopped nuts for 3 minutes in a dry pan until fragrant.|Layer the cream, diced pears and chopped dates, then sprinkle the toasted crumble over both bowls.')
quick('pancake','Banana oat pancakes & berry compote',16,'banana2 egg3 oat100 yog250 berry180 oil5 cinn0.5','Heat berries following the pack until bubbling throughout and crush them. Blitz bananas, eggs, oats and cinnamon to a batter. Let stand for 3 minutes.|Brush a non-stick pan with oil and cook small pancakes in batches over medium heat for about 2 minutes each side, until set through. Serve with warm berries and yoghurt.')
quick('carrot','Carrot cake bircher',7,'oat110 carrot140 milk180 yog350 nuts30 dates40 cinn1 orange1','Grate the carrots and zest the washed orange. Mix oats, cinnamon, milk, carrot, zest and chopped dates with yoghurt. Soak for 5 minutes or refrigerate covered overnight.|Segment the orange over the bowls and scatter over chopped nuts.')
quick('berry','Jammy berry & peanut butter pots',6,'berry200 yog400 oat90 pb35 banana1','Cook the berries as directed on the pack until bubbling. Crush half with a fork to make a quick jam. Loosen peanut butter with a spoonful of hot water.|Layer the oats, yoghurt and fruit in glasses. Finish with banana and the peanut drizzle.')
quick('eggy','Mushroom & cheddar breakfast pittas',12,'pitta2 egg4 cottage180 mush200 cheese40 oil5 pepper1','Slice mushrooms and fry in oil on high until browned. Whisk eggs with cottage cheese and pepper. Turn down the heat and add to the pan, folding until set.|Warm and split pittas. Fill with the scramble and grated cheddar.')
quick('jacket','Mackerel jackets with lemon pea smash',15,'pot500 mack2 peas160 yog120 lemon1 pepper1','Scrub and pierce two potatoes. Microwave for 9–14 minutes, turning halfway, until soft. Meanwhile cook peas following the pack and crush with lemon zest, juice, pepper and yoghurt.|Split jackets, fluff the middles, then top with the pea smash and flaked tinned mackerel in its tomato sauce.')
quick('soup','Roast pepper soup & cheese dippers',18,'pep2 toms1 butter1 stock1 bread4 cheese80 oil10 garlic2','Thinly slice peppers. Sear in oil in a wide pan until charred at the edges. Stir in crushed garlic, tomatoes, drained beans, stock cube and 300 ml water. Simmer 10 minutes.|Blend carefully until smooth. Sandwich cheddar between slices of bread, toast in a dry pan until melted and cut into fingers for dipping.')
quick('satay','Crunchy satay tofu wraps',13,'wrap2 tofu280 cab120 carrot100 pb35 lime1 soy15 oil5','Shred cabbage and grate carrot. Whisk peanut butter with lime juice, soy and enough hot water to make a loose dressing.|Pat tofu dry and crumble into hot oil. Fry for 7–9 minutes until crisp. Stir in half the dressing. Warm wraps and fill with tofu, slaw and the rest of the dressing.')
quick('melt','Tuna, sweetcorn & chilli melts',10,'tuna2 corn150 yog80 cheese60 bread4 red0.5 chilli0.5 cuke0.5','Cook sweetcorn following the pack and drain. Combine with drained tuna, yoghurt, finely chopped onion and chilli. Toast bread lightly.|Pile the mix onto the toast, grate over cheddar and grill until hot and golden. Serve with cucumber sticks.')
quick('green','Lemony greens & white bean soup',15,'broc300 spin120 cannel1 garlic2 stock1 oil10 lemon1 cottage200 bread4','Fry chopped garlic in oil for 30 seconds. Add beans, broccoli, spinach, stock cube and 500 ml water. Bring to a simmer and cook for 10 minutes or until all veg is piping hot and tender.|Take off the heat and blend carefully with cottage cheese and lemon zest. Add juice to taste and serve with toast.')
quick('ques','Smoky bean & corn quesadillas',14,'wrap2 black1 corn120 cheese80 yog100 pap1 lime1 tom150','Cook the sweetcorn following the packet. Mash drained beans with paprika and half the lime juice. Spread over wraps, add corn and cheese, then fold shut.|Crisp each side in a dry pan over medium heat until hot inside. Cut into triangles. Serve with chopped tomatoes and lime yoghurt.')
quick('shak','Harissa eggs in a tomato skillet',17,'toms1 egg4 feta60 bread4 har20 spin120 oil5 onion1','Finely dice onion and soften in oil for 4 minutes. Fry the harissa briefly, then add tomatoes and spinach. Simmer for 6 minutes until thick and hot.|Make four hollows, crack in the eggs and cook covered until set. Crumble over feta and serve with toast.')
quick('salmon','Crispy salmon & potato cakes',22,'salmon2 pot400 egg1 flour25 oil10 peas150 yog100 lemon1','Pierce and microwave potatoes until fluffy, about 8–12 minutes. Mash with drained salmon, egg, flour and lemon zest. Form six flat cakes.|Fry in oil over medium heat until golden and cooked all the way through, about 4 minutes each side. Serve with cooked peas and lemon yoghurt.')
quick('gyros','Garlicky chickpea & feta pittas',12,'pea1 pitta2 cuke0.5 tom200 feta70 yog100 garlic1 pap1 oil10','Drain chickpeas, pat dry and sizzle in oil with paprika for 6 minutes. Mix crushed garlic into the yoghurt and chop the salad.|Warm the pittas, stuff with salad, chickpeas and crumbled feta and spoon over the garlic yoghurt.')
quick('bar','Chocolate caramel bars · vegan Twix-style',20,'pea1 cake3 dates140 banana1 van1 salt3 cannel1 choc100 paper1','Line an 18 cm square tin. If the dates are firm, soak them briefly in hot water and drain. Rinse both tins separately and dry well. Use 165 g drained chickpeas and 175 g cannellini beans. Freeze the surplus separately for another soup.|Blitz chickpeas, 55 g dates, banana, vanilla and a pinch of salt. Stir in crushed rice cakes and press into the tin. Chill while making the next layer.|Blend cannellini beans, remaining 85 g dates and a pinch of salt until smooth, adding only a teaspoon of water if needed. Spread over the base. Freeze for 35–45 minutes until firm.|Melt the chocolate gently, spread over the top and add a tiny pinch of salt. Score into 10 while the chocolate is still soft. Chill until set. Keep a couple in the fridge for up to 48 hours and freeze the rest the same day. Thaw portions in the fridge.')
meals.bar.count=10

