// Run with Node.js. NERATH_BASELINE points to the previous index.html.
const assert=require('node:assert/strict');
const {boot,current,baseline,FREE,PASS}=require('./phase2-regression.cjs');
const game=()=>boot(current,true);
const data=(g,expr)=>JSON.parse(g.run('JSON.stringify('+expr+')'));
const ok=(g,order)=>assert.equal(g.run(order),'',order);
const fail=(g,order)=>assert(g.run(order),order);
const control=(g,name='Solkar')=>data(g,'heldDistricts("'+name+'")');
const active=g=>ok(g,'declareConflict("Solkar")');
const field=g=>data(g,'commandState.regions.Solkar');
const end=g=>g.run('advance()');
const send=(g,district,ids=[1,2,3,4,5])=>ok(g,`authorizeMission("Solkar",${JSON.stringify(ids)},${district})`);

{
 const g=game();
 // Compare both the point test used by Three.js and the exact atlas cells.
 // Each objective must touch home soil or the sea, and protect the capital.
 const checks=data(g,`countries.slice(1).map(n=>{
  const s=islands[n.island],plan=districts[n.name],stats=plan.map(d=>({points:0,entry:0}));
  function inside(p,x,z){
   return p.every(([a,b],i)=>{const [u,v]=p[(i+1)%p.length];return (u-a)*(z-b)-(v-b)*(x-a)>=-1e-6})
  }
  for(let x=s.x-s.w/2;x<s.x+s.w/2;x+=1)for(let z=s.z-s.h/2;z<s.z+s.h/2;z+=1){
   if(nationAt(x,z,n.island)!==n||cityGround[n.island](x,z)<seaLevel)continue;
   const hit=districtAt(n,x,z),a=stats[hit.id];a.points++;
   if(!inside(hit.poly,x-s.x,z-s.z))throw Error('map mismatch '+n.name);
   for(const [i,j] of [[0,1],[0,-1],[1,0],[-1,0]])if(n.island?cityGround[n.island](x+i,z+j)<seaLevel:nationAt(x+i,z+j)===homeland)a.entry++
  }
  relations[n.name]=30;declareConflict(n.name);
  for(const d of plan.slice(0,3)){
   if(nationAt(d.x,d.z,n.island)!==n||cityGround[n.island](d.x,d.z)<=seaLevel)throw Error('site off land '+d.name);
   const lx=s.x+d.labelX,lz=s.z+d.labelZ;
   if(nationAt(lx,lz,n.island)!==n||districtAt(n,lx,lz)!==d||cityGround[n.island](lx,lz)<=seaLevel)throw Error('label outside '+d.name);
   for(let j=0;j<12;j++){
    const x=lx+3.6*Math.cos(j*Math.PI/6),z=lz+3.6*Math.sin(j*Math.PI/6);
    if(nationAt(x,z,n.island)!==n||districtAt(n,x,z)!==d||cityGround[n.island](x,z)<=seaLevel)throw Error('label touches boundary '+d.name)
   }
   territoryResult(n.name,true,d.id);
   if(controllerAt(n,d.x,d.z)!==homeland||controllerAt(n,n.x,n.z)!==n||!frontEdges(n).length)throw Error('control '+d.name)
  }
  territoryRelease(n.name);
  if(frontEdges(n).length||plan.some(d=>controllerAt(n,d.x,d.z)!==n))throw Error('restoration '+n.name);
  return stats
 })`);
 assert.equal(checks.length,11);
 for(const areas of checks)for(const d of areas.slice(0,3))assert(d.points>130&&d.entry>0);
 console.log('PASS all 33 reachable districts, map and terrain agree, 11 protected capitals, release');
}
{
 let g=game();
 fail(g,'declareConflict("Terenza")');fail(g,'authorizeMission("Solkar",[1])');
 g.run('foreignState.agreements.Solkar.peace=true');fail(g,'declareConflict("Solkar")');
 g.run('foreignState.agreements.Solkar.peace=false;defence.jets=1');active(g);
 const before=data(g,'budget()');
 for(const cmd of ['authorizeMission("Solkar",[1],3)','authorizeMission("Solkar",[2,2],0)','authorizeMission("Solkar",[1000001],0)','territoryAdmin("Solkar")'])fail(g,cmd);
 assert.deepEqual(data(g,'budget()'),before);
 send(g,1,[1,2,3,4]);fail(g,'ceasefireRequest("Solkar")');fail(g,'authorizeMission("Solkar",[1],2)');
 ok(g,'cancelMission(1)');end(g);assert.deepEqual(control(g),[]);assert.equal(g.run('commandState.missions.length'),0);
 send(g,1,[1,2,3,4]);g.run('save()');g=boot(current,true,g.storage);end(g);
 assert.deepEqual(control(g),[1]);assert.deepEqual(data(g,'commandState.frontLedger.Solkar'),{'Öl':4});
 assert.match(g.html('modalBody'),/Ölfelder erobert/);fail(g,'authorizeMission("Solkar",[1],1)');
 send(g,2,[1]);end(g);assert.deepEqual(control(g),[]);assert.equal(field(g).influence,10);
 console.log('PASS treaty, relationship, target and troop locks, cancellation, reload with pending mission, loss');
}
{
 let g=game();active(g);
 g.run('recruit("Panzer",340)');
 for(const i of [1,2,0]){send(g,i);end(g)}
 assert.deepEqual(control(g),[1,2,0]);assert.equal(field(g).influence,75);
 const money=g.run('cash');ok(g,'territoryAdmin("Solkar")');assert.equal(g.run('cash'),money-150);
 fail(g,'territoryAdmin("Solkar")');g.run('save()');g=boot(current,true,g.storage);
 assert.deepEqual(control(g),[1,2,0]);assert(field(g).administered);
 end(g);assert.deepEqual(data(g,'commandState.frontLedger.Solkar'),{'Öl':4,Nahrung:6,Geld:27});
 const snapshot=g.read(FREE);g.run('commandRound();territoryRound();save()');assert.deepEqual(g.read(FREE),snapshot);
 end(g);assert.equal(field(g).responseTurn,7);end(g);
 assert.equal(field(g).influence,50);assert.deepEqual(control(g),[1,2]);assert(!field(g).administered);
 assert.match(g.html('modalBody'),/Rotpass zurückerobert/);
 ok(g,'ceasefireRequest("Solkar")');fail(g,'ceasefireAccept("Solkar")');fail(g,'authorizeMission("Solkar",[1],0)');
 end(g);assert.deepEqual(data(g,'commandState.frontLedger.Solkar'),{});
 ok(g,'ceasefireAccept("Solkar")');assert.deepEqual(control(g),[]);assert.equal(field(g).influence,0);
 end(g);assert.deepEqual(data(g,'commandState.frontLedger'),{});
 console.log('PASS three chosen objectives, paid administration, single settlement, timed counterattack, truce and restoration');
}
{
 const g=game();active(g);
 g.run('for(let i=0;i<4;i++)territoryResult("Solkar",true,i)');
 assert.equal(field(g).influence,100);assert.equal(control(g).length,3);
 g.run('cash=149');fail(g,'territoryAdmin("Solkar")');g.run('cash=150');ok(g,'territoryAdmin("Solkar")');
 g.run('const foe=foreignState.countries.Solkar;foe.reserve=3;foe.treasury=10;let oldOil=stock.Öl;territoryRound()');
 assert.deepEqual(data(g,'commandState.frontLedger.Solkar'),{Geld:10,'Öl':3});assert.equal(g.run('stock.Öl-oldOil'),3);
 assert.deepEqual(data(g,'[foe.treasury,foe.reserve,cash]'),[0,0,10]);assert(!field(g).administered);
 g.run('turn=commandState.regions.Solkar.responseTurn;territoryRound()');assert.equal(field(g).influence,100);
 g.run('turn++;foe.reserve=100;foe.treasury=500;territoryRound()');assert.equal(field(g).influence,75);
 g.run('turn=commandState.regions.Solkar.responseTurn;territoryResult("Solkar",true,null);territoryRound()');assert.equal(field(g).influence,100);
 console.log('PASS finite treasury and reserve, insolvency, counterattack gates, 100 influence buffer, timely reinforcement');
}
{
 const g=game();
 g.run('declareConflict("Solkar");declareConflict("Kaldor");declareConflict("Marovia");declareConflict("Edras")');
 for(const [n,id] of [['Solkar',1],['Kaldor',2],['Marovia',3]])ok(g,`authorizeMission("${n}",[${id}],1)`);
 fail(g,'authorizeMission("Edras",[4],0)');end(g);
 assert.equal(g.run('commandState.missions.length'),0);
 g.run('territoryResult("Kaldor",true,1);territoryResult("Marovia",true,1);territoryResult("Solkar",true,1);territoryRelease("Solkar")');end(g);
 assert.deepEqual(data(g,'commandState.frontLedger'),{Kaldor:{Eisen:4},Marovia:{Stahl:4}});
 console.log('PASS independent fronts and missions across islands, voluntary return and different export goods');
}
{
 const old=boot(baseline||current,true);active(old);
 old.run('for(let i=0;i<3;i++)territoryResult("Solkar",true);territoryAdmin("Solkar");save()');
 const prior=old.read(FREE);delete prior.commandState.regions.Solkar.held;delete prior.commandState.regions.Solkar.responseTurn;
 const slots=new Map([[FREE,JSON.stringify(prior)],[PASS,'campaign sentinel']]);
 const unchanged=new Map(slots),g=boot(current,true,slots);
 assert.deepEqual(control(g),[0,1,2]);assert(field(g).administered);assert.deepEqual(slots,unchanged);
 const practice=boot(current,true,slots,'&uebung=grenze');
 assert.deepEqual(control(practice),[]);active(practice);send(practice,1,[1,2,3,4]);end(practice);
 assert.deepEqual(control(practice),[1]);assert.deepEqual(slots,unchanged);
 end(g);assert.equal(slots.get(PASS),'campaign sentinel');
 console.log('PASS Phase 2.2 conversion without writes on load, isolated practice and independent campaign save');
}
