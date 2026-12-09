// ───────────── Ravens: letters and their consequences ─────────────
const WHO = {
  maela: { n: 'Maela Fenn', r: 'Your steward', h: 'blostron' }, harl: { n: 'Harl Brannoch', r: 'Captain of your guard', h: 'blostron' }, priest: { n: 'Sister Yune', r: 'Keeper of the sphere', h: 'blostron' },
  vesk: { n: 'Cassimer Vesk', r: 'Lord of the Dam', h: 'vesk' }, dorrick: { n: 'Ulla Dorrick', r: 'The Boar-Mother', h: 'dorrick' }, sillane: { n: 'Perrin Sillane', r: 'Banker of the Port', h: 'sillane' }, crown: { n: 'Brother Ansel Quill', r: 'Scholar of the Crown', h: 'crown' },
};
const rel = (h, v) => { G.rel[h] = clamp(G.rel[h] + v, -100, 100); };
const join = n => { for (let i = 0; i < n; i++) arrive(); };
const L = {
  intro: { from: 'maela', t: 'The hall is yours', p: ['My lord, the hall is yours now. So are its debts, its leaking roof, and twenty-four people who look at me as if I know what comes next.', 'The river gives us rich soil. The river also drowns it every year. So plant low and sleep high. The rest is only paperwork.'], c: [{ l: 'Then let us begin', f: () => 'Good. I have hung your first task at the top of the page. I will keep hanging them until you learn.' }] },
  toll: { from: 'vesk', t: 'The price of water', p: ['Lord Blostron. My dam stands between your fields and a great deal of water. It needs a new gate.', 'I ask thirty coin for its upkeep. I ask once.'], c: [
    { l: 'Pay thirty coin', h: '-30 coin. Vesk is pleased', n: { coin: 30 }, f: () => { pay({ coin: 30 }); rel('vesk', 20); return 'The river runs steady. Vesk sends a receipt. He has spelled your name wrong.'; } },
    { l: 'Send timber instead', h: '-30 timber. Vesk is content', n: { timber: 30 }, f: () => { pay({ timber: 30 }); rel('vesk', 6); return 'Vesk calls the timber adequate. From him that is a love song.'; } },
    { l: 'Refuse him', h: 'Vesk is angry. Farms grow less for 20 days', f: () => { rel('vesk', -25); G.f.dryFields = 20; return 'By morning the river has dropped a hand. The farmers do not ask why. They look upstream.'; } }] },
  folk: { from: 'maela', t: 'People at the gate', p: ['Nine people stand at our gate. Their village sits under a lake now. They have two goats, one pot and no songs left.', 'We can feed them, if we all eat a little less.'], c: [
    { l: 'Open the gate', h: '+9 people. Mood rises', f: () => { join(9); mod(5, 25, 'We took in the lost'); return 'They come in slowly, as if the ground might change its mind. The goats come in fast.'; } },
    { l: 'Take only the strong', h: '+5 people. Mood falls', f: () => { join(5); mod(-7, 25, 'We split families'); return 'Five come in. Four go on. Nobody at supper wants to sit near the window.'; } },
    { l: 'Turn them away', h: 'Mood falls hard', f: () => { mod(-11, 30, 'We shut the gate'); return 'They go without shouting, which is worse. The goats were the last to stop looking back.'; } }] },
  loan: { from: 'sillane', t: 'A friend with money', p: ['Dear friend. A young house with old stone is my favourite kind.', 'Let me lend you one hundred and twenty coin. You return one hundred and sixty next year. My mother says I am too soft.'], c: [
    { l: 'Take the loan', h: '+120 coin now. Owe 160 in a year', f: () => { give({ coin: 120 }); G.f.due = G.days + 116; rel('sillane', 10); return 'The chest arrives before your answer does. He was very sure of you.'; } },
    { l: 'Sell him fish and grain', h: '-45 food, +50 coin', n: { food: 45 }, f: () => { pay({ food: 45 }); give({ coin: 50 }); rel('sillane', 6); return 'He pays well. He also counts your barrels twice and smiles at the number.'; } },
    { l: 'Decline with thanks', h: 'Sillane is a little hurt', f: () => { rel('sillane', -4); return 'He writes back that the door is open. It sounds more like a window.'; } }] },
  due: { special: 1, from: 'sillane', t: 'The day has come', p: ['Dear friend. It is the day. I have brought my ledger, and two large men to carry it.', 'One hundred and sixty coin, please.'], c: [
    { l: 'Pay him', h: '-160 coin', n: { coin: 160 }, f: () => { pay({ coin: 160 }); rel('sillane', 25); return 'The large men seem sad to leave so soon.'; } },
    { l: 'Pay in timber and stone', h: '-70 timber, -50 stone', n: { timber: 70, stone: 50 }, f: () => { pay({ timber: 70, stone: 50 }); rel('sillane', 8); return 'He takes it. He says it is like being paid in furniture.'; } },
    { l: 'Refuse to pay', h: 'Sillane is furious. No market coin for 60 days', f: () => { rel('sillane', -45); G.f.noTrade = 60; return 'He closes the ledger very gently. By evening no merchant will say your name.'; } }] },
  thief: { from: 'maela', t: 'A hand in the grain', p: ['Tam Rell was caught in the food store with a sack of grain. He has three children and a very poor plan.', 'The old law says take his hand. I am only telling you what the old law says.'], c: [
    { l: 'Forgive him', h: 'Mood rises. He will remember', f: () => { mod(4, 20, 'Mercy for Tam Rell'); G.f.tam = 1; return 'He cannot speak. His wife speaks for both of them, at length.'; } },
    { l: 'Make him work it off', h: '+25 timber', f: () => { give({ timber: 25 }); return 'He cuts wood like a man being chased. He sleeps at home.'; } },
    { l: 'Take the hand', h: 'Mood falls. +20 food saved', f: () => { mod(-10, 30, 'The old law'); give({ food: 20 }); return 'It is done before noon. Nobody steals again. Nobody sings either.'; } }] },
  calf: { from: 'maela', t: 'Found by the river', p: ['The woodcutters found an elephant calf by the river. Her mother is gone.', 'She has already eaten my hat.'], c: [
    { l: 'Raise her', h: '-40 food. A new elephant in 40 days', n: { food: 40 }, f: () => { pay({ food: 40 }); G.f.calfAt = G.days + 40; mod(5, 20, 'The calf'); return 'The children have named her eleven times. She answers to none of them.'; } },
    { l: 'Sell her to Sillane', h: '+90 coin', f: () => { give({ coin: 90 }); rel('sillane', 8); mod(-5, 20, 'We sold the calf'); return 'She goes down the river on a barge with a ribbon on. Your own elephant watches until dark.'; } },
    { l: 'Return her to the herd', h: 'Mood rises', f: () => { mod(8, 25, 'The calf went home'); return 'The herd takes her in. An old cow looks at you for a long time, and then nods. Or a fly bit her.'; } }] },
  bride: { from: 'vesk', t: 'A match', p: ['You have a daughter. I have a son. He reads books, which I forgive.', 'Join our houses, and the river will always be kind to you. Send Isaura, and that old stone ball as her dowry.'], c: [
    { l: 'Yes to the boy, no to the sphere', h: 'Vesk is interested', f: () => { rel('vesk', 12); return 'He answers with one word. Later. Isaura asks if the boy is at least tall.'; } },
    { l: 'Promise both, send neither', h: 'Vesk is delighted. An oath to break', f: () => { rel('vesk', 40); G.f.oath = G.days + 70; return 'Vesk sends a silver cup. Maela locks it away and says nothing, very loudly.'; } },
    { l: 'Refuse', h: 'Vesk is insulted. Your people cheer', f: () => { rel('vesk', -20); mod(5, 20, 'Isaura stays'); return 'Isaura reads your answer twice and smiles for a week.'; } }] },
  oath: { special: 1, from: 'vesk', t: 'You swore', p: ['You swore me a bride and a sphere. My son has bought a coat.', 'I am looking at the river and I do not see a boat.'], c: [
    { l: 'Blame the roads', h: 'Vesk is furious', f: () => { rel('vesk', -60); return 'He does not reply. The raven comes back with the letter still tied on, and two feathers missing.'; } },
    { l: 'Send Isaura for a season', h: '+60 coin. Vesk is pleased. Mood falls', f: () => { rel('vesk', 25); give({ coin: 60 }); mod(-7, 30, 'Isaura is away'); return 'She writes after a week. The boy is tall. The soup is cold. She has counted his guards.'; } },
    { l: 'Send a painted catapult stone', h: 'A gamble', f: () => { if (R() < .5) { rel('vesk', 10); return 'He sets it on a velvet cushion. You hear he talks to it.'; } rel('vesk', -70); return 'It rained on the road. The gold washed off in his hands.'; } }] },
  ransom: { from: 'dorrick', t: 'We have your girl', p: ['We have your girl. She rode on my hill. She bit my cousin, so we like her.', 'Seventy coin, or fifty stone, and she walks home fat.'], c: [
    { l: 'Pay the coin', h: '-70 coin', n: { coin: 70 }, f: () => { pay({ coin: 70 }); rel('dorrick', 10); return 'Isaura walks in two days later with a boar tooth on a string. She will not say how she got it.'; } },
    { l: 'Pay the stone', h: '-50 stone', n: { stone: 50 }, f: () => { pay({ stone: 50 }); rel('dorrick', 10); return 'The Dorricks load the carts themselves. They sing while they do it. It is not a nice song.'; } },
    { l: 'Let her stay a while', h: 'Dorrick is charmed. +2 guards. Mood falls', f: () => { rel('dorrick', 30); mod(-6, 25, 'Isaura is in the hills'); addGuard(); addGuard(); return 'She comes home with two hillmen who say they work for her now.'; } }] },
  spears: { from: 'dorrick', t: 'Ugly and sharp', p: ['Iron spears. Forty-five coin for all your men.', 'They are ugly. They are sharp. Same as me.'], c: [
    { l: 'Buy them', h: '-45 coin. Guards hit harder, always', n: { coin: 45 }, f: () => { pay({ coin: 45 }); G.f.spears = 1; rel('dorrick', 10); return 'Harl tests one on a gate. We need a new gate.'; } },
    { l: 'Offer grain', h: '-60 food. Guards hit harder, always', n: { food: 60 }, f: () => { pay({ food: 60 }); G.f.spears = 1; rel('dorrick', 14); return 'The hills are hungry. She takes the grain and throws in a helmet.'; } },
    { l: 'Not today', f: () => { rel('dorrick', -5); return 'Suit yourself, she writes. Wood burns.'; } }] },
  scholar: { from: 'crown', t: 'One week by the sphere', p: ['I study the Long Rain, the one that drowned the old empire. I am told you keep a sphere that hums.', 'I ask for one week beside it, and a dry bed.'], c: [
    { l: 'Let him study it', h: '+50 coin. Word may spread to Vesk', f: () => { give({ coin: 50 }); rel('vesk', -10); G.f.crown = 1; return 'On the last night he comes out white as milk. He says it is not humming. He says it is counting.'; } },
    { l: 'Trade for his flood records', h: 'You will learn how high the Rains will rise', f: () => { G.f.records = 1; return `He leaves three hundred years of floods in tiny handwriting. These Rains should be ${floodName(G.peak)}.`; } },
    { l: 'Send him away', h: 'The secret keeps', f: () => { mod(2, 15, 'Our secret'); return 'He leaves politely. He looks back at the shrine nine times. Maela counted.'; } }] },
  bard: { from: 'maela', t: 'A singer, sadly', p: ['A singer is here. For twenty coin he will write a song about you.', 'He says he can rhyme Blostron with something kind.'], c: [
    { l: 'Pay him', h: '-20 coin. Mood rises', n: { coin: 20 }, f: () => { pay({ coin: 20 }); mod(8, 25, 'The song of Blostron'); return 'In the song you are taller. Nobody minds.'; } },
    { l: 'Do not pay him', h: 'Mood falls a little', f: () => { mod(-3, 20, 'The other song'); return 'He finds a rhyme for free. The children already know it.'; } }] },
  mason: { from: 'harl', t: 'The man who built the dam', p: ['A mason has come down from Vesk land. He helped build the dam, and was never paid.', 'He has the drawings in his boot. He wants forty coin.'], c: [
    { l: 'Buy the drawings', h: '-40 coin. Floods rise less, every year', n: { coin: 40 }, f: () => { pay({ coin: 40 }); G.f.dam = 1; G.peak -= .15; return 'Now we know which gates Vesk opens, and when. We cut a side channel before he does.'; } },
    { l: 'Hand him to Vesk', h: 'Vesk is grateful. Mood falls', f: () => { rel('vesk', 28); mod(-6, 25, 'We gave up the mason'); return 'Vesk thanks you. The boot is returned. Only the boot.'; } },
    { l: 'Send him on', f: () => 'He goes downriver to sell the same drawings to Sillane.' }] },
  desert: { from: 'harl', t: 'Three men with no banner', p: ['Three Vesk spearmen walked into camp last night and asked for soup.', 'They say they will fight for anyone who has some.'], c: [
    { l: 'Give them soup', h: '+3 guards. Vesk is angry', f: () => { for (let i = 0; i < 3; i++) addGuard(); rel('vesk', -14); return 'They eat four bowls each. I would put them by the wall, my lord, not by the kitchen.'; } },
    { l: 'Send them back', h: 'Vesk is grateful', f: () => { rel('vesk', 20); return 'They go quietly. One of them leaves his spoon.'; } }] },
  feast: { from: 'maela', t: 'The lantern feast', p: ['The harvest is in. The people want their lantern feast. They float a light on the river for each person they lost to it.', 'It is a lot of lanterns, my lord.'], when: () => G.season === 1 && G.sday > 18, c: [
    { l: 'A full feast', h: '-60 food. Mood rises a lot', n: { food: 60 }, f: () => { pay({ food: 60 }); mod(13, 40, 'The lantern feast'); return 'The whole river is gold until morning. Even Maela dances. She will deny it.'; } },
    { l: 'A small one', h: '-25 food. Mood rises', n: { food: 25 }, f: () => { pay({ food: 25 }); mod(6, 30, 'The lantern feast'); return 'Short, quiet and lovely. You light one too.'; } },
    { l: 'Not this year', h: 'Mood falls', f: () => { mod(-7, 25, 'No feast'); return 'They light the lanterns anyway, at home, with the doors shut.'; } }] },
  fever: { from: 'priest', t: 'River fever', p: ['The water has brought fever to the lower street. The children have it worst.'], when: () => G.season === 3 && G.sday > 8, c: [
    { l: 'Buy medicine from the port', h: '-35 coin', n: { coin: 35 }, f: () => { pay({ coin: 35 }); mod(4, 20, 'The fever passed'); return 'It smells like a wet dog, and it works.'; } },
    { l: 'Carry them up to the hall', h: '-30 food', n: { food: 30 }, f: () => { pay({ food: 30 }); mod(7, 25, 'They slept in your hall'); return 'For a week you step over sleeping families to reach your own bed. Nobody forgets it.'; } },
    { l: 'Let it pass', h: 'Some will leave', f: () => { leave(3, 'mood'); mod(-8, 25, 'The fever'); return 'It passes. Three families pass with it, over the hill.'; } }] },
  warn: { special: 1, from: 'harl', t: 'Black boats', p: () => ['Black boats above the bend, my lord. They fly no banners, but I know heron feathers when I see them.', 'They will be here in ten days. They go for the granary first, then the market, then the homes. Put your banner between.', ...(flag('tam') ? ['Tam Rell rowed up at night and cut two of their boats loose. He says that is for the grain.'] : [])], c: [
    { l: 'Call up the people', h: '+3 guards. Mood falls a little', f: () => { for (let i = 0; i < 3; i++) addGuard(); mod(-3, 15, 'Called to arms'); if (flag('tam')) G.f.raidSoft = 2; return 'Three farmers step forward with three spears and, I think, one helmet between them.'; } },
    { l: 'Send Vesk a gift', h: '-50 coin. Fewer raiders', n: { coin: 50 }, f: () => { pay({ coin: 50 }); rel('vesk', 10); G.f.raidSoft = 3 + (flag('tam') ? 2 : 0); return 'He denies that they are his men. He also calls half of them home.'; } },
    { l: 'Let them come', h: 'Mood rises if you have 4 guards', f: () => { if (flag('tam')) G.f.raidSoft = 2; if (G.guards.length >= 4) { mod(5, 20, 'Our lord is brave'); return 'The men cheer. Then they go and check their shields again.'; } return 'It was well said, my lord. I only wish we had some guards to hear it.'; } }] },
  hum: { special: 1, from: 'priest', t: 'The sphere is humming', p: () => [`The sphere began to hum at dawn. The milk shook in its cups. The Rains will come within days, and by the sound they will be ${floodName(G.peak)}.`, G.peak < .9 ? 'Only the lowest ground will go under.' : G.peak < 1.2 ? 'Every field by the river will go under. Some of the streets too.' : 'I have not heard it like this before. Move everything you love uphill.'], c: [
    { l: 'Tell everyone', h: 'They get ready. +30 timber', f: () => { give({ timber: 30 }); mod(-2, 15, 'Fear of the Rains'); return 'All night they carry things uphill. They pull down the old fence for wood. You hear laughing, which surprises you.'; } },
    { l: 'Hold a blessing', h: '-30 food. Mood rises', n: { food: 30 }, f: () => { pay({ food: 30 }); mod(9, 30, 'The blessing'); return 'Everyone lays a hand on the sphere. It is warm. It should not be warm.'; } },
    { l: 'Keep it quiet', h: 'No change, for now', f: () => { mod(-6, 30, 'You knew about the Rains'); return 'They will work it out. People always look at a lord’s face.'; } }] },
};
const FIRST = ['toll', 'folk', 'loan', 'thief', 'calf'];
function mail(id) { if (!G.mail.includes(id)) { G.mail.push(id); hook.letter(id); } }
function postDay() {
  if (flag('due') && G.days >= G.f.due) { G.f.due = 0; mail('due'); return; }
  if (flag('oath') && G.days >= G.f.oath) { G.f.oath = 0; mail('oath'); return; }
  if (G.days < G.nextMail || G.mail.length || (G.raid && G.raid.on)) return;
  let id = FIRST.find(k => !G.seen.includes(k));
  const now = Object.keys(L).filter(k => !L[k].special && k !== 'intro' && !G.seen.includes(k));
  const timed = now.find(k => L[k].when && L[k].when()); if (timed) id = timed;
  if (!id) { const pool = now.filter(k => !L[k].when && !(k === 'spears' && flag('spears'))); if (!pool.length) { G.seen = G.seen.filter(k => ['bride', 'scholar', 'mason', 'spears', 'loan'].includes(k)); } else id = pick(pool); }
  if (id) { mail(id); G.nextMail = G.days + 11 + (R() * 5 | 0); }
}
function openLetter(id) { const l = L[id]; return { ...l, p: typeof l.p === 'function' ? l.p() : l.p, w: WHO[l.from] }; }
function answer(id, k) { const c = L[id].c[k]; if (c.n && !can(c.n)) return null; G.mail = G.mail.filter(x => x !== id); if (!L[id].special) G.seen.push(id); const r = c.f(); housing(); jobs(); return r; }
