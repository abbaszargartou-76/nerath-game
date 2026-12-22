// Node-only simulation regression: no WebGL, browser rendering or network.
// NERATH_BASELINE=/path/to/original/index.html node tests/phase2-regression.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs');const vm=require('node:vm');const path=require('node:path');
const current=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const baseline=process.env.NERATH_BASELINE?fs.readFileSync(process.env.NERATH_BASELINE,'utf8'):null;
const FREE='nerath3d',PASS='nerath.passes.v1';
function boot(html,free,storage=new Map(),extra=""){
 const nodes=new Map(),make=()=>({style:{},classList:{toggle(){},remove(){},add(){}},addEventListener(){},querySelectorAll(){return []},focus(){},setAttribute(){},append(){},remove(){}});
 const doc={getElementById(id){if(!nodes.has(id))nodes.set(id,make());return nodes.get(id)},querySelectorAll(){return []},addEventListener(){}};
 const ctx=vm.createContext({URL,location:{href:'https://nerath.test/'+(free?'?spiel=frei'+extra:'')},document:doc,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},matchMedia:()=>({matches:true}),ResizeObserver:class{observe(){}},setTimeout(){},clearTimeout(){},console});
 vm.runInContext('let seed=123456;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)',ctx);
 let src=html.split('<script type="module">')[1].split('</script>')[0];
 // Execute the actual game code, excluding only startup rendering; all saved
 // data, round logic, diplomacy, combat and economy remain unmodified.
 const start=src.indexOf('\nbind();\n'),end=src.indexOf('\nfunction createWorld(THREE)',start);assert(start>0&&end>start);
 src=src.slice(0,start)+src.slice(end);
 src+='\n;hud=()=>{};fly=()=>{};blast=()=>{};endDialog=()=>{};';
 vm.runInContext(src,ctx);
 const run=s=>vm.runInContext(s,ctx);return {run,read:k=>JSON.parse(storage.get(k)),storage,html:id=>doc.getElementById(id).innerHTML};
}
module.exports={boot,current,baseline,FREE,PASS};
if(require.main===module){
let pass=boot(current,false);pass.run('save()');let old=baseline&&boot(baseline,false);if(old)old.run('save()');
for(let i=0;i<8&&!pass.read(PASS).campaign.result;i++){
 pass.run('advance()');if(old){old.run('advance()');assert.deepEqual(pass.read(PASS),old.read(PASS),'exact campaign state after turn '+i)}
}
assert(pass.read(PASS).campaign.result);const passData=pass.read(PASS);console.log('PASS campaign completed'+(old?' with exact baseline comparison':''));
// Also exercise all eight economic rounds independently of early campaign loss.
if(baseline){for(const hard of [false,true]){const a=boot(current,false),b=boot(baseline,false);for(const p of [a,b])p.run(`initBattle(${hard});save()`);for(let i=0;i<7;i++){a.run('advanceEconomy();save()');b.run('advanceEconomy();save()');assert.deepEqual(a.read(PASS),b.read(PASS))}}console.log('PASS campaign economy normal and hard (7 transitions each) exactly equal')}
const legacy=boot(baseline||current,true,pass.storage);legacy.run('advance();save()');const prior=legacy.read(FREE);assert.equal(prior.turn,2);
prior.foreignState.countries.Solkar.reserve=12;prior.foreignState.countries.Solkar.stability=80;prior.foreignState.countries.Solkar.security=75;
prior.foreignState.agreements.Solkar.embargo=true;prior.pacts.Terenza=true;prior.foreignState.agreements.Terenza.peace=true;prior.relations.Terenza=85;
prior.foreignState.countries.Kaldor.security=15;prior.commandState.conflicts.Kaldor={active:true,since:prior.turn,score:0,ceasefire:null};prior.relations.Kaldor=10;
legacy.storage.set(FREE,JSON.stringify(prior));let game=boot(current,true,legacy.storage);assert.deepEqual(game.read(FREE),prior,'Loading must not overwrite old saves');
assert.equal(game.run('countries.length'),12);game.run('dipCountry="Solkar";diplomacy()');assert.match(game.html('modalBody'),/Regierungsstrategie/);
game.run('advance()');let next=game.read(FREE);assert.equal(next.turn,3);assert.equal(next.foreignState.countries.Solkar.strategy.action,'reserve');assert.equal(next.foreignState.countries.Kaldor.strategy.action,'defence');assert.equal(next.pacts.Terenza,true);assert.equal(next.foreignState.agreements.Terenza.peace,true);assert.equal(next.foreignState.agreements.Terenza.alliance,false);assert.equal(next.commandState.conflicts.Kaldor.active,true);assert.equal(next.relations.Solkar,prior.relations.Solkar);
assert.equal(Object.keys(next.foreignState.countries).length,11);assert(new Set(Object.values(next.foreignState.countries).map(c=>c.strategy.action)).size>=3);
assert(next.foreignState.proposals.some(p=>p.direction==='incoming'&&p.status==='ready'));
// Decisions must not make duplicated progress in the same turn.
game.run('foreignRound();politicsRound();save()');assert.deepEqual(game.read(FREE),next);
if(baseline){const b=boot(baseline,true,new Map([[FREE,JSON.stringify(prior)]]));b.run('advance()');const before=b.read(FREE);for(const k of ['cash','food','energy','units','stock','pacts','government','tech','extra'])assert.deepEqual(next[k],before[k],k+' unchanged by national decision')}
game.run('dipCountry="Solkar";diplomacy()');assert.match(game.html('modalBody'),/Versorgung sichern · Runde 3/);assert.match(game.html('modalBody'),/Handelsembargo/);
assert.match(game.run('reportEvents()'),/Regierungsentscheidungen · 11 Länder/);
const decisionKinds=new Set();for(let i=0;i<60;i++){
 game.run('advance()');const s=game.read(FREE);for(const c of Object.values(s.foreignState.countries)){assert.equal(c.strategy.turn,s.turn);decisionKinds.add(c.strategy.action);for(const k of ['industry','stability','security'])assert(Number.isFinite(c[k])&&c[k]>=0&&c[k]<=100);assert(c.reserve>=0&&c.reserve<=240);assert(c.treasury>=0&&Number.isFinite(c.treasury))}assert(s.foreignState.news.length<=44);assert.equal(s.pacts.Terenza,true);assert.equal(s.foreignState.agreements.Terenza.alliance,false);assert(s.foreignState.proposals.filter(p=>p.status==='ready').length<=2);
}
const long=game.read(FREE);game=boot(current,true,game.storage);game.run('save()');assert.deepEqual(game.read(FREE),long);assert.deepEqual(game.read(PASS),passData);
console.log('PASS previous save, independent campaign storage, 12 countries, scarcity/conflict responses, unratified offers, one decision per turn, 60 rounds, reload');console.log('Decision types exercised:',[...decisionKinds].join(', '));
}
