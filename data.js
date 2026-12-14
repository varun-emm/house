// Teams and players. Squads are the 2026 sides; every rating is made up for the game.
// name | shirt | no | role W/K keeper B bat A all-round P pace S spin | flags o=overseas u=uncapped x=first XI c=captain | hand | bat | power | bowling | look (skin, beard, hair) | bats at | special
// bowling: f pace, o off spin, l leg spin, s left-arm spin, w left-arm wrist spin + km/h + arm + control
const RAW = {
CSK: `Sanju Samson|SAMSON||K|x|R|.84|.96||310|1|
Ayush Mhatre|MHATRE||B|ux|R|.76|.9||200|1|
Ruturaj Gaikwad|GAIKWAD|31|B|xc|R|.86|.88||210|2|
Dewald Brevis|BREVIS||B|ox|R|.82|1.06||001|4|
Shivam Dube|DUBE|25|A|x|L|.78|1.1|f128R.6|210|5|stand
Prashant Veer|VEER||A|ux|L|.66|.92|s88L.68|310|6|
MS Dhoni|DHONI|7|W|ux|R|.78|1.06||312|7|heli
Jamie Overton|OVERTON||A|ox|R|.6|1|f142R.7|011|8|
Noor Ahmad|NOOR||S|ox|R|.34|.7|w90L.84|110|9|ghost
Matt Henry|HENRY||P|ox|R|.36|.75|f139R.8|011|10|toe
Khaleel Ahmed|KHALEEL||P|x|R|.22|.6|f138L.76|210|11|
Kartik Sharma|KARTIK||K|u|R|.7|.98||200|5|
Sarfaraz Khan|SARFARAZ||B||R|.72|.86||210|4|
Matthew Short|SHORT||A|o|R|.74|.95|o86R.58|001|2|
Akeal Hosein|AKEAL||S|o|L|.4|.76|s91L.8|510|9|
Anshul Kamboj|KAMBOJ||P|u|R|.3|.7|f134R.76|210|10|
Rahul Chahar|R CHAHAR||S||R|.2|.6|l88R.73|200|11|`,
MI: `Rohit Sharma|ROHIT|45|B|x|R|.85|1.02||210|1|moon
Quinton de Kock|DE KOCK||W|ox|L|.82|.98||001|1|
Suryakumar Yadav|SURYA|63|B|x|R|.88|1.02||310|3|s360
Tilak Varma|TILAK||B|x|L|.83|.96||310|4|
Hardik Pandya|HARDIK|33|A|xc|R|.79|1.1|f136R.72|310|5|face
Will Jacks|JACKS||A|ox|R|.78|1.02|o89R.62|011|3|
Naman Dhir|DHIR||B|ux|R|.68|.94||210|6|
Mitchell Santner|SANTNER||A|ox|L|.62|.88|s87L.85|001|7|
Deepak Chahar|CHAHAR||P|x|R|.5|.85|f132R.74|210|8|
Trent Boult|BOULT|18|P|ox|R|.3|.7|f138L.82|011|10|
Jasprit Bumrah|BUMRAH|93|P|x|R|.2|.6|f142R.95|310|11|leg
Ryan Rickelton|RICKELTON||K|o|L|.79|1.0||011|1|
Sherfane Rutherford|RUTHERFORD||B|o|L|.73|1.06||510|5|
Shardul Thakur|THAKUR||A||R|.46|.85|f131R.64|310|8|
Corbin Bosch|BOSCH||A|o|R|.52|.9|f140R.68|011|8|
Ashwani Kumar|ASHWANI||P|u|R|.15|.6|f138L.7|210|11|
AM Ghazanfar|GHAZANFAR||S|o|R|.28|.7|o88R.78|110|10|`,
RCB: `Phil Salt|SALT||K|ox|R|.85|1.06||011|1|
Virat Kohli|KOHLI|18|B|x|R|.91|.94||210|1|s360
Devdutt Padikkal|PADIKKAL||B|x|L|.8|.9||210|3|
Rajat Patidar|PATIDAR||B|xc|R|.83|1.0||210|4|
Jitesh Sharma|JITESH||W|x|R|.76|1.04||210|6|
Tim David|DAVID||B|ox|R|.8|1.13||111|6|moon
Krunal Pandya|KRUNAL||A|x|L|.63|.86|s90L.78|310|7|
Romario Shepherd|SHEPHERD||A|ox|R|.62|1.12|f136R.6|510|8|
Bhuvneshwar Kumar|BHUVI||P|x|R|.32|.65|f131R.86|210|9|toe
Suyash Sharma|SUYASH||S|ux|R|.12|.5|l90R.76|200|11|ghost
Josh Hazlewood|HAZLEWOOD||P|ox|R|.15|.55|f139R.92|001|11|
Venkatesh Iyer|V IYER||A||L|.75|.96|f120R.42|210|4|
Jacob Bethell|BETHELL||A|o|L|.75|.93|s85L.56|301|3|
Rasikh Dar|RASIKH||P|u|R|.2|.6|f138R.7|110|10|
Jacob Duffy|DUFFY||P|o|R|.15|.55|f136R.77|001|11|
Swapnil Singh|SWAPNIL||A|u|R|.42|.8|s86L.66|310|8|
Mangesh Yadav|MANGESH||P|u|L|.3|.75|f134L.66|310|10|`,
KKR: `Finn Allen|ALLEN||W|ox|R|.8|1.11||001|1|stand
Sunil Narine|NARINE||A|ox|L|.69|1.06|o88R.9|510|1|
Ajinkya Rahane|RAHANE||B|xc|R|.78|.86||210|3|
Angkrish Raghuvanshi|ANGKRISH||B|ux|R|.77|.91||210|4|
Cameron Green|GREEN||A|ox|R|.82|1.07|f136R.66|001|4|
Rinku Singh|RINKU||B|x|L|.82|1.07||310|5|moon
Ramandeep Singh|RAMANDEEP||A|x|R|.64|1.0|f124R.5|210|7|
Harshit Rana|HARSHIT||P|x|R|.42|.92|f140R.74|210|8|
Vaibhav Arora|V ARORA||P|ux|R|.15|.55|f137R.75|210|10|
Varun Chakravarthy|VARUN||S|x|R|.12|.5|l93R.91|310|11|ghost
Matheesha Pathirana|PATHIRANA||P|ox|R|.12|.5|f143R.76|400|11|toe
Rovman Powell|POWELL||B|o|R|.75|1.11||510|6|
Rachin Ravindra|RACHIN||A|o|L|.79|.92|s84L.62|200|2|
Rahul Tripathi|TRIPATHI||B||R|.73|.92||210|3|
Tim Seifert|SEIFERT||K|o|R|.77|1.02||011|1|
Anukul Roy|ANUKUL||A|u|L|.46|.82|s87L.72|210|8|
Umran Malik|UMRAN||P||R|.12|.5|f150R.55|110|11|`,
SRH: `Travis Head|HEAD||B|ox|L|.87|1.08|o84R.45|011|1|stand
Abhishek Sharma|ABHISHEK||A|x|L|.89|1.11|s84L.52|200|1|moon
Ishan Kishan|KISHAN||W|x|L|.83|1.0||210|3|
Heinrich Klaasen|KLAASEN||K|ox|R|.88|1.14||001|4|
Nitish Kumar Reddy|NITISH||A|x|R|.76|1.0|f132R.58|300|5|
Aniket Verma|ANIKET||B|ux|R|.7|1.08||310|6|
Liam Livingstone|LIVINGSTONE||A|o|R|.75|1.1|l86R.58|011|6|
Pat Cummins|CUMMINS||P|oxc|R|.5|.95|f141R.85|001|8|face
Harsh Dubey|H DUBEY||A|ux|L|.5|.82|s88L.72|210|8|
Harshal Patel|HARSHAL||P|x|R|.36|.8|f130R.77|210|9|
Eshan Malinga|E MALINGA||P|ox|R|.15|.5|f141R.74|300|11|toe
Jaydev Unadkat|UNADKAT||P|x|R|.25|.65|f130L.73|210|10|
Zeeshan Ansari|ZEESHAN||S|u|R|.15|.5|l88R.71|210|11|
Salil Arora|S ARORA||K|u|R|.66|.98||200|5|
R Smaran|SMARAN||B|u|L|.7|.88||200|4|
Shivam Mavi|MAVI||P||R|.25|.75|f139R.66|210|10|`,
RR: `Yashasvi Jaiswal|JAISWAL||B|x|L|.88|1.04||210|1|s360
Vaibhav Suryavanshi|VAIBHAV||B|uxy|L|.8|1.08||200|1|
Riyan Parag|PARAG||A|xc|R|.78|1.0|o85R.5|210|3|
Dhruv Jurel|JUREL||W|x|R|.78|.95||210|4|
Shimron Hetmyer|HETMYER||B|ox|L|.78|1.08||410|5|stand
Donovan Ferreira|FERREIRA||A|ox|R|.71|1.08|o84R.45|011|6|
Ravindra Jadeja|JADEJA||A|x|L|.72|.9|s92L.84|310|7|
Jofra Archer|ARCHER||P|ox|R|.4|.95|f146R.85|510|8|face
Ravi Bishnoi|BISHNOI||S|x|R|.18|.55|l93R.81|210|10|ghost
Tushar Deshpande|TUSHAR||P|x|R|.25|.65|f139R.69|210|10|
Nandre Burger|BURGER||P|ox|R|.15|.5|f141L.75|011|11|
Sandeep Sharma|SANDEEP||P||R|.15|.5|f126R.78|210|11|
Sam Curran|CURRAN||A|o|L|.67|.92|f132L.7|011|6|
Lhuan-dre Pretorius|PRETORIUS||K|o|L|.76|1.03||001|1|
Shubham Dubey|S DUBEY||B|u|L|.67|1.0||210|6|
Kwena Maphaka|MAPHAKA||P|o|L|.12|.5|f144L.67|500|11|
Yudhvir Singh|YUDHVIR||P|u|R|.4|.85|f136R.62|310|9|`,
DC: `KL Rahul|RAHUL||W|x|R|.86|.95||210|1|
Pathum Nissanka|NISSANKA||B|ox|R|.8|.92||310|1|
Nitish Rana|N RANA||B|x|L|.74|.95|o82R.4|210|3|
Tristan Stubbs|STUBBS||K|ox|R|.83|1.06||001|4|stand
Axar Patel|AXAR||A|xc|L|.75|1.0|s91L.85|210|5|
David Miller|MILLER||B|ox|L|.8|1.07||011|6|moon
Ashutosh Sharma|ASHUTOSH||B|ux|R|.73|1.1||210|7|
Vipraj Nigam|VIPRAJ||A|ux|R|.52|.92|l87R.73|200|8|
Mitchell Starc|STARC||P|ox|L|.32|.85|f144L.86|001|9|toe
Kuldeep Yadav|KULDEEP||S|x|L|.22|.55|w86L.9|210|10|ghost
T Natarajan|NATARAJAN||P|x|L|.1|.45|f134L.79|310|11|
Abishek Porel|POREL||K|u|L|.72|.93||200|2|
Karun Nair|NAIR||B||R|.74|.86||210|3|
Sameer Rizvi|RIZVI||B|u|R|.71|1.04||210|5|
Auqib Nabi|NABI DAR||P|u|R|.35|.7|f132R.73|110|9|
Mukesh Kumar|MUKESH||P||R|.12|.5|f134R.71|310|11|
Lungi Ngidi|NGIDI||P|o|R|.12|.5|f138R.77|510|11|`,
PBKS: `Priyansh Arya|ARYA||B|ux|L|.8|1.05||200|1|
Prabhsimran Singh|PRABH||W|ux|R|.83|1.06||210|1|
Shreyas Iyer|SHREYAS||B|xc|R|.88|1.02||210|3|s360
Nehal Wadhera|WADHERA||B|ux|L|.76|.96||200|4|
Marcus Stoinis|STOINIS||A|ox|R|.78|1.1|f130R.58|110|5|stand
Shashank Singh|SHASHANK||B|ux|R|.79|1.07|f118R.35|210|6|
Marco Jansen|JANSEN||A|ox|R|.56|1.0|f139L.79|001|7|face
Harpreet Brar|BRAR||A|ux|L|.42|.85|s88L.75|210|8|
Xavier Bartlett|BARTLETT||P|ox|R|.35|.75|f137R.73|001|9|
Arshdeep Singh|ARSHDEEP||P|x|L|.15|.5|f135L.86|210|10|toe
Yuzvendra Chahal|CHAHAL||S|x|R|.1|.4|l84R.83|200|11|
Azmatullah Omarzai|OMARZAI||A|o|R|.67|.97|f136R.69|110|6|
Cooper Connolly|CONNOLLY||A|o|L|.71|.95|s86L.55|001|3|
Mitch Owen|OWEN||A|o|R|.7|1.1|f126R.45|011|5|
Vyshak Vijaykumar|VYSHAK||P|u|R|.25|.65|f136R.71|310|10|
Lockie Ferguson|FERGUSON||P|o|R|.15|.5|f147R.76|011|11|
Musheer Khan|MUSHEER||A|u|R|.62|.82|s84L.6|200|5|`,
GT: `Shubman Gill|GILL||B|xc|R|.88|.95||200|1|
Sai Sudharsan|SUDHARSAN||B|x|L|.87|.91||300|1|s360
Jos Buttler|BUTTLER||W|ox|R|.88|1.08||011|3|
Glenn Phillips|PHILLIPS||A|ox|R|.78|1.05|o84R.5|001|4|
Washington Sundar|WASHI||A|x|L|.67|.88|o90R.75|310|5|
Shahrukh Khan|SHAHRUKH||B|ux|R|.71|1.1||310|6|stand
Rahul Tewatia|TEWATIA||A|x|L|.69|1.02|l82R.42|210|7|
Rashid Khan|RASHID||S|ox|R|.52|1.02|l96R.91|110|8|ghost
Sai Kishore|SAI KISHORE||S|ux|L|.3|.65|s88L.8|310|9|
Kagiso Rabada|RABADA||P|ox|R|.25|.65|f142R.83|510|10|leg
Mohammed Siraj|SIRAJ||P|x|R|.12|.5|f139R.8|210|11|
Prasidh Krishna|PRASIDH||P||R|.1|.45|f140R.78|210|11|face
Jason Holder|HOLDER||A|o|R|.58|1.0|f132R.73|510|7|
Kumar Kushagra|KUSHAGRA||K|u|R|.69|.94||200|5|
Nishant Sindhu|SINDHU||A|u|L|.6|.86|s86L.64|200|5|
Arshad Khan|ARSHAD||P|u|L|.4|.85|f134L.65|210|9|
Ashok Sharma|ASHOK||P|u|R|.1|.45|f145R.63|210|11|`,
LSG: `Mitchell Marsh|MARSH||A|ox|R|.85|1.09|f130R.5|001|1|stand
Aiden Markram|MARKRAM||B|ox|R|.81|.96|o84R.46|001|1|
Rishabh Pant|PANT|17|W|xc|L|.84|1.06||210|3|s360
Nicholas Pooran|POORAN||K|ox|L|.87|1.14||410|4|moon
Ayush Badoni|BADONI||B|ux|R|.75|.98|o80R.35|200|5|
Abdul Samad|SAMAD||B|ux|R|.73|1.09||110|6|
Shahbaz Ahmed|SHAHBAZ||A|x|L|.59|.86|s86L.67|310|7|
Wanindu Hasaranga|HASARANGA||A|ox|R|.5|.95|l88R.83|300|8|ghost
Mohammed Shami|SHAMI||P|x|R|.25|.7|f138R.81|210|10|
Avesh Khan|AVESH||P|x|R|.18|.6|f140R.73|210|10|
Mayank Yadav|MAYANK||P|x|R|.12|.5|f152R.71|210|11|face
Josh Inglis|INGLIS||K|o|R|.81|1.03||011|2|
Mohsin Khan|MOHSIN||P||L|.2|.6|f138L.73|210|11|
Digvesh Rathi|DIGVESH||S|u|R|.12|.5|l90R.76|210|11|
Anrich Nortje|NORTJE||P|o|R|.15|.5|f146R.74|011|11|
Arjun Tendulkar|ARJUN||A|u|L|.45|.82|f130L.58|210|8|
Himmat Singh|HIMMAT||B|u|R|.66|.9||210|5|`
};
// kit colours and patterns are my own designs
const KITS = {
CSK: { name: 'Chennai Super Kings', short: 'Chennai', main: '#ffe234', dark: '#b98a00', ink: '#1a1500', accent: '#1f4f3a', trim: '#e2483a', pants: '#ffd92b', style: 'side', fan: '#ffdc1a' },
MI: { name: 'Mumbai Indians', short: 'Mumbai', main: '#0f5fc4', dark: '#073a80', ink: '#ffffff', accent: '#f2f5fb', trim: '#ff7a4d', pants: '#0d55b0', style: 'hoop', fan: '#1c6be0' },
RCB: { name: 'Royal Challengers Bengaluru', short: 'Bengaluru', main: '#c81e33', dark: '#1b2030', ink: '#ffffff', accent: '#222a40', trim: '#f0c65a', pants: '#222a40', style: 'sash', fan: '#e0283c' },
KKR: { name: 'Kolkata Knight Riders', short: 'Kolkata', main: '#52308f', dark: '#2a164f', ink: '#ffe08a', accent: '#e2b23a', trim: '#e2b23a', pants: '#45287c', style: 'stripe', fan: '#6a3fb5' },
SRH: { name: 'Sunrisers Hyderabad', short: 'Hyderabad', main: '#ff7a22', dark: '#26262c', ink: '#1a1a1a', accent: '#2a2a31', trim: '#2a2a31', pants: '#2a2a31', style: 'half', fan: '#ff8126' },
RR: { name: 'Rajasthan Royals', short: 'Rajasthan', main: '#ef6aab', dark: '#8f2560', ink: '#1b2a6b', accent: '#2a3f9e', trim: '#2a3f9e', pants: '#2a3f9e', style: 'side', fan: '#f27ab6' },
DC: { name: 'Delhi Capitals', short: 'Delhi', main: '#2250a8', dark: '#12306b', ink: '#ffffff', accent: '#e8423f', trim: '#e8423f', pants: '#1a3f88', style: 'half', fan: '#3a62c4' },
PBKS: { name: 'Punjab Kings', short: 'Punjab', main: '#e63b35', dark: '#8c1616', ink: '#ffffff', accent: '#eef0f5', trim: '#eef0f5', pants: '#d02f2a', style: 'stripe', fan: '#ee4a44' },
GT: { name: 'Gujarat Titans', short: 'Gujarat', main: '#23304f', dark: '#121a2e', ink: '#f0d9a4', accent: '#d8b26a', trim: '#d8b26a', pants: '#1d2942', style: 'sash', fan: '#3b4d78' },
LSG: { name: 'Lucknow Super Giants', short: 'Lucknow', main: '#27b0d8', dark: '#0d4c73', ink: '#08263d', accent: '#ff9148', trim: '#ff9148', pants: '#0f5a86', style: 'hoop', fan: '#2fbbe2' }
};
const IDS = Object.keys(KITS), PL = {}, TEAMDATA = {};
for (const t of IDS) {
  const T = TEAMDATA[t] = { id: t, ...KITS[t], squad: [], players: [], wk: 0, cap: 0 };
  RAW[t].split('\n').forEach(l => {
    const [n, s, num, role, fl, hand, bat, pow, bw, look, pos, pw] = l.trim().split('|'), m = /^([folsw])(\d+)([RL])([\d.]+)$/.exec(bw), pid = n.toLowerCase().replace(/[^a-z]/g, '');
    const b = m ? { k: { f: 'fast', o: 'off', l: 'leg', s: 'sla', w: 'lws' }[m[1]], kmh: +m[2], hand: m[3], acc: +m[4] } : null;
    const P = PL[pid] = { pid, n, s, num, role, team: t, os: fl.includes('o'), un: fl.includes('u'), hand, bat: +bat, pow: +pow, pos: +pos, pw: pw || null, soft: fl.includes('y'), look: { skin: +look[0], beard: +look[1], hair: look[2] === '1' ? 1 : 0, grey: look[2] === '2' ? 1 : 0 } };
    if (b) P.bowl = b;
    const bo = 45 + P.bat * 45 + (P.pow - .8) * 20, wo = b ? 42 + b.acc * 50 + (b.k === 'fast' ? (b.kmh - 135) * .4 : 1) : 0, hi = Math.max(bo, wo), lo = Math.min(bo, wo);
    P.ovr = Math.round(Math.min(97, hi + Math.max(0, lo - 58) * .16)); P.ro = { W: 'Keeper', K: 'Keeper', B: 'Batter', A: 'All-rounder', P: 'Pace', S: 'Spin' }[role];
    T.squad.push(pid); if (fl.includes('x')) (T.first = T.first || []).push(pid); if (fl.includes('c')) T.capP = pid;
  });
  if (T.first.length > 11) T.first = T.first.filter(p => p !== 'jaydevunadkat').slice(0, 11);
}

