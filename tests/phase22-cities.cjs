// Run with Node. Optionally set NERATH_THREE to the local r169 .mjs module
// to exercise the game scene with actual Three.js geometry and a renderer stub.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const js=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script type="module">')[1].split('</script>')[0];
function boot(){
 const nodes=new Map(),storage=new Map(),warnings=[],context2d={
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(img){this.image=img},
  fillRect(){},strokeRect(){},beginPath(){},moveTo(){},quadraticCurveTo(){},stroke(){},fillText(){}
 };
 const events={},make=(id='')=>({
  dataset:{},clientWidth:220,clientHeight:170,style:{setProperty(){}},classList:{remove(){},toggle(){},add(){}},
  addEventListener(event,fn){events[id+event]=fn},querySelector:()=>make(),querySelectorAll:()=>[],
  getContext:()=>context2d,toDataURL:()=>'data:',append(){},appendChild(){},focus(){},setAttribute(){},
  showModal(){this.open=true},close(){this.open=false}
 });
 const get=id=>{if(!nodes.has(id))nodes.set(id,make(id));return nodes.get(id)};
 const doc={...make('document'),body:make(),getElementById:get,createElement:()=>make()};
 let raf=null;
 const ctx=vm.createContext({URL,location:{href:'https://example.invalid/?spiel=frei#stadt=Marovia',hash:'#stadt=Marovia',protocol:'https:'},
  history:{replaceState(){}},document:doc,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
  console:{...console,warn:(...a)=>warnings.push(a.join(' '))},matchMedia:()=>({matches:true}),ResizeObserver:class{observe(){}},
  addEventListener(){},setTimeout(){},clearTimeout(){},innerWidth:1280,innerHeight:820,devicePixelRatio:1,performance,Math,
  requestAnimationFrame:fn=>{raf=fn;return 1},cancelAnimationFrame(){raf=null},
  ImageData:class{constructor(data,w,h){this.data=data;this.width=w;this.height=h}}
 });
 const run=s=>vm.runInContext(s,ctx);
 const frame=()=>{assert(raf,'a frame was requested');let fn=raf;raf=null;fn(performance.now());assert.deepEqual(warnings,[])};
 run(js);frame();
 return {ctx,frame,run,storage,make,get,context2d,click:dataset=>events.atlasclick({target:{closest:()=>({dataset})}})}
}
async function test(){
 const g=boot(),{get,run,click,frame}=g;
 assert.equal(get('cityName').textContent,'Marovia');
 assert.equal(get('cityStep').textContent,'6 / 12');
 const day=g.context2d.image.data.slice();
 click({cityLight:''});frame();assert.notDeepEqual(g.context2d.image.data,day);
 click({cityLight:''});frame();assert.deepEqual(g.context2d.image.data,day);
 click({orbit:'1'});frame();assert.notDeepEqual(g.context2d.image.data,day);
 click({cityZoom:'1'});frame();assert.equal(run('cityZoomIndex'),2);
 click({cityStep:'1'});frame();assert.equal(get('cityName').textContent,'Edras');
 click({cityBack:''});assert.match(get('chart').innerHTML,/Politische Karte/);
 assert.equal(g.storage.size,0,'inspection cannot write saves');
 const plans=run('countries.map(n=>cityPlan(n))');let plots=0,trees=0;
 assert.equal(plans.length,12);
 assert.equal(new Set(plans.map(a=>a.style[0])).size,12);
 for(let plan of plans){
  const n=plan.n;assert(plan.plots.length>=10,n.name+' district too small');
  plots+=plan.plots.length;trees+=plan.trees.length;
  const mesh=run('districtMesh(cityPlan(countries['+plan.id+']))');
  for(let b of Object.values(mesh)){assert(b.p.every(Number.isFinite));assert.equal(b.p.length,9*b.c.length)}
  for(const p of plan.plots){
   const [x,z]=plan.world(p.u,p.v);
   assert.equal(run('nationAt('+x+','+z+','+n.island+').name'),n.name);
   assert(p.bottom>run('seaLevel'));assert(p.y>=p.bottom);
  }
 }
 console.log('PASS 12 district plans, '+plots+' decorative buildings, '+trees+' trees, valid vertices, national boundaries, atlas controls and read-only access');
 const initial=run('cityPlan(homeland).plots.length');
 run('government.housing=4;government.population=32000');
 assert(run('cityPlan(homeland).plots.length')>=initial);
 run('let lot=cityPlan(homeland).plots[0];buildings.push({type:"Factory",x:lot.u,z:lot.v,name:"Test"})');
 assert.equal(run('cityPlan(homeland).plots.some(p=>p.seed===lot.seed)'),false);
 console.log('PASS housing growth and clearing a future factory site');
 if(!process.env.NERATH_THREE)return;
 const Three=await import(pathToFileURL(path.resolve(process.env.NERATH_THREE)));
 assert.equal(Three.REVISION,'169');
 const world=boot();let scene=null,frames=0;
 class Renderer{
  constructor(){this.domElement=world.make();this.shadowMap={};this.capabilities={getMaxAnisotropy:()=>4}}
  setPixelRatio(){}setSize(){}
  render(s,c){s.updateMatrixWorld(true);c.updateMatrixWorld(true);scene=s;frames++}
 }
 world.ctx.engine={...Three,WebGLRenderer:Renderer};
 world.run("$('atlas').close();view=createWorld(engine);showView(true)");world.frame();
 const groups=()=>scene.children.find(x=>x.isGroup).children.filter(x=>x.isGroup&&x.children.some(c=>c.name==='blocks'));
 assert.equal(groups().length,12);
 const first=groups()[0];
 world.run("dist=48;$('daylight').onclick();$('daylight').onclick();$('territoryTint').onclick()");world.frame();
 assert.equal(groups()[0],first);
 const windows=first.children.find(x=>x.name==='windows');
 assert(windows.visible&&windows.material.emissiveIntensity>0);
 let released=false;windows.geometry.addEventListener('dispose',()=>{released=true});
 world.run('government.housing++;view.refreshCity();transport.rail=true;defence.airbase=true;view.refreshDefence()');world.frame();
 assert(released);assert.equal(groups().length,12);
 world.run("dist=650;$('graphics').onclick()");world.frame();
 assert(!groups()[0].children.find(x=>x.name==='windows').visible);
 assert.equal(frames,4);
 console.log('PASS Three.js r169 scene construction, four render calls, detail switching, lighting, mesh disposal and construction refresh (WebGL renderer stub)');
 const root=scene.children.find(x=>x.isGroup);
 const lines=()=>root.children.filter(o=>o.name==='occupation-front');
 const west=root.children.find(o=>o.geometry?.parameters?.width===138&&o.geometry?.attributes?.color);
 const natural=west.geometry.attributes.color.array.slice();
 world.run("$('territoryTint').onclick()");
 const political=west.geometry.attributes.color.array.slice();
 assert.notDeepEqual(political,natural);
 world.run('declareConflict("Solkar");territoryResult("Solkar",true,1);save()');world.frame();
 assert.notDeepEqual(west.geometry.attributes.color.array,political);
 assert.equal(lines().length,2);
 const gold=lines()[1];
 assert(gold.geometry.attributes.position.count>0);
 assert(gold.geometry.attributes.position.array.every(Number.isFinite));
 let lineDisposed=0;
 for(const part of [gold.geometry,gold.material])part.addEventListener('dispose',()=>lineDisposed++);
 world.run("save()");assert.equal(lines()[1],gold);
 world.run("$('territoryTint').onclick()");assert.deepEqual(west.geometry.attributes.color.array,natural);
 world.run('territoryRelease("Solkar");save()');world.frame();
 assert.equal(lineDisposed,2);assert.equal(lines().length,0);
 world.run("$('territoryTint').onclick()");assert.deepEqual(west.geometry.attributes.color.array,political);
 console.log('PASS dynamic 3D control colours, stable geometry, front line disposal, restoration of political and natural terrain');
}
test().catch(err=>{console.error(err);process.exitCode=1});
