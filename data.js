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
if (typeof module !== 'undefined') module.exports = { PL, TEAMDATA, IDS };
