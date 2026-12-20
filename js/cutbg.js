// Backdrops for the PLAYER 1 / OFF DUTY cutscene, drawn in code (no images): three still layers (far, mid, near) plus small animated details.
// Coordinates are art pixels (160 wide); the character's feet are at y=72. js/cutscene.js builds a scene with build(i, height, off) and blits the layers
// far -> b1 -> mid -> b2 -> near -> b3 -> character -> over. Far and mid drift a pixel or two with time (parallax); near, the character and anything that has to line up with him stay put.
(()=>{
  const W=160,PAD=8;
  const R=(q,x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(x,y,w,h)};
  const P=(q,x,y,c)=>R(q,x,y,1,1,c);
  const rnd=s=>()=>(s=s*16807%2147483647)/2147483647;
  const A=(q,a,fn)=>{q.globalAlpha=a;fn();q.globalAlpha=1};
  const circ=(q,cx,cy,r,c)=>{for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(r*r-y*y+r*.4));R(q,cx-w,cy+y,w*2+1,1,c)}};
  const dome=(q,cx,y,r,c)=>{for(let d=0;d<=r;d++){const w=Math.round(Math.sqrt(r*r-d*d));R(q,cx-w,y-d,w*2,1,c)}};
  // top-down colour bands with a one-pixel checker dither at each seam; the first band reaches up to t
  const bands=(q,y0,y1,cols,t)=>{
    const h=(y1-y0)/cols.length,at=i=>Math.round(y0+i*h);
    cols.forEach((c,i)=>{const a=i?at(i):t,b=i<cols.length-1?at(i+1):y1;R(q,-PAD,a,W+2*PAD,b-a,c)});
    for(let i=1;i<cols.length;i++){const a=at(i);for(let x=-PAD;x<W+PAD;x+=2){P(q,x+(a&1),a,cols[i-1]);P(q,x+1-(a&1),a-1,cols[i])}}
  };
  const FNT={G:'011100101101011',Y:'101101010010010',M:'101111111101101',C:'011100100100011',A:'010101111101101',F:'111100110100100',E:'111100110100111'};
  const txt=(q,x,y,s,c,k)=>[...s].forEach((ch,i)=>[...FNT[ch]].forEach((b,n)=>b==='1'&&R(q,x+(i*4+n%3)*k,y+((n/3)|0)*k,k,k,c)));
  // slow drifting specks of dust or light
  const motes=(g,T,n,x0,x1,y0,y1,col,seed,al)=>{
    const r=rnd(seed),w=x1-x0,h=y1-y0;g.fillStyle=col;g.globalAlpha=al||.6;
    for(let i=0;i<n;i++){const bx=r(),by=r(),sp=.4+r()*1,ph=r()*6;
      R(g,x0+(((bx*w+Math.sin(T*.5*sp+ph)*4+T*sp*1.5)%w)+w)%w|0,y0+(((by*h-T*sp*2)%h)+h)%h|0,1,1,col)}
    g.globalAlpha=1;
  };
  const wash=(g,t,b,c,a)=>A(g,a,()=>R(g,-PAD,t,W+2*PAD,b-t,c)); // a colour wash over the whole frame
  const sway=(T,i,k)=>Math.round(Math.sin(T*1.1+i*1.7)*k);

  const SC=[];

  // ---- 0 INTRO: a Sidi Bou Said terrace at golden hour
  SC[0]=(F,M,X,t,b)=>{
    bands(F,-4,40,['#3b2f6b','#5d3a7e','#9a4a7a','#d9606a','#ef7d57','#ffb06a','#ffd98a'],t);
    A(F,.2,()=>circ(F,92,38,25,'#ffd98a'));A(F,.3,()=>circ(F,92,38,19,'#ffe3a8'));circ(F,92,38,14,'#fff0b8');circ(F,92,38,10,'#ffffd8');
    R(F,-PAD,38,W+2*PAD,22,'#c9657a');R(F,-PAD,43,W+2*PAD,4,'#b0527f');R(F,-PAD,47,W+2*PAD,5,'#8f4a7e');R(F,-PAD,52,W+2*PAD,9,'#6d3d78');
    for(let y=39;y<52;y+=2){const w=Math.round(7-(y-39)*.45);R(F,92-w,y,w*2,1,'#ffd98a')}
    const r=rnd(5); // the far shore: small white houses and domes on the horizon
    for(let x=-8;x<W+8;x+=9+(r()*4|0)){const w=5+(r()*5|0),h=3+(r()*5|0);R(M,x,38-h,w,h,'#f1d6c8');R(M,x+w-2,38-h,2,h,'#cfa9b0');if(r()>.6)dome(M,x+w/2|0,38-h,3,'#3b5dc9')}
    R(X,-PAD,60,W+2*PAD,b-60,'#e8dfd0');R(X,-PAD,60,W+2*PAD,2,'#cfc2ad');
    for(let k=0;60+k*6<b;k++){R(X,-PAD,66+k*6,W+2*PAD,1,'#d4c8b4');for(let x=(k%2)*8-8;x<W+PAD;x+=16)R(X,x,60+k*6,1,6,'#d4c8b4')}
    const house=(x,w,top,door,win)=>{
      R(X,x,top,w,60-top,'#f6efe6');R(X,x,top-2,w,3,'#ffffff');R(X,x,top+1,w,1,'#d9cdbf');
      R(X,x+(door>x+w/2?0:w-6),top+2,6,58-top,'#e3d6c6');
      R(X,door-1,40,13,20,'#14151f');R(X,door,42,11,18,'#1f5fd0');R(X,door+1,41,9,1,'#1f5fd0');R(X,door+2,40,7,1,'#14151f');
      for(let yy=44;yy<58;yy+=4)for(let xx=door+2;xx<door+10;xx+=3)P(X,xx,yy,'#0f3a8c');R(X,door+8,50,1,2,'#ffcd75');
      win.forEach(([wx,wy])=>{R(X,wx,wy,10,12,'#14151f');R(X,wx+1,wy+1,8,10,'#ffd98a');R(X,wx-2,wy,3,12,'#1f5fd0');R(X,wx+9,wy,3,12,'#1f5fd0');R(X,wx+4,wy+1,1,10,'#14151f');R(X,wx-1,wy+12,12,1,'#d9cdbf')});
    };
    house(-PAD,58,18,9,[[26,28]]);R(X,28,8,22,10,'#f6efe6');R(X,28,7,22,2,'#fff');dome(X,39,7,6,'#1f5fd0');R(X,38,0,2,2,'#14151f');
    house(112,56,14,138,[[120,24],[151,28]]);R(X,118,6,18,8,'#f6efe6');R(X,118,5,18,2,'#fff');dome(X,127,5,5,'#1f5fd0');R(X,126,-2,2,2,'#14151f');
    R(X,50,48,60,12,'#f6efe6');R(X,50,46,60,3,'#fff');R(X,50,53,60,3,'#1f5fd0');for(let x=50;x<110;x+=4)P(X,x+1,54,'#f4f4f4');R(X,50,57,60,3,'#e3d6c6');
    const bou=(x0,y0,w,h,seed)=>{const q=rnd(seed);
      for(let i=0;i<34;i++)R(X,x0+q()*w|0,y0+q()*h|0,3,2,i%3?'#38b764':'#257179');
      for(let i=0;i<46;i++)R(X,x0+q()*w|0,y0+q()*h|0,2+(i%2),2,['#e2007a','#ff5fa2','#b0176a','#ff8fc0'][i%4])};
    bou(36,12,16,30,3);bou(110,8,16,30,9);bou(2,16,14,10,4);bou(146,12,14,12,6);
    [[30,52],[126,52]].forEach(([x,y],i)=>{R(X,x,y,9,8,'#a66f4a');R(X,x,y,9,2,'#c68a60');bou(x-4,y-12,16,12,20+i)});
    return{
      par:[1.4,2.6],
      b1(g,T){ // clouds drift across the sky, the sun glints on the sea
        [[6,3,0],[14,5,70],[24,2,130]].forEach(([y,v,o])=>{const x=Math.round((o+T*v)%(W+60))-30;R(g,x,y+4,22,5,'#ffd9b0');R(g,x+4,y+1,12,4,'#ffe9c8');R(g,x,y+7,22,2,'#e8909a')});
        for(let i=0;i<9;i++)if(Math.sin(T*1.6+i*2.1)>.3)R(g,80+(i*37%26),40+(i*5%11),3,1,'#ffe3a8');
      },
      b2(g,T){ // birds
        [[14,0],[11,40],[9,90]].forEach(([v,o],i)=>{const x=Math.round((o+T*v)%(W+40))-20,y=9+i*7+Math.round(Math.sin(T*1.3+i)*2);
          if(((T*5+i)|0)&1){R(g,x,y,2,1,'#3b2a50');R(g,x+2,y+1,1,1,'#3b2a50');R(g,x+3,y,2,1,'#3b2a50')}else{R(g,x,y+1,2,1,'#3b2a50');R(g,x+2,y,1,1,'#3b2a50');R(g,x+3,y+1,2,1,'#3b2a50')}});
      },
      over(g,T,c){
        wash(g,t,b,'#ff9d5c',.07);
        for(let i=0;i<9;i++){const x=((i*43+T*(5+i%3*2)+Math.sin(T+i)*6)%(W+20))-10,y=t+(((i*29+T*(8+i%4*2))%(b-t)));R(g,Math.round(x),Math.round(y),2,1,i%2?'#ff5fa2':'#ffb0c8')}
        motes(g,T,12,0,W,t,b,'#ffe3a8',11,.7);
      }
    };
  };

  // ---- 1 GYM: mirror, weight rack, poster, floor lines, a flickering light
  SC[1]=(F,M,X,t,b)=>{
    R(F,-PAD,t,W+2*PAD,58-t,'#2b3050');for(let x=-PAD;x<W+PAD;x+=20)R(F,x,t,1,58-t,'#262a46');R(F,-PAD,46,W+2*PAD,12,'#242843');R(F,-PAD,46,W+2*PAD,1,'#566c86');
    txt(M,12,8,'GYM','#7a3a24',3);txt(M,11,7,'GYM','#ef7d57',3);
    R(M,66,4,24,22,'#14151f');R(M,67,5,22,20,'#b13e53');R(M,67,5,22,4,'#ffcd75');R(M,70,15,16,2,'#f4f4f4');R(M,69,11,2,10,'#f4f4f4');R(M,85,11,2,10,'#f4f4f4');R(M,67,13,2,6,'#f4f4f4');R(M,87,13,2,6,'#f4f4f4');R(M,76,21,4,2,'#ffcd75');
    [8,46].forEach(x=>R(M,x,32,3,26,'#566c86'));[40,50].forEach(y=>R(M,6,y,44,3,'#566c86'));
    [[40,[5,6,7,8]],[50,[6,7,8,9]]].forEach(([y,sz],row)=>sz.forEach((s,i)=>{const x=10+i*10,c=['#ef7d57','#b13e53','#94b0c2','#41a6f6'][(i+row)%4];R(M,x,y-s,2,s,c);R(M,x+7,y-s,2,s,c);R(M,x+2,y-Math.ceil(s/2)-1,5,1,'#94b0c2')}));
    R(X,-PAD,58,W+2*PAD,b-58,'#1c1f33');R(X,-PAD,58,W+2*PAD,3,'#566c86');
    for(let k=0;61+k*10<b;k++)for(let x=(k%2)*8-8;x<W+PAD;x+=16)R(X,x,63+k*10,8,1,'#262a46');
    A(X,.5,()=>{R(X,-PAD,67,W+2*PAD,1,'#ffcd75');for(let x=-PAD;x<W+PAD;x+=8)R(X,x,80,5,1,'#f4f4f4')});
    R(X,100,6,52,44,'#14151f');R(X,101,7,50,42,'#566c86');R(X,103,9,46,38,'#6f9ec6');R(X,103,9,46,14,'#9bc4e2');for(let i=0;i<5;i++)R(X,106+i*9,9,2,38,'#7fb0d4');
    [22,96].forEach(x=>{R(X,x-2,-1,40,2,'#566c86')});
    return{
      par:[.8,1.4],
      b3(g,T){const o=(T*.27)%1,fl=o<.04||(o>.07&&o<.09);[22,96].forEach((x,i)=>{const dim=fl&&!i;R(g,x,1,36,2,dim?'#8a96b8':'#e8f0ff');A(g,dim?.02:.07,()=>{g.fillStyle='#e8f0ff';g.beginPath();g.moveTo(x,3);g.lineTo(x+36,3);g.lineTo(x+54,62);g.lineTo(x-18,62);g.fill()})})},
      over(g,T,c){
        const o=(T*.27)%1;if(o<.04||(o>.07&&o<.09))wash(g,t,b,'#14151f',.16);
        g.save();g.beginPath();g.rect(103,9,46,38);g.clip();const ph=(T%5)/1.3;if(ph<1){const x=103-30+ph*90;g.globalAlpha=.3;for(let y=9;y<47;y++)R(g,Math.round(x-(y-9)*.7),y,4,1,'#fff');g.globalAlpha=1}g.restore();
        motes(g,T,10,20,100,2,62,'#e8f0ff',31,.5);
      }
    };
  };

  // ---- 2 STYLE: a minimal boutique corner
  SC[2]=(F,M,X,t,b)=>{
    R(F,-PAD,t,W+2*PAD,58-t,'#b8ae9e');for(let x=-PAD;x<W+PAD;x+=32)R(F,x,t,2,58-t,'#c3b9a9');
    R(M,14,40,32,3,'#6b6256');R(M,18,43,2,3,'#6b6256');R(M,40,43,2,3,'#6b6256');
    R(M,20,28,8,12,'#e7ebed');R(M,25,28,3,12,'#b9c4c9');R(M,22,24,4,4,'#2a2c33');R(M,23,21,2,3,'#2a2c33');R(M,22,32,4,3,'#c9d2d6');
    R(M,31,32,7,8,'#b98f5a');R(M,36,32,2,8,'#94703f');R(M,32,30,4,2,'#2a2c33');R(M,40,24,4,16,'#7f8f99');R(M,41,21,2,3,'#2a2c33');
    R(M,46,6,48,2,'#4a4a52');R(M,46,6,2,6,'#4a4a52');R(M,92,6,2,6,'#4a4a52');
    R(X,-PAD,58,W+2*PAD,12,'#a39a8a');R(X,-PAD,70,W+2*PAD,b-70,'#7d7568');R(X,-PAD,68,W+2*PAD,3,'#5f594f');for(let x=-PAD;x<W+PAD;x+=14)R(X,x,71,1,b-71,'#6f685c');
    R(X,97,3,44,64,'#3a3a40');R(X,100,6,38,58,'#c9d4d8');R(X,100,6,38,16,'#d6dfe2');
    return{
      par:[.8,1.4],
      b2(g,T){ // the garments on the rail sway a little
        [['#e8e0d0',0],['#2a2c33',1],['#6b6b5a',2],['#8a929e',3],['#29366f',4]].forEach(([c,i])=>{const x=52+i*9,d=sway(T,i,1);
          R(g,x,8,1,2,'#4a4a52');R(g,x-4+d,10,9,2,c);R(g,x-3+d,12,7,12,c);R(g,x-5+d,12,2,6,c);R(g,x+3+d,12,2,6,c);R(g,x-3+d*2,24,7,1,'#14151f1a')});
      },
      b3(g,T){ // soft warm light from a pendant lamp
        R(g,79,t,1,t<0?-t+3:3,'#4a4a52');R(g,74,2,12,3,'#4a4a52');R(g,75,5,10,1,'#ffd98a');
        const a=.07+.02*Math.sin(T*1.2);A(g,a,()=>{g.fillStyle='#ffd98a';g.beginPath();g.moveTo(75,5);g.lineTo(85,5);g.lineTo(118,66);g.lineTo(42,66);g.fill()});
        A(g,a*1.4,()=>{g.fillStyle='#ffd98a';g.beginPath();g.ellipse(80,69,38,4,0,0,7);g.fill()});
      },
      over(g,T,c){wash(g,t,b,'#ffcf8a',.05);motes(g,T,14,48,112,6,68,'#fff3d0',41,.6)}
    };
  };

  // ---- 3 RECHARGE: a dark room at night, a window with the city and stars, neon, a speaker
  SC[3]=(F,M,X,t,b)=>{
    bands(F,2,46,['#0e1030','#151a44','#1d2a5e','#29366f','#3b4a8a'],t);
    const r=rnd(8);for(let i=0;i<26;i++)P(F,-4+r()*34|0,3+r()*28|0,i%4?'#8c9bc2':'#f4f4f4');circ(F,19,11,3,'#f4f4f4');circ(F,21,10,3,'#14183f');
    const r2=rnd(21);[[3,14],[7,9],[11,18],[15,12],[19,20],[24,11]].forEach(([x,h],i)=>{R(M,x,46-h,5+(i%2),h,'#10142f');for(let k=0;k<h/3;k++)if(r2()>.35)P(M,x+1+(k%2)*2,48-h+k*3,r2()>.5?'#ffcd75':'#73eff7')});
    R(X,-PAD,t,W+2*PAD,56-t,'#1d2036');for(let x=-PAD;x<W+PAD;x+=24)R(X,x,t,1,56-t,'#20243d');
    X.save();X.globalCompositeOperation='destination-out';R(X,3,5,20,38,'#000');X.restore();
    R(X,1,3,24,2,'#2c2f45');R(X,1,43,24,3,'#2c2f45');R(X,1,3,2,43,'#2c2f45');R(X,23,3,2,43,'#2c2f45');R(X,1,23,24,2,'#2c2f45');R(X,12,3,2,43,'#2c2f45');R(X,0,45,26,3,'#566c86');
    R(X,-PAD,56,W+2*PAD,3,'#262a4a');R(X,-PAD,59,W+2*PAD,b-59,'#14162a');
    R(X,56,2,96,2,'#ff5fa2');R(X,57,2,94,1,'#ffd0e6');
    R(X,146,36,12,22,'#14151f');R(X,147,37,10,20,'#2c2f45');circ(X,152,42,2,'#14151f');circ(X,152,51,5,'#14151f');
    return{
      par:[1.2,1.8],
      b1(g,T){for(let i=0;i<7;i++)if(Math.sin(T*2+i*1.9)>.2)P(g,[5,9,14,20,22,16,7][i],[7,16,6,19,8,12,24][i],'#fff')},
      b2(g,T){if(((T*1.3)|0)&1)P(g,12,46-18-1,'#e70013')},
      b3(g,T){
        const a=.14+.04*Math.sin(T*1.7);A(g,a,()=>{R(g,50,6,100,46,'#3b2d8a')});A(g,a*.7,()=>R(g,56,4,96,5,'#ff5fa2'));A(g,a*.4,()=>R(g,56,9,96,5,'#ff5fa2'));
        const beat=((T*4)|0)&1;circ(g,152,51,beat?5:4,'#2c2f45');circ(g,152,51,2,beat?'#73eff7':'#566c86');circ(g,152,42,1,'#566c86');
      },
      over(g,T,c){motes(g,T,8,60,146,12,58,'#73eff7',55,.35)}
    };
  };

  // ---- 4 HIDDEN SPOTS: a warm coffee shop with a rainy window, steam, plants
  SC[4]=(F,M,X,t,b)=>{
    bands(F,5,43,['#8fd0f0','#a3daf4','#b9e4f8','#cdeefa'],t);
    [[7,12],[18,8],[31,15],[40,10]].forEach(([x,h],i)=>{R(M,15+x,43-h,5+i%3,h,'#7ba0b8')});
    R(M,38,26,5,17,'#5f8a78');circ(M,40,24,5,'#4e9a73');
    R(X,-PAD,t,W+2*PAD,46-t,'#d9c9a8');R(X,-PAD,46,W+2*PAD,20,'#7b5b47');for(let x=-PAD;x<W+PAD;x+=10)R(X,x,46,1,20,'#6a4d3b');R(X,-PAD,46,W+2*PAD,2,'#5b4334');
    R(X,-PAD,66,W+2*PAD,b-66,'#5b4334');R(X,-PAD,65,W+2*PAD,2,'#4a3426');for(let x=-PAD;x<W+PAD;x+=14)R(X,x,67,1,b-67,'#4a3426');
    X.save();X.globalCompositeOperation='destination-out';R(X,15,5,38,38,'#000');X.restore();
    R(X,12,2,44,3,'#5b4334');R(X,12,43,44,4,'#5b4334');R(X,12,2,3,45,'#5b4334');R(X,53,2,3,45,'#5b4334');R(X,33,5,2,38,'#5b4334');R(X,15,22,38,2,'#5b4334');R(X,10,47,48,3,'#7b5b47');
    [[80,12,ORG],[100,14,YEL],[122,12,ORG]].forEach(([x,w,c])=>{R(X,x+w/2|0,t,1,-t,'#14151f');R(X,x+(w>>1),0,1,2,'#14151f');for(let d=0;d<8;d++)R(X,x+1-(d>>2),d,w-2+(d>>1)*1+(d>>2),1,c)});
    txt(X,104,16,'CAFE','#ffcd75',2);
    R(X,104,32,34,2,'#5b4334');[[108,26,6],[114,27,5],[120,26,6]].forEach(([x,y,h])=>R(X,x,y,3,h,'#f4f4f4'));
    R(X,108,40,28,16,'#566c86');R(X,110,42,10,6,'#14151f');R(X,124,42,8,2,'#94b0c2');R(X,104,54,40,4,'#5b4334');
    R(X,100,46,8,8,'#a66f4a');R(X,102,40,4,6,'#38b764');R(X,99,42,4,4,'#4e9a73');R(X,106,41,4,5,'#4e9a73');
    return{
      par:[1.2,1.2],
      b1(g,T){[[9,4,0],[22,3,60]].forEach(([y,v,o])=>{const x=Math.round((o+T*v)%100)-20;R(g,x,y,14,4,'#fff');R(g,x+3,y-2,8,3,'#fff')})},
      b2(g,T){ // hanging plant and a floor plant sway
        R(g,5,t,1,-t+14,'#4a3426');[[-2,14,5],[3,16,6],[8,13,4]].forEach(([x,y,h],i)=>{const d=sway(T,i,1);R(g,x+2+d,y,3,h,'#4e9a73');R(g,x+d,y+2,2,h-2,'#38b764')});
        R(g,146,56,10,10,'#a66f4a');[[0,-12],[3,-16],[6,-11]].forEach(([x,y],i)=>{const d=sway(T,i+3,1);R(g,147+x+d,56+y,2,-y,'#38b764');R(g,145+x+d*2,52+y,6,3,'#4e9a73')});
      },
      b3(g,T){
        g.save();g.beginPath();g.rect(15,5,38,38);g.clip();
        for(let i=0;i<6;i++){const x=18+i*6,y=5+((T*(5+i%3*2)+i*13)%44);A(g,.6,()=>R(g,x,y,1,2,'#fff'));A(g,.25,()=>R(g,x,y-3,1,3,'#fff'))}
        for(let i=0;i<9;i++)A(g,.35,()=>P(g,16+(i*13%36),8+(i*7%32),'#fff'));g.restore();
        A(g,.08+.02*Math.sin(T*.9),()=>{g.fillStyle='#fff3b0';g.beginPath();g.moveTo(15,10);g.lineTo(53,10);g.lineTo(128,64);g.lineTo(84,64);g.fill()});
        [[80,12],[100,14],[122,12]].forEach(([x,w],i)=>A(g,.12+.03*Math.sin(T*1.3+i),()=>circ(g,x+w/2|0,10,9,'#ffd98a')));
      },
      over(g,T,c){
        const wisp=(x,y,k)=>{for(let i=0;i<4;i++){const u=((T*.8+i*.25)%1),yy=y-u*14,xx=x+Math.sin(T*2+i*2+k)*2;A(g,(1-u)*.7,()=>R(g,Math.round(xx),Math.round(yy),2,2,'#fff'))}};
        wisp(130,40,0);wisp(126,40,2);
        if(c.f>=2)c.f===3?wisp(68,38,1):wisp(76,45,1);else wisp(87,54,1);
        motes(g,T,12,45,125,8,66,'#fff3d0',61,.55);wash(g,t,b,'#ffcf8a',.05);
      }
    };
  };
  const ORG='#ef7d57',YEL='#ffcd75';

  // ---- 5 PHOTOGRAPHY: a golden-hour street with long shadows, a framed print, a viewfinder and the flash
  SC[5]=(F,M,X,t,b)=>{
    bands(F,-4,50,['#5d275d','#8d3a64','#b13e53','#ef7d57','#ffcd75','#ffe3a8'],t);
    A(F,.22,()=>circ(F,26,44,28,'#fff3b0'));circ(F,26,44,18,'#fff3b0');circ(F,26,44,13,'#fffbe0');
    const r=rnd(12);for(let x=-8;x<W+8;x+=10){const h=14+(r()*30|0);R(M,x,58-h,9,h,'#7a3a62');R(M,x+7,58-h,2,h,'#6a2f55');for(let k=0;k<h/5;k++)if(r()>.6)P(M,x+2+(k%2)*3,58-h+3+k*5,'#ffcd75')}
    R(X,-PAD,t,22,58-t,'#3b2a50');R(X,-PAD,58,W+2*PAD,8,'#4a3a5e');R(X,-PAD,66,W+2*PAD,b-66,'#2a2038');R(X,-PAD,65,W+2*PAD,2,'#6a5a7e');
    for(let x=-PAD;x<W+PAD;x+=18)R(X,x,80,9,2,'#ffcd75');
    R(X,86,t,W-86+PAD,58-t,'#c98b6b');R(X,86,t,3,58-t,'#a86a52');for(let y=0;y<58;y+=14)for(let x=140;x<W+PAD;x+=10){R(X,x,y+4,6,8,'#7a3a62');R(X,x+1,y+5,4,6,'#ffcd75')}
    R(X,92,2,44,56,'#4a3426');R(X,93,3,42,54,'#d9ae72');R(X,95,5,38,50,'#f4ead0');R(X,96,6,36,48,'#222638');
    R(X,17,16,2,42,'#1a1228');R(X,12,14,12,3,'#1a1228');R(X,13,17,10,1,'#ffd98a');
    A(X,.34,()=>{X.fillStyle='#1a1228';X.beginPath();X.moveTo(17,58);X.lineTo(20,58);X.lineTo(86,70);X.lineTo(80,72);X.fill();X.beginPath();X.moveTo(44,70);X.lineTo(56,70);X.lineTo(108,76);X.lineTo(100,79);X.fill();X.beginPath();X.moveTo(98,60);X.lineTo(108,60);X.lineTo(134,68);X.lineTo(104,68);X.fill()});
    return{
      par:[1.2,2.2],
      b1(g,T){[[10,3,0],[20,2,80]].forEach(([y,v,o])=>{const x=Math.round((o+T*v)%(W+80))-40;A(g,.6,()=>{R(g,x,y,40,2,'#ffb0a0');R(g,x+8,y+2,26,1,'#ffd0a8')})})},
      b2(g,T){for(let i=0;i<5;i++)if(Math.sin(T*1.5+i*2.3)>.4)P(g,[10,40,70,100,130][i]+2,[35,40,32,38,42][i],'#fff3b0')},
      over(g,T,c){
        wash(g,t,b,'#ff9d5c',.06);
        const x0=c.vx0+4,x1=c.vx1-5,y0=c.vy0+4,y1=c.vy1-5,L='#f4f4f4';
        [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]].forEach(([x,y,sx,sy])=>{R(g,sx>0?x:x-8,y,9,2,L);R(g,x,sy>0?y:y-8,2,9,L)});
        const cx=(x0+x1)/2|0,cy=(y0+y1)/2|0;A(g,.7,()=>{R(g,cx-5,cy,11,1,L);R(g,cx,cy-5,1,11,L)});A(g,.18,()=>{[1,2].forEach(k=>{R(g,x0+(x1-x0)*k/3|0,y0,1,y1-y0,L);R(g,x0,y0+(y1-y0)*k/3|0,x1-x0,1,L)})});
        if(((T*1.4)|0)&1)circ(g,x0+8,y0+8,2,'#e70013');
        if(c.f===3){wash(g,t,b,'#fff',.85);R(g,49,31,3,24,'#fff');R(g,38,42,25,3,'#fff')}else if(c.f===4)wash(g,t,b,'#fff',.35);
      }
    };
  };

  // ---- 6 TIISCHO: a studio with a mood-board wall, a clothes rack and a spotlight on the hoodie
  SC[6]=(F,M,X,t,b)=>{
    R(F,-PAD,t,W+2*PAD,62-t,'#2f3147');for(let x=-PAD;x<W+PAD;x+=16)R(F,x,t,1,62-t,'#34374f');
    R(X,4,0,152,40,'#4a3426');R(X,6,0,148,38,'#6b5b4a');const r=rnd(33);for(let i=0;i<120;i++)P(X,7+r()*146|0,1+r()*36|0,'#7d6a55');
    [26,66,106].forEach(x=>{R(X,x,2,30,30,'#4a3426');R(X,x+1,3,28,28,'#d9ae72');R(X,x+2,4,26,26,'#f4ead0');R(X,x+3,5,24,24,'#222638');P(X,x+2,2,'#e70013');P(X,x+27,2,'#ffcd75')});
    R(X,8,6,14,12,'#f4ead0');for(let i=0;i<4;i++)R(X,10,8+i*3,10-i%3*2,1,'#1a1c2c');R(X,58,32,6,5,'#f4ead0');
    R(X,138,6,14,14,'#f4ead0');R(X,141,9,8,8,'#b13e53');R(X,143,11,4,4,'#ffcd75');R(X,8,22,14,10,'#ffcd75');
    ['#1a1c2c','#27407d','#9a9486','#b13e53','#ffcd75','#f4f4f4'].forEach((c,i)=>{R(X,26+i*7,35,6,4,c)});
    R(X,-PAD,62,W+2*PAD,b-62,'#5a5a68');R(X,-PAD,60,W+2*PAD,3,'#3b3b4a');for(let x=-PAD;x<W+PAD;x+=12)R(X,x,63,1,b-63,'#4d4d5c');
    R(X,60,0,70,3,'#14151f');R(X,92,3,12,4,'#2c2f45');R(X,126,26,32,2,'#14151f');[130,154].forEach(x=>R(X,x,26,2,42,'#14151f'));[124,150].forEach(x=>R(X,x,66,10,2,'#14151f'));
    const cone=(g,T)=>{
        const a=.1+.02*Math.sin(T*1.1);A(g,a,()=>{g.fillStyle='#fff3d0';g.beginPath();g.moveTo(94,7);g.lineTo(102,7);g.lineTo(126,70);g.lineTo(70,70);g.fill()});
        A(g,a*.8,()=>{g.fillStyle='#fff3d0';g.beginPath();g.moveTo(96,7);g.lineTo(100,7);g.lineTo(112,70);g.lineTo(84,70);g.fill()});
        A(g,.2,()=>{g.fillStyle='#fff3d0';g.beginPath();g.ellipse(98,73,30,4,0,0,7);g.fill()});
      };
    return{
      par:[.8,1.4],
      b3(g,T){[['#14151f',0],['#e8e0d0',1],['#6b6b5a',2]].forEach(([c,i])=>{const x=137+i*7,d=sway(T,i,1);R(g,x,24,1,3,'#14151f');R(g,x-3+d,27,7,2,c);R(g,x-3+d,29,7,16,c);R(g,x-5+d,29,2,8,c);R(g,x+4+d,29,2,8,c)});cone(g,T)},
      over(g,T,c){
        if(c.img){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.2;g.drawImage(c.img,c.f*W+72,38,52,47,72,26,52,47);g.restore()} // light on the hoodie
        motes(g,T,14,76,122,8,70,'#fff3d0',71,.6);
      }
    };
  };

  window.cutBg={PAD,
    build(i,LH,off){
      const f=SC[i];if(!f)return null;
      const mk=()=>{const c=document.createElement('canvas');c.width=W+2*PAD;c.height=LH;const q=c.getContext('2d');q.translate(PAD,off);return q};
      const F=mk(),M=mk(),X=mk(),o=f(F,M,X,-off-2,LH-off+2);
      return{far:F.canvas,mid:M.canvas,fix:X.canvas,par:[1,2],b1:()=>{},b2:()=>{},b3:()=>{},over:()=>{},...o};
    }
  };
})();
