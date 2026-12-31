// node grid.cjs CODE out.jpg "s,s,.." "az:el:dist:ty,..." [rep]  -> poses grid + measured clearances
const path=require('path'),fs=require('fs'),http=require('http'),{execFileSync}=require('child_process');
const {chromium}=require('playwright');const ROOT=process.env.ENG||'/home/user/prog/motor-videos-3d';
const T={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
(async()=>{const srv=await new Promise(r=>{const s=http.createServer((q,p)=>{const f=path.join(ROOT,q.url==='/'?'/index.html':q.url.split('?')[0]);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){p.writeHead(404);return p.end()}p.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(p)}).listen(0,()=>r(s))});
const [code,out,ss,vv]=process.argv.slice(2);const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto(`http://localhost:${srv.address().port}/`);await pg.waitForFunction('window.ENGINE_READY===true',null,{timeout:60000});
await pg.evaluate(c=>{ENGINE.setup(c)},code);
const files=[];const d=fs.mkdtempSync('/tmp/g');
for(const s of ss.split(',').map(Number)){for(const v of vv.split(',')){const [az,el,dist,ty]=v.split(':').map(Number);
 const u=await pg.evaluate(([s,az,el,dist,ty])=>ENGINE.render(0,{s,act:.5,reveal:1,noOverlay:true,cam:{az,el:el||6,...(dist?{dist}:{}),...(ty?{ty}:{})}}),[s,az,el,dist,ty]);
 const f=`${d}/${files.length}.jpg`;fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));files.push(f);}
 console.log(code,'s',s,JSON.stringify(await pg.evaluate(()=>{const {rig,THREE}=ENGINE;const o={};const v=new THREE.Vector3();rig.root.updateMatrixWorld(true);const tor=[],tn=[];
 for(const n in rig.meshes){const m=rig.meshes[n];if(!m.visible)continue;const p=m.geometry.attributes.position;let y=9;const st=n==='torso'?3:1;for(let i=0;i<p.count;i+=st){m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld);if(v.y<y)y=v.y;if(n==='torso'){tor.push(v.clone())}}if(y<.12||n[0]==="h")o[n]=+(y*1000).toFixed(0)}
 // arm-in-torso: torso cross-section test
 const c=new THREE.Vector3();const nn=rig.meshes.torso.geometry.attributes.normal;const pen={};
 for(const n of ['upperarm_L','upperarm_R','forearm_L','forearm_R']){const m=rig.meshes[n],p=m.geometry.attributes.position;let deep=0,cnt=0,tot=0;const bb=m.geometry.boundingBox||(m.geometry.computeBoundingBox(),m.geometry.boundingBox);
  for(let i=0;i<p.count;i+=9){v.fromBufferAttribute(p,i);const f=(v.y-bb.min.y)/(bb.max.y-bb.min.y);if(n[0]==='u'&&f>.6)continue;tot++;v.applyMatrix4(m.matrixWorld);let bd=9,bi=0;for(let k=0;k<tor.length;k+=2){const q=v.distanceToSquared(tor[k]);if(q<bd){bd=q;bi=k}}
   // normal of torso vert via bones approx: skinned normal
   const ix=bi*3;c.fromBufferAttribute(nn,ix);const M=new THREE.Matrix4();const e=new THREE.Vector3().fromBufferAttribute(rig.meshes.torso.geometry.attributes.position,ix).addScaledVector(c,.01);rig.meshes.torso.applyBoneTransform(ix,e);e.applyMatrix4(rig.meshes.torso.matrixWorld).sub(tor[bi]);
   if(v.clone().sub(tor[bi]).dot(e)<0){cnt++;deep=Math.max(deep,Math.sqrt(bd))}}
  if(cnt)pen[n]=[+(100*cnt/tot).toFixed(0)+'%',Math.round(deep*1000)+'mm']}
 return {minY_mm:o,pen}})));}
execFileSync('montage',[...files,'-tile',vv.split(',').length+'x','-geometry',(process.env.CELL||'640x360')+'+2+2',out]);await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
