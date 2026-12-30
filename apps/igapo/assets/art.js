'use strict';
const ForestArt=(()=>{
 const places=[[550,863],[335,879],[750,879],[227,936],[437,933],[643,934],[848,936],[394,996],[636,1002]];
 const palettes=[
 ['#773c18','#af5715','#e0840e','#ffb61c','#ffda35','#fff48a'],
 ['#412d69','#634393','#9262c9','#b984ef','#dab0ff','#fbe3ff'],
 ['#094436','#146448','#239358','#6cbf53','#a9de65','#eafb96'],
 ['#742827','#af3820','#da461a','#fd6b27','#ff9643','#ffda84']];
 function draw(ctx,x,y,ms,k,seed,small=false){
   const t=Study.height(ms), growth=1-Math.exp(-t/8.4);
   const size=(small?62+207*growth:148+265*growth)+Math.min(13,ms/17000);
   const col=palettes[k];
   let z=71+k*11;for(const ch of seed)z=(z*33+ch.charCodeAt(0))>>>0;
   function rand(){z=(Math.imul(1664525,z)+1013904223)>>>0;return z/4294967296}
   const oval=(x,y,w,h,fill,angle=0)=>{ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()};
   const shape=(s,c)=>{ctx.fillStyle=c;ctx.fill(new Path2D(s))};
   const line=(s,c,w)=>{ctx.lineCap='round';ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(new Path2D(s))};
   ctx.save();ctx.translate(x,y);
   const scale=size/500;ctx.scale(scale,scale);
   for(let i=0;i<8;i++)oval(25,1,204-i*18,44-i*4,'rgba(23,54,19,.115)');
   oval(0,0,87,19,'#55422c');oval(0,-4,73,15,'#704c2b');
   for(let i=0;i<42;i++)oval(rand()*148-74,-14+rand()*22,rand()*6+1,rand()*3+1,['#4a3622','#a67536','#c59c54'][i%3]);
   const adult=Math.min(1,Math.max(0,(t-.9)/2.3)),leaf=Math.max(0,1-t/2.85);
   if(adult>0){
     ctx.save();ctx.globalAlpha=Math.min(1,adult*2);
     ctx.scale((.45+.55*adult)*(k===3?1.1:k===2?.94:1),.84+.16*adult);
     shape('M-71 4 Q-9 -23 -22 -115 Q-44 -174 -12 -266 L2 -382 L19 -281 Q-14 -187 18 -107 Q19 -15 69 3 L21 -2 L22 10 L-8 -3 L-39 12 L-27 -2 Z','#402929');
     shape('M-60 1 Q-11 -29 -17 -107 Q-38 -197 -3 -278 L4 -246 Q-24 -161 0 -101 Q-6 -25 15 1 L-9 -10 L-28 5 L-22 -12Z','#945631');
     line('M-38 -9 Q-3 -36 -20 -131 Q-32 -187 -7 -254','#f1ad59',5);
     let clusters=[[-129,-264,87], [131,-284,82], [12,-280,92],[-87,-360,91],[72,-380,96],[-6,-429,80],[-25,-326,95]];
     for(let i=0;i<clusters.length;i++){
       const p=clusters[i];p[0]+=rand()*28-14;p[1]+=rand()*22-11;
       let path='M-4 '+(-109-i*15)+' Q'+(p[0]*.9)+' '+(p[1]+138)+' '+p[0]+' '+p[1];
       line(path,'#40282b',19-i*.7);line(path,'#93572c',10-i*.55);
     }
     for(let [a,b,r] of clusters){
       r*=.25+.75*Math.sqrt(adult);
       oval(a,b,r*.9,r*.58,col[0]);
       for(let j=0;j<32;j++){
         let q=j*2.4,f=Math.sqrt(rand()),xx=Math.cos(q)*f,yy=Math.sin(q)*f;
         let v=a+xx*r*.91,u=b+yy*r*.64,s=r*(.19+rand()*.27),l=Math.min(3,Math.max(1,Math.round(2-yy-xx*.6+rand()*.6)));
         oval(v,u,s,s*.8,col[l-1]);oval(v-s*.11,u-s*.24,s*.93,s*.71,col[l]);
         for(let m=0;m<8;m++)oval(v+(rand()-.6)*s*1.9,u-(rand()-.15)*s,s*(.06+rand()*.21),s*.15,col[Math.min(5,l+(m%3))],rand()*3);
       }
     }
     ctx.restore();
   }
   if(leaf>0){
     ctx.save();ctx.globalAlpha=Math.min(1,leaf*2.3);ctx.scale(1-.58*adult,1-.28*adult);
     line('M0 -4 C-38 -161 51 -195 -21 -318','#163f29',24);
     line('M-5 -8 C-41 -167 45 -192 -26 -317','#549334',14);
     line('M-11 -9 C-48 -152 36 -204 -31 -316','#d2e94d',5);
     function sprig(tx,ty,flip,s,angle){
       ctx.save();ctx.translate(tx,ty);ctx.scale(flip*s,s);ctx.rotate(angle);
       let g=ctx.createLinearGradient(0,0,190,-150);
       g.addColorStop(0,'#13753c');g.addColorStop(.6,'#80cc31');g.addColorStop(1,'#f2f882');
       shape('M0 0 C-6 -142 95 -200 234 -183 C179 -134 209 18 0 0','#155c33');
       shape('M0 0 C-6 -148 95 -203 234 -183 C179 -134 188 -5 0 0',g);
       shape('M0 0 Q22 -125 234 -183 C162 -98 170 -5 0 0','#378e39');
       line('M0 0 Q40 -123 224 -181','#dae95a',6);
       line('M33 -61 L47 -121 M73 -101 L94 -157 M42 -70 L123 -74 M102 -120 L161 -124','#9ed447',3.4);
       line('M12 -83 Q49 -205 220 -185','#fffa95',5);
       ctx.restore();
     }
     sprig(-7,-247,-1,.86,-.07);sprig(-6,-251,1,.98,-.18);sprig(-3,-137,-1,.53,.31);
     ctx.restore();
   }
   for(let i=0;i<26;i++){
     let u=(rand()>.5?-1:1)*(38+rand()*78),v=rand()*20-8;
     oval(u,v,5,8+rand()*14,['#619024','#8ab42e','#d8e850'][i%3],rand()*2-1);
   }
   ctx.restore();
 }
 function paint(el,r,ms,k){
   let g=el.getContext('2d');g.clearRect(0,0,1122,1402);draw(g,557,929,ms,k,r?r.id:'new')
 }
 function grove(el,items,chosen){
   let g=el.getContext('2d');g.clearRect(0,0,1122,1402);
   for(let [index,[x,y]] of places.entries()){
     let r=items[index];if(r)draw(g,x,y,Study.total(r),r.tree,r.id,true);
     else{
        g.beginPath();g.ellipse(x,y,44,23,0,0,Math.PI*2);g.fillStyle=index===chosen?'#173f32':'#12392877';g.fill();
        g.strokeStyle=index===chosen?'#ffea81':'#eaffb9bb';g.lineWidth=4;g.stroke();
        g.fillStyle='#fff';g.font='bold 37px sans-serif';g.textAlign='center';g.fillText(index===chosen?'✓':'+',x,y+12)
     }
   }
 }
 return {paint,grove,places,palettes}
})();
