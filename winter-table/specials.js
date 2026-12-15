foods(0,`
choi g 15 1.5 1 550 Pak choi
basil g 24 3 2 3200 Fresh basil
courgette ea 35 2 2 58 Courgettes
`)
foods(1,'breast g 112 24 0 675 Chicken breast')
foods(2,`
parm g 405 36 0 1760 Parmesan
but g 744 0.5 0 850 Butter
`)
foods(3,'gnocchi g 158 4 2 280 Potato gnocchi')
foods(4,`
silk g 59 6 0.5 570 Silken tofu
roast jar 110 3 5 160 Roasted red peppers, 450 g jar
sun ea 23 0.5 0.6 10 Sun-dried tomatoes in olive oil
goch g 200 5 3 1400 Gochujang
pass g 34 1.5 1.5 130 Passata
`)
foods(6,`
honey g 310 0 0 460 Honey
fishs ml 60 10 0 800 Fish sauce
ses g 573 18 12 1280 Sesame seeds
rose tsp 4 0 0 6 Dried rosemary
`)
quick('pesto','Silky red pepper & tomato pasta',15,'pasta150 roast1 silk300 sun5 har6 garlic1 basil10 parm20','Boil the pasta until just tender. Save a mug of starchy water. Drain the roasted peppers and silken tofu. Use silken tofu here so the sauce blends smoothly.|Blitz the peppers, tofu, five sun-dried tomatoes, harissa, crushed garlic and half the basil. Simmer in a wide pan for a few minutes until hot.|Toss with pasta and a little cooking water to make a glossy sauce. Finish with parmesan and torn basil.')
quick('soup','Pepper soup & honey-feta toasties',18,'roast1 red1 tom150 pea1 pass250 har10 stock1 cottage220 bread4 feta50 honey10 garlic1 lemon1 oil5','Cook diced red onion, halved tomatoes, garlic and harissa in oil for 4 minutes. Add drained peppers, rinsed chickpeas, passata and the stock cube made up with 600 ml hot water. Simmer for 10 minutes.|Remove from the heat and blend carefully with 100 g cottage cheese. Set half the soup aside for tomorrow. Cool and refrigerate within two hours.|Make two toasties today. Mix 60 g cottage cheese, 25 g feta, half the honey and a little lemon zest. Divide between two slices, close with the other slices and toast both sides in a dry pan. Dip in hot soup with a squeeze of lemon.')
meals.soup.items=parse('roast1 red1 tom150 pea1 pass250 har10 stock1 cottage100 garlic1 oil5')
meals.soup.count=4
quick('dipper','Honey-feta toasties',8,'cottage60 bread4 feta25 honey5 lemon0.5','Stir 60 g cottage cheese, 25 g crumbled feta, honey and a little lemon zest together. Split the filling between two sandwiches. Dry-toast both sides until golden. Squeeze a little lemon into the soup.')
quick('soup2','Pepper soup & fresh toasties',8,'','Heat yesterday’s reserved soup in a saucepan until steaming throughout, stirring often. Make the toasties fresh.')
meals.soup2.steps.push(meals.dipper.steps[0])
meals.soup.source=meals.soup2.source=meals.pesto.source='Adapted from an Emily English recipe shared on Instagram.'
meals.bar.count=10
meals.bar.steps[3]='Melt the chocolate gently and spread it over the caramel. Add a tiny pinch of salt. Score into 10 bars while soft, then freeze until firm, about 2 hours. Slice with a warm knife. Refrigerate what you’ll eat within 48 hours and freeze the rest on the day you make them. Thaw single bars in the fridge.'
meals.bar.source='Adapted from @firsttakehadrian. Ten dates can vary a lot in size, so the estimate uses 140 g in total. Expect a soft base and a firm chocolate snap.'
const pics={crumble:14,brunch:16,pancake:15,melt:17,soup:13,soup2:13,pesto:12,bar:8}
batch(11,'Sticky gochujang chicken',10,30,'Glossy soy and honey chicken over ginger coconut broth. Fresh rice and greens take minutes on the second night.','Adapted from @georgiamaysalamat. The screenshot cuts off mid-method, so the cooking steps and lighter glaze here are original.',
'breast650 red1 garlic3 ginger30 goch50 honey35 stock1 coco1 fishs10 soy30 oil10 chilli0.5',
'Finely slice the red onion and grate the garlic and ginger. Soften in half the oil for 4 minutes. Add gochujang, 10 g honey, 600 ml stock made with the cube, coconut milk and fish sauce. Simmer gently for 12 minutes.|Meanwhile, cut chicken into thin strips. Fry in the remaining oil in a wide pan, in batches if needed, until thoroughly cooked. Mix soy with 25 g honey, chilli flakes and 2 tbsp water. Add to the chicken and bubble, turning until glossy and steaming.|Divide broth and chicken into equal halves, reserving tomorrow’s portions separately. Make fresh sides each night.',
[['Sticky gochujang chicken & coconut rice bowls',6,'choi240 rice1 lime1 ses12','Simmer halved pak choi in tonight’s broth for 3–5 minutes. Heat the rice per pack. Divide between bowls, pour over the broth and add sticky chicken, lime and sesame.'],
['Ginger chicken, broccoli & lime broth',12,'broc300 peas120 rice1 lime1 ses12','Simmer the reserved broth with broccoli and peas until tender. Add the chicken and stir until steaming throughout. Serve over freshly heated rice with lime and sesame.']])
batch(16,'Golden gnocchi lasagne',15,48,'Soft gnocchi in a rich vegetable ragù under one layer of bubbling cheddar and parmesan sauce. No pasta sheets to stack.','Adapted from Emily English’s gnocchi lasagne. This four-portion version uses turkey mince and a whole pack of gnocchi.',
'turkey500 puree25 toms2 carrot150 red1 courgette1 mush250 garlic2 rose1 stock1 gnocchi500 basil10 but20 flour20 milk400 cheese50 parm25 oil10',
'Heat the oven to 190°C fan. Grate carrot and courgette, chop the onion and mushrooms finely. Brown mince in oil in a large, deep pan. Stir in the veg, crushed garlic and rosemary and cook until the water from the mushrooms evaporates, about 8 minutes.|Add tomato purée, chopped tomatoes and 150 ml stock made with the cube. Simmer briskly for about 12 minutes until thick and the mince is thoroughly cooked. Add torn basil. Stir in the gnocchi and simmer until tender according to its pack.|While the ragù bubbles, melt butter in a small pan. Stir in flour for 1 minute. Whisk in the milk in stages until smooth, then simmer for 3 minutes until thick. Melt in cheddar and half the parmesan.|Spoon ragù and gnocchi into a baking dish, top with the white sauce and remaining parmesan. Bake until golden and bubbling, about 12–15 minutes. Split into two equal halves.',
[['Golden gnocchi lasagne',5,'broc250','Cook broccoli according to the pack and serve with half the bake shared between two.'],
['Baked gnocchi with sharp apple slaw',25,'apple1 cab150 carrot100 vine15 yog60','Add a spoonful of water to the saved bake. Cover and reheat at 180°C fan for 20–25 minutes, uncovering for the last 5, until steaming throughout. Dress shredded cabbage, grated carrot and apple with vinegar and yoghurt.']])
batches[7].pic=11
batches[8].pic=9
batches[9].pic=10
lunches.splice(2,2,'soup','soup2')
lunches[4]='pesto'
lunches[6]='satay'
lunches[12]='pesto'
lunches[17]='salmon'
lunches[16]='pesto'
lunches[13]='soup'
lunches[14]='soup2'
reminders[2]+=' Chill half the soup for lunch tomorrow.'
reminders[13]+=' Save two soup portions for lunch tomorrow.'
const strength={
 press:['Dumbbell floor press','Pecs · triceps · front shoulders','chest triceps shoulders','8–12','dumbbell-floor-press.html','Lie on your back, knees bent. Hold the weights above your chest with wrists straight. Lower for two seconds, elbows angled about 45° from your ribs. Pause as your upper arms touch down and press up.','Try a wall press-up if the dumbbells are too heavy.'],
 row:['Supported dumbbell row','Lats · upper back · biceps','back biceps','10 each','one-arm-dumbbell-row.html','Brace one hand and knee on a steady bench. Keep your spine long and hips square. Pull the weight towards your back pocket, pause and lower it without twisting. Switch sides.','Use a lighter weight or a small filled bottle.'],
 squat:['Goblet squat','Quads · glutes · core','quads glutes core','8–12','dumbbell-goblet-squat','Hold one weight at chest height. Sit down between your hips with heels grounded and knees following your toes. Stand tall by pressing through your whole foot.','Start with bodyweight sit-to-stands from the bench.'],
 curl:['Standing dumbbell curl','Biceps · forearms','biceps forearms','8–12','standing-dumbbell-curl.html','Stand tall, palms forwards, with elbows near your ribs. Lift without swinging. Squeeze briefly and lower for three seconds.','Use light bottles if needed. Shorten the set if your shoulders start to rock.'],
 close:['Narrow press-up','Triceps · pecs','triceps chest','6–10','close-grip-push-up.html','Set hands just inside shoulder width, keeping elbows close. Make a long line from head to heels. Lower chest between hands, then push the surface away.','Use a wall or a sturdy bench secured against a wall.'],
 push:['Incline press-up','Pecs · triceps · front shoulders','chest triceps shoulders','8–15','bench-pushups.html','Secure the bench against a wall. Place hands just wider than shoulders. Brace your middle and lower your chest towards the bench. Press back up without letting your hips sag.','Stand more upright at a wall. Move to floor press-ups only when ready.'],
 hinge:['Dumbbell hip hinge','Hamstrings · glutes · back','ham glutes back','8–12','dumbbell-stiff-leg-deadlift.html','Stand tall with soft knees and weights close to thighs. Push hips back, keeping your back neutral. Stop at a gentle hamstring stretch. Drive hips forwards to stand.','Practise without weights first. Keep the movement short.'],
 hammer:['Hammer curl','Biceps · brachialis · forearms','biceps forearms','8–12 each','one-arm-standing-hammer-curl.html','Keep your thumb pointing upwards and upper arm still. Bring the weight towards your shoulder in a smooth arc, then lower slowly. Complete both arms.','Start with a light bottle and keep the elbow close.'],
 bug:['Dead bug','Deep abdominals · hip control','core','6 each','dead-bug','Lie on your back with arms up, knees above hips. Breathe out as you extend one leg and the opposite arm. Keep your back still. Return and alternate.','Use heel taps only, arms relaxed at your sides.'],
 erg:['Rowing technique','Legs · glutes · back · arms','quads glutes back biceps','steady','https://www.concept2.com/rowerg-start','Start with shins almost vertical, arms long and spine neutral. Press through the feet, open the hips slightly, then draw the handle towards the lower ribs. Return hands first, then hinge, then bend the knees.','Shorten the slide and keep the resistance comfortable.']
}
const sessions={
 A:['Chest & biceps',32,['press','row','squat','curl','close'],'Two controlled sets of each. Start with a five-minute easy row and a few unweighted practice reps.'],
 B:['Push, pull & arms',35,['push','hinge','row','hammer','close','bug'],'Warm up with five gentle minutes on the rower. Use a comfortable incline for both press-up variations.'],
 R:['Steady row',24,['erg'],'Start with 4 minutes easy. Row steadily for 16 minutes at a pace where you can talk but not sing. Ease down for 4 minutes.'],
 W:['Brisk walk',35,[],'Walk briskly for 35 minutes if comfortable. Split it into 10, 10 and 15 minutes around meals or walk together outside.'],
 X:['Christmas Day off',0,[],'No training planned. Take a gentle walk together if it feels good.']
}

