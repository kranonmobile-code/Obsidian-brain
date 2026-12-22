# v22 -> v22b: same scene, but nothing is drawn until every shader is ready (compiled in the background).
import sys
s=open('v22.js',encoding='utf-8',newline='').read(); n0=len(s)
def rep(a,b):
    global s
    c=s.count(a); assert c==1,(c,a[:90]); s=s.replace(a,b)
helpers=('var vvWacht=async t=>{let e=performance.now();for(;performance.now()-e<15e3&&t.info.programs.some(n=>!n.isReady());)await new Promise(n=>setTimeout(n,16))},'
 # studio lighting: the shaders of the studio scene, the background box and the light filter, into the same kind of target
 'vvStudio=async(t,r,s)=>{let o=t.getRenderTarget(),m=t.toneMapping,d=null;try{r._setSize(256),d=r._allocateTargets(),r._backgroundBox===null&&(r._backgroundBox=new Ye(new rs,new zn({name:"PMREM.Background",side:Rt,depthWrite:!1,depthTest:!1})));'
 'let l=r._lodMeshes[1],c=new Gt(90,1,.1,100);l&&(l.material=r._ggxMaterial),t.toneMapping=fn,t.setRenderTarget(d),t.compile(s,c),t.compile(r._backgroundBox,c),l&&t.compile(l,or)}catch{}t.toneMapping=m,t.setRenderTarget(o),d&&d.dispose(),await vvWacht(t)},'
 # the scene itself, once for the screen and once for the mirror in the water
 'vvScene=async(t,n,c,d)=>{let o=t.getRenderTarget();try{t.compile(n,c),d&&(t.setRenderTarget(d),t.compile(n,c))}catch{}t.setRenderTarget(o),await vvWacht(t)};')
rep('var Po=class{constructor(e,t){this.canvas=e' if 'var Po=class{constructor(e,t){this.canvas=e' in s else 'Po=class{constructor(e,t){this.canvas=e', helpers+'var Po=class{constructor(e,t){this.canvas=e')
rep('let r=new Ti(t);this.envRT=r.fromScene(this.studio.scene,0,.1,100,{size:256})','let r=new Ti(t);await vvStudio(t,r,this.studio.scene),this.envRT=r.fromScene(this.studio.scene,0,.1,100,{size:256})')
rep('this.applyColour(this.colour),this.applySize(this.size),await Ri(),this.resize(','this.vvStil=!0,this.applyColour(this.colour),this.applySize(this.size),await Ri(),this.resize(')
rep('t.compileAsync&&await t.compileAsync(n,this.camera),this.renderOnce()}pixelRatio()','await vvScene(t,n,this.camera,this.water&&this.water.mesh.getRenderTarget()),this.vvStil=!1,this.renderOnce()}pixelRatio()')
rep('renderOnce(){if(this.pivot&&!this.running){','renderOnce(){if(this.pivot&&!this.running&&!this.vvStil){')
# between two ambient frames (30 per second) no empty animation frames: each one made the browser redo the whole page
rep('wake(){this.running||!this.visible||this.disposed||(','vvRust(){queueMicrotask(()=>{if(!this.running||this.disposed||this.manual)return;this.renderer.setAnimationLoop(null),clearTimeout(this.vvT),this.vvT=setTimeout(()=>this.vvDoor(),20)})}vvDoor(){clearTimeout(this.vvT),this.vvT=0,this.running&&!this.disposed&&this.renderer.setAnimationLoop(this.vvLus)}wake(){this.vvT&&this.vvDoor(),this.running||!this.visible||this.disposed||(')
rep('this.renderer.setAnimationLoop(e=>this.tick(e/1e3))','this.vvLus=this.vvLus||(e=>this.tick(e/1e3)),this.renderer.setAnimationLoop(this.vvLus)')
rep('!s&&!l&&this.running&&this.sleep(),s||l)','!s&&!l&&this.running&&this.sleep(),!s&&l&&this.vvRust(),s||l)')
open('v22b.js','w',encoding='utf-8',newline='').write(s); print('ok',n0,'->',len(s),'chars')
