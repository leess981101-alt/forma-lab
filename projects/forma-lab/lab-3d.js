const T=THREE,pi=Math.PI,tau=2*pi,{sin,cos,sqrt}=Math,V=(...p)=>new T.Vector3(...p),ice=0x66ffe5,blue=0x226585,gold=0xe59854,white=0xd6e8ff,dark=0x233342,pink=0xff638e,purple=0xa88aff
let fitted=null,scene,world,cam,renderer,frame,dispose,canvas,read,plot,elapsed
function group(parent=world,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function mesh(geo,c,x,y,z,p=world,a=1){
 let b=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.24,metalness:.64,emissive:c,emissiveIntensity:c===ice?.58:.028,transparent:a<1,opacity:a,depthWrite:a===1}))
 p.add(b);b.position.set(x,y,z);return b}
function box(x,y,z,w,h,d,c,p,a){return mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p,a)}
function cyl(x,y,z,r,h,c,p,a,r2=r){return mesh(new T.CylinderGeometry(r,r2,h,48),c,x,y,z,p,a)}
function ball(x,y,z,r,c,p,a){return mesh(new T.SphereGeometry(r,24,16),c,x,y,z,p,a)}
function link(u,v,r,c,p,a){let A=V(...u),B=V(...v),m=A.clone().lerp(B,.5),b=cyl(...m,r,A.distanceTo(B),c,p,a);b.quaternion.setFromUnitVectors(V(0,1,0),B.sub(A).normalize());return b}
function line(arr,c,p=world,a=1){let b=new T.Line(new T.BufferGeometry().setFromPoints(arr.map(v=>V(...v))),new T.LineBasicMaterial({color:c,transparent:true,opacity:a}));p.add(b);return b}
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i/n,i))
function ring(x,y,z,r,w,c,p){let b=mesh(new T.TorusGeometry(r,w,10,96),c,x,y,z,p);b.rotation.x=pi/2;return b}
function glow(x,y,z,r,c,p=world){
 let el=document.createElement('canvas');el.width=el.height=128;let ctx=el.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);[1,.55,.14,0].forEach((a,i)=>g.addColorStop([0,.08,.38,1][i],'rgba(255,255,255,'+a+')'));ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 let b=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(el),color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));p.add(b);b.position.set(x,y,z);b.scale.setScalar(r);return b}
function status(s){read.textContent=s}
function graph(f,title,color='#76eaff'){
 let ctx=plot.getContext('2d');plot.hidden=false;ctx.clearRect(0,0,560,210);ctx.font='22px sans-serif';ctx.fillStyle='#9cb5d1';ctx.fillText(title,0,25)
 for(let j=0;j<5;j++){ctx.fillStyle='#243751';ctx.fillRect(0,45+j*38,560,1)}
 ctx.beginPath();for(let i=0;i<560;i++)ctx.lineTo(i,197-152*f(i/559));ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke()}
function base(y=-2.1){
 for(let [j,r,w,c] of [[-.2,2.72,.15,white],[-.31,2.48,.11,dark],[-.1,2.84,.04,ice]])cyl(0,y+j,0,r,w,c)
 seq(64,(u,i)=>{let g=group();g.rotation.y=tau*u;box(2.68,y+.074,0,i%4?.07:.15,.01,.015,i%4?white:gold,g)})
 cyl(0,y,0,2.95,.13,dark);ring(0,y+.07,0,2.8,.016,ice);ring(0,y+.07,0,2.55,.012,blue)}