// National sides: the squads each country named for the 2026 T20 World Cup. A line "Name|=|flags|bats at|role" reuses that
// player's IPL ratings and look; every rating is made up for the game.
const NRAW = {
IND: `Abhishek Sharma|=|x|1
Sanju Samson|=|x|1|W
Ishan Kishan|=|x|3|K
Suryakumar Yadav|=|xc|4
Tilak Varma|=|x|5
Hardik Pandya|=|x|6
Shivam Dube|=|x|7
Axar Patel|=|x|8
Arshdeep Singh|=|x|10
Jasprit Bumrah|=|x|11
Varun Chakravarthy|=|x|11
Rinku Singh|=||6
Harshit Rana|=||9
Kuldeep Yadav|=||10
Washington Sundar|=||8`,
AUS: `Travis Head|=|x|1
Mitchell Marsh|=|xc|1
Josh Inglis|=|x|3|W
Cameron Green|=|x|4
Glenn Maxwell|MAXWELL|32|A|x|R|.74|1.08|o86R.66|010|5|
Marcus Stoinis|=|x|6
Tim David|=|x|7
Xavier Bartlett|=|x|9
Nathan Ellis|ELLIS||P|x|R|.25|.7|f137R.8|010|9|
Adam Zampa|ZAMPA|88|S|x|R|.2|.6|l90R.84|010|10|
Matthew Kuhnemann|KUHNEMANN||S|x|L|.2|.6|s88L.78|010|11|
Cooper Connolly|=||6
Ben Dwarshuis|DWARSHUIS||P||L|.4|.85|f136L.72|010|9|
Matthew Renshaw|RENSHAW||B||L|.7|.85||000|4|
Steve Smith|SMITH|49|B||R|.78|.84|l80R.4|000|3|`,
ENG: `Phil Salt|=|x|1
Jos Buttler|=|x|1|W
Jacob Bethell|=|x|3
Harry Brook|BROOK|88|B|xc|R|.85|1.05||000|4|
Tom Banton|BANTON||B|x|R|.74|1.0||000|5|
Will Jacks|=|x|6
Sam Curran|=|x|7
Jamie Overton|=|x|8
Liam Dawson|DAWSON||A|x|L|.5|.8|s88L.8|010|9|
Adil Rashid|RASHID|95|S|x|R|.32|.7|l86R.84|110|10|
Jofra Archer|=|x|11
Ben Duckett|DUCKETT||B||L|.76|.95||000|3|
Rehan Ahmed|REHAN||S||R|.42|.78|l84R.68|200|9|
Josh Tongue|TONGUE||P||R|.15|.6|f140R.72|000|11|
Luke Wood|WOOD||P||L|.25|.75|f141L.7|010|11|`,
SA: `Quinton de Kock|=|x|1|W
Aiden Markram|=|xc|1
Ryan Rickelton|=|x|3|K
Dewald Brevis|=|x|4
Tristan Stubbs|=|x|5
David Miller|=|x|6
Marco Jansen|=|x|7
Corbin Bosch|=|x|8
Kagiso Rabada|=|x|9
Keshav Maharaj|MAHARAJ||S|x|R|.3|.65|s86L.84|210|10|
Anrich Nortje|=|x|11
George Linde|LINDE||A||L|.55|.88|s89L.76|010|8|
Kwena Maphaka|=||11
Lungi Ngidi|=||11
Jason Smith|J SMITH||B||R|.66|1.0||000|6|`,
NZ: `Finn Allen|=|x|1
Tim Seifert|=|x|1|W
Rachin Ravindra|=|x|3
Mark Chapman|CHAPMAN||B|x|L|.74|.98|s80L.45|100|4|
Glenn Phillips|=|x|5
Daryl Mitchell|D MITCHELL||B|x|R|.78|1.0|f122R.5|010|6|
Mitchell Santner|=|xc|7
Matt Henry|=|x|9
Ish Sodhi|SODHI||S|x|R|.25|.65|l86R.78|310|10|
Lockie Ferguson|=|x|11
Jacob Duffy|=|x|11
Devon Conway|CONWAY||K||L|.8|.88||000|3|
Kyle Jamieson|JAMIESON||P||R|.42|.9|f142R.74|010|9|
James Neesham|NEESHAM||A||L|.6|1.02|f132R.6|010|7|
Cole McConchie|McCONCHIE||A||R|.55|.85|o84R.68|000|8|`,
PAK: `Sahibzada Farhan|FARHAN||B|x|R|.78|1.0||210|1|
Saim Ayub|SAIM||A|x|L|.72|.98|o84R.6|200|1|
Babar Azam|BABAR|56|B|x|R|.84|.84||210|3|
Fakhar Zaman|FAKHAR|39|B|x|L|.74|1.04||210|4|
Salman Agha|AGHA||A|xc|R|.68|.86|o84R.66|210|5|
Usman Khan|USMAN KHAN||W|x|R|.68|.98||210|6|
Shadab Khan|SHADAB|7|A|x|R|.6|.95|l88R.76|210|7|
Mohammad Nawaz|NAWAZ||A|x|L|.55|.9|s86L.78|210|8|
Shaheen Afridi|SHAHEEN|10|P|x|L|.3|.85|f143L.84|210|9|
Abrar Ahmed|ABRAR||S|x|R|.12|.55|l86R.8|210|10|
Naseem Shah|NASEEM||P|x|R|.3|.85|f145R.78|200|11|
Faheem Ashraf|FAHEEM||A||L|.5|.95|f132R.66|210|8|
Khawaja Nafay|NAFAY||B||R|.66|.98||210|5|
Salman Mirza|MIRZA||P||L|.18|.6|f138L.72|210|11|
Usman Tariq|TARIQ||S||R|.1|.5|o88R.78|210|11|`,
SL: `Pathum Nissanka|=|x|1
Kusal Mendis|K MENDIS||W|x|R|.8|.98||200|1|
Kusal Perera|K PERERA||K|x|L|.72|1.02||300|3|
Kamindu Mendis|KAMINDU||A|x|L|.72|.9|o82R.6|200|4|
Charith Asalanka|ASALANKA||B|x|L|.74|.98|o82R.55|210|5|
Dasun Shanaka|SHANAKA|7|A|xc|R|.62|1.08|f128R.6|210|6|
Dunith Wellalage|WELLALAGE||A|x|L|.5|.82|s86L.78|200|7|
Dushan Hemantha|HEMANTHA||S|x|R|.4|.8|l84R.7|200|8|
Maheesh Theekshana|THEEKSHANA||S|x|R|.25|.65|o88R.84|200|9|
Dushmantha Chameera|CHAMEERA||P|x|R|.25|.75|f144R.74|310|10|
Matheesha Pathirana|=|x|11
Eshan Malinga|=||11
Kamil Mishara|MISHARA||B||L|.66|.94||200|2|
Janith Liyanage|LIYANAGE||A||R|.6|.92|f124R.55|210|6|
Pavan Rathnayake|RATHNAYAKE||B||R|.62|.9||200|5|`,
WI: `Brandon King|KING||B|x|R|.76|1.0||510|1|
Shai Hope|HOPE|4|W|xc|R|.8|.92||510|2|
Shimron Hetmyer|=|x|3
Rovman Powell|=|x|4
Sherfane Rutherford|=|x|5
Roston Chase|CHASE||A|x|R|.58|.88|o84R.72|510|6|
Jason Holder|=|x|7
Romario Shepherd|=|x|8
Akeal Hosein|=|x|9
Gudakesh Motie|MOTIE||S|x|L|.3|.8|s86L.78|510|10|
Shamar Joseph|S JOSEPH||P|x|R|.18|.75|f148R.72|510|11|
Johnson Charles|CHARLES||K||R|.7|1.02||510|1|
Matthew Forde|FORDE||P||R|.38|.9|f138R.7|510|9|
Quentin Sampson|SAMPSON||B||R|.6|1.0||510|5|
Jayden Seales|SEALES||P||R|.15|.6|f140R.74|510|11|`,
AFG: `Rahmanullah Gurbaz|GURBAZ||W|x|R|.8|1.04||210|1|
Ibrahim Zadran|ZADRAN||B|x|R|.76|.88||210|1|
Sediqullah Atal|ATAL||B|x|L|.72|.96||210|3|
Darwish Rasooli|RASOOLI||B|x|R|.64|.94||210|4|
Azmatullah Omarzai|=|x|5
Mohammad Nabi|NABI|7|A|x|R|.62|1.02|o84R.78|212|6|
Gulbadin Naib|NAIB||A|x|R|.55|1.0|f130R.6|210|7|
Rashid Khan|=|xc|8
Mujeeb Ur Rahman|MUJEEB||S|x|R|.15|.6|o86R.82|200|9|
Noor Ahmad|=|x|10
Fazalhaq Farooqi|FAROOQI||P|x|L|.12|.55|f138L.78|210|11|
Abdullah Ahmadzai|AHMADZAI||P||R|.12|.55|f136R.68|210|11|
Mohammad Ishaq|ISHAQ||K||R|.6|.92||210|5|
Shahidullah Kamal|SHAHIDULLAH||A||L|.58|.95|s84L.6|210|6|
Zia Ur Rahman Sharifi|SHARIFI||P||R|.2|.65|f136R.68|210|10|`,
BAN: `Tanzid Hasan|TANZID||B|x|L|.7|.98||310|1|
Parvez Hossain Emon|EMON||B|x|L|.66|1.0||310|1|
Litton Das|LITTON||W|xc|R|.76|.94||310|3|
Towhid Hridoy|HRIDOY||B|x|R|.7|.92||310|4|
Saif Hassan|SAIF||B|x|R|.64|.88|o80R.5|310|5|
Shamim Hossain|SHAMIM||A|x|L|.6|1.0|o80R.5|310|6|
Mahedi Hasan|MAHEDI||A|x|R|.5|.85|o86R.78|310|7|
Rishad Hossain|RISHAD||S|x|R|.35|.95|l86R.74|310|8|
Taskin Ahmed|TASKIN||P|x|R|.2|.7|f142R.76|310|9|
Mustafizur Rahman|MUSTAFIZUR|90|P|x|L|.12|.55|f134L.84|310|10|
Tanzim Hasan Sakib|TANZIM||P|x|R|.25|.75|f138R.7|310|11|
Nurul Hasan|NURUL||K||R|.6|.98||310|6|
Nasum Ahmed|NASUM||S||L|.25|.7|s86L.78|310|10|
Mohammad Saifuddin|SAIFUDDIN||A||L|.45|.88|f132R.66|310|8|
Shoriful Islam|SHORIFUL||P||L|.15|.6|f138L.72|310|11|`
};
// national kits: colours from each country's flag or cricket tradition, designs my own
const NKITS = {
IND: { name: 'India', short: 'India', main: '#1f5bd6', dark: '#0c2f7a', ink: '#ffffff', accent: '#ff8a1f', trim: '#ff8a1f', pants: '#1a4fc0', style: 'side', fan: '#2a66e0' },
AUS: { name: 'Australia', short: 'Australia', main: '#f4c21a', dark: '#0d5c3a', ink: '#0b3a22', accent: '#0d5c3a', trim: '#0d5c3a', pants: '#0d5c3a', style: 'sash', fan: '#ffd02a' },
ENG: { name: 'England', short: 'England', main: '#d8262e', dark: '#7d1016', ink: '#ffffff', accent: '#1b2a5e', trim: '#1b2a5e', pants: '#1b2a5e', style: 'stripe', fan: '#e2353c' },
SA: { name: 'South Africa', short: 'South Africa', main: '#0f7a4a', dark: '#064a2c', ink: '#ffd23a', accent: '#ffd23a', trim: '#ffd23a', pants: '#0d6a40', style: 'half', fan: '#14955a' },
NZ: { name: 'New Zealand', short: 'New Zealand', main: '#1c1c22', dark: '#050507', ink: '#ffffff', accent: '#8fd3c8', trim: '#8fd3c8', pants: '#1c1c22', style: 'hoop', fan: '#2a2a30' },
PAK: { name: 'Pakistan', short: 'Pakistan', main: '#0a6a34', dark: '#043d1d', ink: '#ffffff', accent: '#c6f59a', trim: '#c6f59a', pants: '#085c2c', style: 'side', fan: '#11914a' },
SL: { name: 'Sri Lanka', short: 'Sri Lanka', main: '#1d3f9a', dark: '#0f2560', ink: '#ffd23a', accent: '#ffd23a', trim: '#ffd23a', pants: '#1d3f9a', style: 'stripe', fan: '#2a4fb5' },
WI: { name: 'West Indies', short: 'West Indies', main: '#7a1428', dark: '#4a0b18', ink: '#ffd23a', accent: '#ffd23a', trim: '#ffd23a', pants: '#6a1022', style: 'sash', fan: '#8f1a30' },
AFG: { name: 'Afghanistan', short: 'Afghanistan', main: '#1a52b8', dark: '#0c2c6e', ink: '#ffffff', accent: '#e23a3a', trim: '#3fb950', pants: '#1a52b8', style: 'half', fan: '#2160cc' },
BAN: { name: 'Bangladesh', short: 'Bangladesh', main: '#0d6a4a', dark: '#063f2b', ink: '#ffffff', accent: '#e2332f', trim: '#e2332f', pants: '#0d6a4a', style: 'hoop', fan: '#11805a' }
};
const NIDS = Object.keys(NKITS), byName = {};
for (const pid in PL) byName[PL[pid].n] = PL[pid];
function addSet(ids, RAWS, KITZ, tag) { for (const t of ids) {
  const T = TEAMDATA[t] = { id: t, [tag]: 1, ...KITZ[t], squad: [], players: [], wk: 0, cap: 0, first: [] };
  RAWS[t].split('\n').forEach(l => {
    const f = l.trim().split('|'), n = f[0], pid = t.toLowerCase() + '_' + n.toLowerCase().replace(/[^a-z]/g, '');
    let P;
    if (f[1] === '=') { const src = byName[n]; if (!src) throw new Error('No IPL player ' + n); P = { ...src, look: { ...src.look }, pid, team: t, os: false, un: false, pos: +f[3] || src.pos, role: f[4] || src.role }; if (src.bowl) P.bowl = { ...src.bowl }; P.ro = { W: 'Keeper', K: 'Keeper', B: 'Batter', A: 'All-rounder', P: 'Pace', S: 'Spin' }[P.role]; if (f[2].includes('c')) T.capP = pid; if (f[2].includes('x')) T.first.push(pid); }
    else {
      const [, sh, num, role, fl, hand, bat, pow, bw, look, pos, pw] = f, m = /^([folsw])(\d+)([RL])([\d.]+)$/.exec(bw);
      P = { pid, n, s: sh, num, role, team: t, os: false, un: false, hand, bat: +bat, pow: +pow, pos: +pos, pw: pw || null, soft: false, look: { skin: +look[0], beard: +look[1], hair: look[2] === '1' ? 1 : 0, grey: look[2] === '2' ? 1 : 0 }, ro: { W: 'Keeper', K: 'Keeper', B: 'Batter', A: 'All-rounder', P: 'Pace', S: 'Spin' }[role] };
      if (m) P.bowl = { k: { f: 'fast', o: 'off', l: 'leg', s: 'sla', w: 'lws' }[m[1]], kmh: +m[2], hand: m[3], acc: +m[4] };
      if (fl.includes('c')) T.capP = pid; if (fl.includes('x')) T.first.push(pid);
    }
    PL[pid] = P; T.squad.push(pid);
  });
} }
addSet(NIDS, NRAW, NKITS, 'nat');

