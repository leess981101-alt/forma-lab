const pics=['../../assets/images/forma-01-406400ba41eb.jpg','../../assets/images/forma-02-b63cac38804f.jpg','../../assets/images/forma-03-82010fc33095.jpg','../../assets/images/forma-01-406400ba41eb.jpg','../../assets/images/forma-04-5d8967cca15b.jpg','../../assets/images/forma-05-6c020c783c77.jpg','../../assets/images/forma-06-572ccc177cf3.jpg'];
const projects=[
['Photon Forge','双光子微纳打印',1,photon,'调节打印速度与晶格间距，观察焦点逐杆写入。进度滑块设定起始位置，图中省略空程和显影。','速度 %/s|0|15|2|.5','间距比|.6|1.4|.8|.1','起始进度 %|0|99|68'],
['FiberSense','光纤法珀微力传感器',1,fiber,'16 梁支撑反射面。等截面与梯度梁分别用线性和三次硬化模型演示。F = 5x + 0.6x³ 中系数为示例值，位移放大显示。','载荷 μN|0|20|8|.1','初始腔长 μm|5|18|8|.1','硬化模型 0 关 / 1 开|0|1|1'],
['Flux Lab','旋转磁场实验室',2,magnet,'双线圈随场方向转动以显示坐标关系。用简化阻力平衡估算相位差，曲线仅示意场线。','磁感应强度 mT|5|50|32','频率 Hz|.1|3|.3|.1','磁矩 μA·m²|1|50|15'],
['Scale Atlas','跨尺度科学图谱',2,scale,'拖动尺度滑块，从人体进入肺叶、气道和细胞，直到分子。各场景表示典型数量级。','尺度层级 0–8|0|8|7'],
['Flexure','柔性梁力学分析',3,beams,'固定导向梁的小挠度模型。颜色由蓝至红表示相对弯曲应力升高，位移经放大并限幅。大变形时线性值仅供参考。','梁宽 μm|.6|6|3|.1','梁数|4|20|16','载荷 μN|1|22|16'],
['Lattice','参数化结构生成器',3,generator,'改变环向节点数、腰部半径和层间扭转，实时生成空间桁架。可导出当前几何用于后续建模。','环向节点|5|28|12','收腰量|0|1.5|.88|.01','层间转角 rad × 100|-40|40|19'],
['Beam Advisor','微结构设计助手',3,(v)=>beams(v,true),'按目标刚度反求梁宽。采用 k = nEbh³/L³，E = 2 GPa，梁长 38 μm、厚 2.4 μm。可选粘贴样本训练本地线性回归，拟合单位梁数与宽度对应的刚度。','目标刚度 N/m|1|30|5|.1','梁数|4|20|8','试载 μN|1|20|6']]
const $=s=>document.querySelector(s),num=i=>String(i+1).padStart(2,'0'),app=$('#app'),slug=i=>projects[i][0].toLowerCase().replaceAll(' ','-'),cats=['全部','制造与传感','磁控与尺度','结构设计']
let filter=0,featured=1
const groups=[
['Scale Atlas','跨尺度科学图谱','SCALE ATLAS','从气道到细胞，拖动滑块，比较不同尺度。',[3],pics[2]],
['MicroForge','微纳制造','FABRICATION','观察激光焦点逐杆写入，或设计一座可导出的空间桁架。',[0,5],pics[0]],
['PhotonSense','光纤传感','PHOTONICS','改变探头载荷，观察法珀腔长与干涉光谱如何变化。',[1],pics[1]],
['Field Studio','磁场控制','MAGNETICS','调节旋转磁场的强度与频率，观察磁体与外场的相位差。',[2],pics[2]],
['Beam Advisor','结构反向设计','INVERSE DESIGN','给定目标刚度，反求柔性梁的宽度，再用样本拟合模型。',[6,4],pics[4]]]
function home(){
app.innerHTML=`<div style="text-align:center;font:600 clamp(15px,2vw,24px) Arial,sans-serif;padding:18px 0 2px">Solid in Science. Fluid in Design.<span style="display:block;font:14px sans-serif;letter-spacing:.25em;margin:8px 0">同源异态，刚柔相济</span></div><div class="lead"><img style="display:block;width:100%" src="../../assets/images/forma-07-4f3373482a78.png" alt="Shanshan Li · Two-photon printing demo"></div><section class="bio"><div><small>SHANSHAN LI　/　PHYSICAL AI</small><h1>Forma Lab<span>.</span></h1><p>怎样到达气道目标、完成取样并回收机器人？我从设计和双光子打印出发，在分叉气道模型中测试磁控导航，并参与了活体兔与猪实验。<br>封面 μ² 标识为双光子打印工艺示意，网页使用通用教学模型。</p></div><a href="#gallery">07　交互实验　↓</a></section><figure style="margin:16px 6% 32px"><img alt="临床前研究流程示意" style="width:100%;display:block;object-fit:cover" src="../../assets/images/forma-08-d7e6cdd53d69.png"><figcaption style="color:#bcecdf;line-height:1.7">临床前研究示意（人体投影代表未来应用）　/　双光子打印 → 体外磁控测试 → 兔与猪活体研究 → 影像定位与回收<br>研究目标是为肺癌早期诊断提供靶向取样工具。在兔实验中，我们用 DSA 追踪导航与回收，用 CT 确认取样位置。</figcaption></figure><div id="show"></div><div class="rail">${groups.map(([name,cn,tag,d,list,p],i)=>`<button data-id="${i}"><span>0${i+1}　/　${tag}</span><img src="${p}" alt=""><strong>${name}</strong><small>${cn}　↗</small></button>`).join('')}</div>
<div id="gallery"><div class="kicker">01 — 07　 /　 INTERACTIVE STUDIES</div><h2>实验目录</h2>${groups.flatMap(g=>g[4]).map((j,k)=>`<a href="#${slug(j)}"><span>${num(k)}</span><b>${projects[j][0]}</b><em>${projects[j][1]}</em>↗</a>`).join('')}</div>
<div id="about"><div class="kicker">ABOUT　 /　 FORMA LAB</div><h2>我的微型工程实验室</h2><p>我是 Shanshan Li，哈尔滨工业大学（深圳）在读博士。我用双光子打印制造微型机器人和光纤传感器，用 AI 辅助编写分析脚本与交互网页。</p><p>我设计了毫米级磁控肺部取样机器人，并参与了活体兔和活体猪实验。在兔实验中，我们用 DSA 追踪机器人运动与回收，用 CT 确认取样位置。我也参加过创新大赛。</p><p>另一项研究聚焦如何扩展光纤微力传感器的量程。在同为 16 根梁、初始刚度为 5 N/m 的有限元对照中，变截面梁的仿真安全量程约为 60 μN，等截面梁为 25.79 μN。</p><p>这个作品集把研究中经常遇到的问题做成了可以动手调节的模型。试着改变一根梁的宽度，或转动一个磁场，看看微小的结构怎样响应。</p><p>交互模型采用简化参数，数据不代表实验测量或临床结果。</p><a href="#">回到顶部 ↑</a></div>`
function choose(i){
featured=i
let [name,cn,tag,d,list,p]=groups[i]
$('#show').innerHTML=`<img class="visual ${i?'model':''}" src="${p}" alt="${cn}"><div class="copy"><div class="kicker">●　 0${i+1}　 /　 ${tag}</div><h1>${name}</h1><p>${d}</p><div class="go">${list.map(j=>`<a href="#${slug(j)}">${projects[j][1]} ↗</a>`).join('')}</div></div><div class="turn"><button aria-label="上一个">←</button> <button aria-label="下一个">→</button></div>`
document.querySelectorAll('.rail button').forEach((b,n)=>{b.setAttribute('aria-pressed',i===n);b.onclick=()=>{choose(n);$('#show').scrollIntoView()}})
document.querySelectorAll('.turn button').forEach((b,n)=>b.onclick=()=>choose((i+(n?1:4))%5))
}
choose(featured)
if(routeHash)requestAnimationFrame(()=>document.getElementById(routeHash.slice(1))?.scrollIntoView())
}
function clean(root){root.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()});root.clear()}
function lab(i){
 let [title,cn,cat,build,desc,...controls]=projects[i]
 app.innerHTML=`<div class="work"><div class="row"><a href="#gallery">← 全部作品</a><a href="#${slug((i+1)%projects.length)}">下一项　→</a></div><h2>${title}　<em>${cn}</em></h2><div class="scene"><div class="stage"><canvas id="view"></canvas><span class="tag num">${[3,5,6].includes(i)?'拓展演示':'原理演示'} / ${num(i)}　·　拖动旋转　滚轮缩放</span><div class="credit"><span>FORMA LAB　 /　${title}</span><button id="leave">退出 ×</button></div><div class="tools"><button id="movie">▷ 电影</button><button id="material">材质</button><button id="expand">拆解</button><button id="pause">暂停</button><button id="reset">重置</button><button id="save">保存视图</button>${build===generator?'<button id="obj">导出 OBJ</button>':''}</div></div><aside><small>MODEL PARAMETERS</small><p>${desc}</p>${controls.map(c=>{let [name,l,h,v,s=1]=c.split('|');return `<label>${name}<output>${v}</output><input type="range" min="${l}" max="${h}" step="${s}" value="${v}"></label>`}).join('')}<div class="read"></div><canvas id="plot" width="560" height="210" hidden></canvas><p>示意模型 · 非实测数据</p></aside></div></div>`
 canvas=$('#view');read=$('.read');plot=$('#plot')
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})}catch(e){
canvas.style.display='none'
$('.stage').insertAdjacentHTML('afterbegin','<img style="width:100%;height:100%;position:absolute;object-fit:contain" alt="模型静态封面" src="'+pics[i]+'">')
$('.tag').textContent='静态封面 · 参数仍可调整 · 旋转需启用 WebGL'
for(let id of ['movie','material','expand','pause','save'])$('#'+id).style.display='none'
renderer={setSize(){},setPixelRatio(){},render(){},dispose(){},forceContextLoss(){}}
}
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 scene=new T.Scene();cam=new T.PerspectiveCamera(38,1,.1,100);world=new T.Group();scene.add(world,new T.HemisphereLight(0xd5f5ff,0x596471,1.45))
 for(let [x,y,z,c] of [[4,7,4,0xffffff],[-5,1,-3,0x33ffe2],[0,-2,4,0xffcda2]]){let l=new T.DirectionalLight(c,3.1);l.position.set(x,y,z);scene.add(l)}
 let studio=document.createElement('canvas');studio.width=512;studio.height=256
 let ctx2=studio.getContext('2d');ctx2.fillStyle='#19202b';ctx2.fillRect(0,0,512,256)
 for(let [x,y,w,h,c] of [[0,0,512,60,'#8597a9'],[25,72,63,91,'white'],[103,55,4,155,'#fff'],[183,70,88,61,'#95c4db'],[314,79,8,104,'white'],[365,58,55,96,'#fff'],[440,90,40,30,'#ffcc9a'],[0,190,512,12,'#587584']]){ctx2.fillStyle=c;ctx2.fillRect(x,y,w,h)}
 let env=new T.CanvasTexture(studio);env.colorSpace=T.SRGBColorSpace;env.mapping=T.EquirectangularReflectionMapping;scene.environment=env
 let bg=document.createElement('canvas');bg.width=bg.height=1024;let ctx=bg.getContext('2d'),g=ctx.createRadialGradient(510,510,0,510,510,590);g.addColorStop(0,'#163039');g.addColorStop(1,'#04080c');ctx.fillStyle=g;ctx.fillRect(0,0,1024,1024);for(let j=0;j<450;j++){ctx.fillStyle='rgba(117,225,219,'+Math.random()*.63+')';ctx.fillRect(Math.random()*1024,Math.random()*1024,Math.random()*2,1.5)}scene.background=new T.CanvasTexture(bg);scene.background.colorSpace=T.SRGBColorSpace
 let dirty=true,staticScene=[1,4,5,6].includes(i);let inputs=[...document.querySelectorAll('input')],paused=false,update,yaw,pitch,distance,last=performance.now(),stage=$('.stage')
 function rebuild(){dirty=true;clean(world);elapsed=0;update=build(inputs.map(b=>{b.previousElementSibling.value=b.value;return +b.value}))||(()=>{});update(0);collect()}
 function resize(){dirty=true;let w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
 function reset(){unfold(false);separation=0;paused=false;material=0;$("#pause").textContent="暂停";fitted=null;if($('#samples')){$('#samples').value='';$('#fitmsg').textContent='当前使用理论公式'}yaw=.64;pitch=[1,4,6].includes(i)?.79:.45;distance=i===0||i===2?11.5:10.4;inputs.forEach(b=>b.value=b.defaultValue);rebuild()}
 $('#pause').hidden=staticScene;inputs.forEach(b=>b.oninput=rebuild);$('#reset').onclick=reset;$('#pause').onclick=()=>{$('#pause').textContent=(paused=!paused)?'继续':'暂停'}
 function download(url,ext){let a=document.createElement('a');a.href=url;a.download=slug(i)+ext;a.click()}
 $('#save').onclick=()=>download(canvas.toDataURL(),'.png')
 if($('#obj'))$('#obj').onclick=()=>{let str='',off=1;world.updateMatrixWorld();world.children.forEach(o=>{let geo=o.geometry.clone().applyMatrix4(o.matrixWorld),p=geo.attributes.position;for(let j=0;j<p.count;j++)str+='v '+[...V().fromBufferAttribute(p,j)].join(' ')+'\n';for(let j=0;j<geo.index.count;j+=3)str+='f '+[0,1,2].map(k=>off+geo.index.getX(j+k)).join(' ')+'\n';off+=p.count;geo.dispose()});let url=URL.createObjectURL(new Blob([str]));download(url,'.obj');setTimeout(()=>URL.revokeObjectURL(url),5000)}
 let drag;canvas.onpointerdown=e=>{if(filmStart!==null)return;drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag){dirty=true;yaw-=(e.clientX-drag[0])*.01;pitch=Math.max(-1.5,Math.min(1.5,pitch+(e.clientY-drag[1])*.01));drag=[e.clientX,e.clientY]}}
 canvas.onlostpointercapture=()=>drag=null;canvas.onwheel=e=>{e.preventDefault();if(filmStart!==null)return;dirty=true;distance=Math.max(4,Math.min(24,distance+e.deltaY*.008))}
 let material=0,parts=[],spreading=false,separation=0,filmStart=null
 const titles=['原色','钛银','琥珀金','全息','线框']
 function collect(){
 parts=[]
 world.traverse(o=>{
 if(!o.isMesh||!o.material.color)return
 let v=o.position.clone(),delta=v.clone().multiplyScalar(.36)
 if(i===1)delta.set(0,(v.y-.15)*.85,0)
 let m=o.material;parts.push({o,v,delta,m,orig:{transparent:m.transparent,opacity:m.opacity,metalness:m.metalness,roughness:m.roughness,color:m.color.clone(),emissive:m.emissive.clone(),depthWrite:m.depthWrite,wireframe:m.wireframe}})
 })
 paint()
 }
 function paint(){
 for(let {m,orig} of parts){
 Object.assign(m,{...orig,color:orig.color.clone(),emissive:orig.emissive.clone()})
 if(material===1||material===2){m.color.set(material===1?0xc6d0db:0xf1ac53);m.metalness=.87;m.roughness=.22;m.emissive.set(0x030609)}
 if(material>=3){m.color.set(0x47cbd8);m.wireframe=material===4;m.transparent=true;m.opacity=material===4?.35:.27;m.depthWrite=false;m.emissive.set(0x00596a)}
 m.needsUpdate=true}
 $('#material').textContent='材质 · '+titles[material];dirty=true
 }
 $('#material').onclick=()=>{material=(material+1)%titles.length;paint()}
 let expand=$('#expand');expand.hidden=build!==fiber
 function unfold(value){spreading=value;expand.classList.toggle('active',value);expand.textContent=value?'合拢':'拆解';dirty=true}
 expand.onclick=()=>unfold(!spreading)
 function film(on){
 filmStart=on?performance.now():null;document.body.classList.toggle('cinema',on);dirty=true;resize()
 if(!on&&routeHash.endsWith('/play'))routeHash='#'+slug(i)
 }
 $('#movie').onclick=()=>film(true);$('#leave').onclick=()=>film(false)
 let keyboard=e=>{if(e.key==='Escape'&&filmStart!==null)film(false)}
 window.addEventListener('keydown',keyboard)
 function draw(now){
 let dt=Math.min(.08,(now-last)/1000);last=now
 let f=filmStart===null?0:Math.max(0,(now-filmStart)/30000)
 if(f>=1){film(false);f=0}
 if(!dirty&&filmStart===null&&(paused||staticScene)&&separation===+spreading){frame=requestAnimationFrame(draw);return}
 dirty=false;if(!paused)elapsed+=dt;update(elapsed)
 separation+=Math.sign(+spreading-separation)*Math.min(dt*1.25,Math.abs(+spreading-separation))
 let split=separation*separation*(3-2*separation)
 if(!expand.hidden)for(let part of parts)part.o.position.copy(part.v).addScaledVector(part.delta,split)
 let ease=sin(pi*f)**2,ang=yaw+tau*(f-sin(tau*f)/tau),el=pitch+.42*sin(2*tau*f)*ease
 let radius=distance*(1+split*.42)*(1-.34*ease)/Math.min(1,cam.aspect)
 cam.position.set(sin(ang)*cos(el),sin(el),cos(ang)*cos(el)).multiplyScalar(radius);cam.lookAt(0,.27*ease,0)
 renderer.render(scene,cam);frame=requestAnimationFrame(draw)}
 if(i===6){
 read.insertAdjacentHTML('beforebegin','<details><summary>使用样本训练回归模型</summary><p>每行输入梁数、宽度 (μm)、刚度 (N/m)，用逗号分隔。至少三行，需保持材料、厚度和长度一致。</p><textarea id="samples" rows="4" placeholder="梁数,宽度,刚度" aria-label="训练样本"></textarea><button id="fit">本地训练</button><p id="fitmsg"></p></details>')
 $('#fit').onclick=()=>{
 let rows=$('#samples').value.trim().split(/\n/).map(s=>s.split(/[,，\s]+/).map(Number))
 if(rows.length<3||rows.some(r=>r.length!==3||r.some(x=>!Number.isFinite(x)||x<=0||x>1e6))){fitted=null;$('#fitmsg').textContent='请检查数据格式，已恢复理论公式';rebuild();return}
 fitted=rows.reduce((s,[n,b,k])=>s+n*b*k,0)/rows.reduce((s,[n,b])=>s+(n*b)**2,0)
 let rmse=Math.sqrt(rows.reduce((s,[n,b,k])=>s+(n*b*fitted-k)**2,0)/rows.length)
 $('#fitmsg').textContent='已拟合 '+rows.length+' 组 · 训练 RMSE '+round(rmse,3)+' N/m';rebuild()}
 }
 let observer=new ResizeObserver(resize);observer.observe(stage);resize();reset();if(routeHash.endsWith("/play"))film(true);draw(last)
 dispose=()=>{window.removeEventListener("keydown",keyboard);document.body.classList.remove("cinema");cancelAnimationFrame(frame);observer.disconnect();scene.background.dispose();env.dispose();clean(scene);renderer.dispose();renderer.forceContextLoss();dispose=null}
}
function route(){dispose?.();scrollTo(0,0);let i=projects.findIndex((_,j)=>routeHash.split('/')[0]==='#'+slug(j));if(i<0)home();else lab(i)}
let routeHash=location.hash||"";window.addEventListener("hashchange",()=>{routeHash=location.hash||"";route();});document.addEventListener('click',e=>{let a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();routeHash=a.getAttribute('href');route()}});route()