function round(v,n=2){return Number(v).toFixed(n)}
function photon([speed,pitch,progress]){
 base(-2);box(0,-1.82,0,4.2,.19,4.2,blue,world,.52)
 let path=[],n= Math.round(4/pitch),step=3.4/n
 for(let j=0;j<6;j++)for(let i=0;i<=n;i++)for(let k=0;k<=n;k++){
 let x=(i-n/2)*step,z=(k-n/2)*step,y=-1.7+j*.47
 if(i<n&&k<n){let mid=[x+step/2,y+.235,z+step/2]
 for(let a of [0,1])for(let b of [0,1])for(let h of [0,1])path.push([mid,[x+a*step,y+h*.47,z+b*step]])}}
 let bars=new T.InstancedMesh(new T.CylinderGeometry(.036,.036,1,8),new T.MeshStandardMaterial({color:0x54caff,metalness:.58,roughness:.21,emissive:0x064478}),path.length),o=new T.Object3D()
 path.forEach(([u,v],i)=>{let A=V(...u),B=V(...v);o.position.copy(A).lerp(B,.5);o.scale.y=A.distanceTo(B);o.quaternion.setFromUnitVectors(V(0,1,0),B.sub(A).normalize());o.updateMatrix();bars.setMatrixAt(i,o.matrix)});world.add(bars)
 let head=group();
 for(let [y,r,h,c] of [[2.15,.64,.21,dark],[2.29,.71,.08,gold],[2.55,.74,.44,white],[2.84,.79,.13,dark],[3.25,.88,.68,white]])cyl(0,y,0,r,h,c)
 ring(0,2.04,0,.55,.038,ice);cyl(0,2.01,0,.5,.12,ice,world,.48)
 cyl(0,1.2,0,.025,2.4,ice,head);for(let j=1;j<=5;j++)cyl(0,1.2,0,.105*j,2.4,blue,head,.085,.012)
 glow(0,0,0,3,blue,head);glow(0,0,0,1.55,ice,head);ball(0,0,0,.09,white,head)
 for(let i=0;i<80;i++){let a=i*2.4,r=(i%13)/16;line([[0,0,0],[cos(a)*r,sin(8*a)*r,sin(a)*r]],ice,head,.21)}
 return t=>{let f=(progress/100+t*speed/100)%1,k=Math.floor(f*path.length);bars.count=k;head.position.copy(V(...path[k][0])).lerp(V(...path[k][1]),f*path.length-k);head.scale.y=(2-head.position.y)/2.4;head.rotation.z=Math.atan2(head.position.x,2-head.position.y);head.rotation.x=Math.atan2(-head.position.z,Math.hypot(head.position.x,2-head.position.y));head.scale.y=Math.hypot(head.position.x,head.position.z,2-head.position.y)/2.4;status('写入进度  '+round(f*100,1)+' %\n已成形杆件  '+k+' / '+path.length)}
}
function fiber([F,L,type]){
 let x=F/5;for(let i=0;i<12;i++)x-=(5*x+type*.6*x**3-F)/(5+type*1.8*x*x)
 let y=.65-x*.16;
 for(let h of [-2.4,-2.32,-1.32,-1.2])ring(0,h,0,2.24,.034,h===-1.2?gold:white)
 seq(32,u=>{let g=group();g.rotation.y=tau*u;box(2.2,-1.75,0,.05,.86,.018,ice,g)})
 ring(0,y+.08,0,.77,.042,gold);ring(0,y+.09,0,.59,.02,dark); cyl(0,-1.8,0,2.25,1.9,0x648de0,world,.3);cyl(0,-1.8,0,.25,1.9,ice)
 ring(0,-.8,0,2.15,.09,white);cyl(0,-.22,0,2.16,1.12,blue,world,.13);ring(0,.4,0,2.16,.12,white)
 cyl(0,y,0,.82,.18,white);cyl(0,y+.56,0,.38,1,gold)
 seq(16,u=>{let g=group();g.rotation.y=u*tau;for(let i=0;i<10;i++){let s=i/10;box(.82+1.32*(s+.05),y+(.4-y)*s*s*(3-2*s),0,.16,.11,.19-type*.1*sin(pi*s),ice,g)}})
 cyl(0,(y-.8)/2,0,.24,y+.8,ice,world,.35);glow(0,y-.1,0,1.6,blue)
 status('挠度  '+round(x)+' μm\n腔长  '+round(L-x)+' μm\n切线刚度  '+round(5+1.8*type*x*x)+' N/m')
 graph(u=>.5+.45*cos(4*pi*(L-x)/(1.4+.2*u)),'归一化反射率    1400 → 1600 nm')
 return ()=>{}
}
function magnet([B,hz,m]){
 let g=group(),rotor=group()
 for(let sign of [-1,1]){for(let i=0;i<6;i++)ring(0,sign*(2+i*.07),0,2.22,.031,gold,g)
 cyl(0,sign*.48,0,.41,.96,sign>0?pink:blue,rotor)}
 seq(14,t=>{let a=t*tau;for(let r of [.9,1.4,1.9])line(seq(101,u=>{let v=u*tau,s=r*sin(v)**3;return [s*cos(a),r*1.7*sin(v)**2*cos(v),s*sin(a)]}),ice,g,B/60)})
 let lag=Math.asin(Math.min(1,hz*3/B))
 return t=>{g.rotation.z=t*hz*tau+1;rotor.rotation.z=g.rotation.z-lag;status('相位滞后  '+round(lag*180/pi,1)+'°\n磁力矩  '+round(m*B*sin(lag))+' nN·m\n'+(hz*3>B?'超出同步范围，姿态仅示意':'同步旋转'))}
}
function scale([s]){
 let labels=['人体','肺叶','气道','毫米级参考球','百微米参考球','细胞','微米级参考球','纳米级参考球','分子模型'],k=Math.round(s),g=group()
 if(k===0){ball(0,2,0,.44,white,g);box(0,.64,0,1.32,1.8,.6,blue,g);for(let d of [-1,1]){link([.58*d,1.35,0],[d,-.36,0],.21,white,g);link([.33*d,0,0],[.42*d,-2.3,0],.27,white,g)}}
 if(k===1||k===2){link([0,2.4,0],[0,.45,0],.31,ice,g);function branch(x,y,z,a,r,n){for(let d of [-1,1]){let b=a+d*.55,X=x+sin(b)*5*r,Y=y-cos(b)*5*r,Z=z+d*r;link([x,y,z],[X,Y,Z],r,ice,g);if(n)branch(X,Y,Z,b,r*.67,n-1)}}branch(0,.45,0,0,.26,4);if(k===1)for(let d of [-1,1])ball(d*1.1,-.4,0,1,pink,g,.47).scale.set(1,1.8,.9)}
 if(k>=3&&k<=7){let mat=[ice,white,pink,blue,purple][k-3];ball(0,0,0,1.38,mat,g,.68);if(k===5)ball(.25,.1,0,.52,purple,g)}
 if(k===8)seq(18,(t,i)=>{let v=[cos(i*1.2),4*t-2,sin(i*1.2)];ball(...v,.37,i%2?ice:purple,g);if(i)link(v,[cos((i-1)*1.2),4*(i-1)/18-2,sin((i-1)*1.2)],.1,white,g)})
 status(labels[k]+'   ·   '+['1','10⁻¹','10⁻²','10⁻³','10⁻⁴','10⁻⁵','10⁻⁶','10⁻⁷','10⁻⁹'][k]+' m\n尺度层级 '+(k+1)+' / 9');return t=>{g.rotation.y=t*.25;g.scale.setScalar(1-.25*Math.exp(-t*5))}
}
function beams([w,n,F],auto=false){
 let E=2000,L=38,h=2.4,K=b=>auto&&fitted?n*b*fitted:n*E*b*h**3/L**3
 if(auto){let goal=w;w=Math.min(6,Math.max(.6,goal/K(1)));status('建议梁宽  '+round(w)+' μm\n刚度  '+round(K(w))+' N/m\n'+(Math.abs(K(w)-goal)>.01?'已达到宽度边界':'满足目标刚度'))}
 let d=F/K(w);ring(0,0,0,2.43,.17,white);let Y=-Math.min(1.7,d*.25);cyl(0,Y,0,.68,.32,white);cyl(0,Y+.55,0,.33,.9,gold)
 seq(n,u=>{let g=group();g.rotation.y=tau*u;let pos=s=>[.6+1.8*s,Y*(1-3*s*s+2*s**3),0]
 seq(20,(s,i)=>{let A=V(...pos(s)),B=V(...pos(s+.05)),m=A.clone().lerp(B,.5),bar=box(...m,A.distanceTo(B)+.01,.11,w*.046,new T.Color().setHSL(.53-.5*Math.abs(1-2*s),.94,.56),g);bar.rotation.z=Math.atan2(B.y-A.y,B.x-A.x)})})
 if(!auto)status('初始刚度  '+round(K(w))+' N/m\n中心位移  '+round(d)+' μm\n端部应力  '+round(3*E*h*d/L**2)+' MPa')
 graph(u=>u,'线性力–位移    0 → '+F+' μN')}
function generator([n,r,h]){
 let layers=9,pts=[]
 for(let j=0;j<=layers;j++){let y=(j/layers-.5)*4,R=1.92-r*sin(pi*j/layers)
 let row=seq(n,u=>[R*cos(tau*u+h*j/100),y,R*sin(tau*u+h*j/100)])
 row.forEach((v,i)=>{link(v,row[(i+1)%n],.035,white);if(j){link(v,pts[i],.043,ice);link(v,pts[(i+1)%n],.023,purple)}});pts=row}
 status('节点数  '+n*10+'\n杆件数  '+n*28+'\n总扭转  '+round(h*9/100*180/pi,1)+'°')}