// Legends: all-time sides by era. Ratings are my own judgement of each player at his peak; kits and crests are my own designs.
// Same line format as the national sides: Name|BACK NAME|shirt|role|flags|hand|bat|power|bowling|look|bats at|power play
const LRAW = {
PPK07: `Adam Gilchrist|GILCHRIST|18|W|x|L|.87|1.12||001|1|moon
Virender Sehwag|SEHWAG|44|B|x|R|.85|1.14|o80R.48|210|1|
Matthew Hayden|HAYDEN||B||L|.86|1.08||001|1|
Ricky Ponting|PONTING|14|B|xc|R|.91|1.04||001|3|
Rahul Dravid|DRAVID|19|B||R|.93|.84||200|3|
Kumar Sangakkara|SANGAKKARA|11|K|x|L|.91|.98||300|4|
Jacques Kallis|KALLIS|3|A|x|R|.93|.94|f138R.78|001|4|
AB de Villiers|DE VILLIERS|17|B|x|R|.9|1.16||001|5|s360
Yuvraj Singh|YUVRAJ|12|A|x|L|.82|1.14|s82L.7|210|6|stand
Andrew Flintoff|FLINTOFF||A||R|.72|1.08|f144R.82|001|7|
Dale Steyn|STEYN||P|x|R|.15|.55|f148R.9|010|9|
Lasith Malinga|MALINGA|99|P|x|R|.15|.7|f145R.87|411|10|toe
Shoaib Akhtar|SHOAIB||P||R|.15|.75|f158R.76|210|10|face
Glenn McGrath|MCGRATH||P|x|R|.1|.45|f136R.95|000|11|
Muttiah Muralitharan|MURALI||S|x|R|.12|.5|o85R.95|300|11|ghost`,
PAS92: `Saeed Anwar|ANWAR||B|x|L|.87|1.02||210|1|
Sanath Jayasuriya|JAYASURIYA||A|x|L|.8|1.16|s85L.76|300|1|moon
Sachin Tendulkar|TENDULKAR|10|B|x|R|.96|1.04|l85R.55|200|2|
Brian Lara|LARA||B|x|L|.95|1.06||400|3|
Mark Waugh|M WAUGH||B||R|.88|.98|o80R.58|001|4|
Aravinda de Silva|DE SILVA||B|x|R|.88|1.0|o82R.6|300|4|
Steve Waugh|S WAUGH||A|xc|R|.88|.92|f125R.7|001|5|
Ian Healy|HEALY||W|x|R|.7|.84||000|7|
Wasim Akram|WASIM||P|x|L|.55|1.04|f146L.91|210|8|toe
Shane Warne|WARNE|23|S|x|R|.35|.85|l84R.96|001|9|ghost
Waqar Younis|WAQAR||P||R|.2|.75|f152R.86|210|9|toe
Curtly Ambrose|AMBROSE||P|x|R|.15|.6|f142R.94|500|10|face
Allan Donald|DONALD||P||R|.12|.5|f150R.87|000|10|
Anil Kumble|KUMBLE||S||R|.25|.6|l95R.9|200|10|
Courtney Walsh|WALSH||P|x|R|.08|.45|f142R.89|500|11|`,
FAB83: `Gordon Greenidge|GREENIDGE||B|x|R|.88|1.06||500|1|
Desmond Haynes|HAYNES||B|x|R|.87|.96||500|1|
Martin Crowe|CROWE||B|x|R|.91|.96||001|3|
David Gower|GOWER||B||L|.88|.92||001|3|
Javed Miandad|MIANDAD||B|x|R|.9|.98|l78R.4|200|4|
Dilip Vengsarkar|VENGSARKAR||B||R|.86|.9||200|4|
Allan Border|BORDER||B|x|L|.88|.94|s80L.6|001|5|
Ian Botham|BOTHAM||A|x|R|.8|1.12|f134R.8|001|6|stand
Imran Khan|IMRAN||A|xc|R|.78|1.0|f145R.88|200|7|
Kapil Dev|KAPIL||A|x|R|.76|1.12|f134R.86|210|7|moon
Jeff Dujon|DUJON||W|x|R|.76|.94||500|8|
Richard Hadlee|HADLEE||A|x|L|.66|.96|f138R.93|011|8|
Malcolm Marshall|MARSHALL||P|x|R|.4|.8|f148R.94|500|9|face
Abdul Qadir|QADIR||S||R|.25|.6|l82R.88|210|10|ghost
Patrick Patterson|PATTERSON||P||R|.1|.5|f154R.76|500|11|`,
GLD75: `Sunil Gavaskar|GAVASKAR||B|x|R|.93|.88||200|1|
Geoffrey Boycott|BOYCOTT||B||R|.9|.76|f115R.45|001|1|
Zaheer Abbas|ZAHEER||B|x|R|.88|1.0||200|2|
Viv Richards|RICHARDS||B|x|R|.95|1.16|o80R.56|510|3|moon
Greg Chappell|CHAPPELL||B|x|R|.93|.96|f122R.6|001|4|
Clive Lloyd|LLOYD||B|xc|L|.86|1.1|f115R.45|500|5|stand
Alan Knott|KNOTT||W|x|R|.74|.88||001|7|
Andy Roberts|ROBERTS||P|x|R|.2|.6|f147R.88|500|8|
Michael Holding|HOLDING||P|x|R|.25|.7|f150R.9|500|9|leg
Joel Garner|GARNER||P|x|R|.15|.65|f142R.93|500|10|toe
Dennis Lillee|LILLEE||P|x|R|.18|.6|f147R.92|011|10|
Bishan Bedi|BEDI||S||L|.15|.5|s80L.92|210|10|
Colin Croft|CROFT||P|x|R|.1|.5|f145R.84|500|11|face
Jeff Thomson|THOMSON||P||R|.12|.6|f160R.76|001|11|face
Bhagwat Chandrasekhar|CHANDRA||S||R|.05|.4|l95R.84|200|11|`,
INV48: `Jack Hobbs|HOBBS||B|x|R|.93|.88||001|1|
Len Hutton|HUTTON||B|x|R|.92|.84||001|1|
Don Bradman|BRADMAN||B|xc|R|1|1.12||001|3|
George Headley|HEADLEY||B|x|R|.93|.95||500|4|
Wally Hammond|HAMMOND||B||R|.92|.98|f125R.62|001|4|
Everton Weekes|WEEKES||B|x|R|.91|1.02||500|5|
Garfield Sobers|SOBERS||A|x|L|.94|1.06|f132L.84|500|5|stand
Keith Miller|MILLER||A|x|R|.78|1.06|f142R.86|001|6|
Vinoo Mankad|MANKAD||A||R|.76|.9|s82L.86|200|6|
Godfrey Evans|EVANS||W|x|R|.66|.92||001|7|
Ray Lindwall|LINDWALL||P|x|R|.5|.85|f145R.9|001|8|
Fred Trueman|TRUEMAN||P|x|R|.25|.8|f145R.88|000|9|face
Jim Laker|LAKER||S|x|R|.2|.6|o80R.92|001|10|
Bill O'Reilly|O'REILLY||S||R|.15|.5|l90R.92|001|11|
Wes Hall|HALL||P||R|.15|.6|f150R.8|500|11|`
};
const LKITS = {
PPK07: { name: 'Powerplay Kings 2007', short: 'Powerplay Kings', main: '#0d2a4d', dark: '#061629', ink: '#c8ff3d', accent: '#c8ff3d', trim: '#36e0ff', pants: '#0d2a4d', style: 'sash', fan: '#1d4a80', era: '2000 to 2015' },
PAS92: { name: 'Pastel Warriors 1992', short: 'Pastel Warriors', main: '#86d9cb', dark: '#3c8f88', ink: '#3b2a6e', accent: '#f59ac4', trim: '#9f86ec', pants: '#5cc2b4', style: 'splash', fan: '#8fe0d2', era: 'The 1990s' },
FAB83: { name: 'Fab Four 1983', short: 'Fab Four', main: '#62b2ec', dark: '#22629c', ink: '#0d2a4d', accent: '#ffd23a', trim: '#e2332f', pants: '#62b2ec', style: 'pyjama', fan: '#6ab8ef', era: 'The 1980s' },
GLD75: { name: 'Golden Team 1975', short: 'Golden Team', main: '#e9b524', dark: '#7a5310', ink: '#3a2408', accent: '#5a3810', trim: '#fff3cf', pants: '#5a3810', style: 'hoop', fan: '#f0c43a', era: 'The 1970s' },
INV48: { name: 'Invincibles 1948', short: 'Invincibles', main: '#efe6cc', dark: '#b9a77a', ink: '#5a1020', accent: '#5a1020', trim: '#1d3a6b', pants: '#ebe1c4', style: 'flannel', fan: '#e6dcbf', era: '1969 and before' }
};
const LIDS = Object.keys(LKITS);
addSet(LIDS, LRAW, LKITS, 'leg');

// ratings out of 100: batting from technique and power, bowling from control and (for quicks) pace, overall weighted by role
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
for (const pid in PL) { const P = PL[pid], b = P.bowl;
  P.batR = Math.round(cl(30 + P.bat * 62 + (P.pow - .85) * 25, 5, 99));
  P.bowlR = b ? Math.round(cl(28 + b.acc * 68 + (b.k === 'fast' ? (b.kmh - 136) * .5 : 2), 5, 99)) : 0;
  const main = { B: P.batR, W: P.batR, K: P.batR, P: P.bowlR, S: P.bowlR, A: Math.max(P.batR, P.bowlR) }[P.role], other = { B: P.bowlR, W: P.bowlR, K: P.bowlR, P: P.batR, S: P.batR, A: Math.min(P.batR, P.bowlR) }[P.role];
  P.ovr = Math.round(cl(main + Math.max(0, other - 50) * (P.role === 'A' ? .15 : .08) + (P.role === 'W' ? 2 : 0), 20, 99)); }
if (typeof module !== 'undefined') module.exports = { PL, TEAMDATA, IDS, NIDS, LIDS };
