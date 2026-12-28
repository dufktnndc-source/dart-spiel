// Karriere: die zehn Spielorte. Jeder Ort ist eine Zeichnung (SVG) um die Scheibe herum, dazu die Farben der Tafeln.
// Drei Ebenen: Hintergrund, bewegte Teile, Rahmen. Sie liegen hinter der App und werden beim Zählen nicht neu gezeichnet.
(function (root) {
// Zeichenfläche 1180 x 820, Mitte der Scheibe CX/CY, Scheibe bis R, Rahmen bis RR
const W=1180,H=820,CX=822,CY=412,R=284,RR=322,V='<!--vorn-->';
let mini=false,lebt=false; // mini = hochkant oder kleines Gerät, lebt = bewegte Teile liegen in eigener Ebene
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const N=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const pt=(r,d,x=CX,y=CY)=>[+(x+r*Math.sin(d*Math.PI/180)).toFixed(1),+(y-r*Math.cos(d*Math.PI/180)).toFixed(1)];
const lg=(id,st,x2=0,y2=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${st.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!==undefined?` stop-opacity="${a}"`:''}/>`).join('')}</linearGradient>`;
const rg=(id,st,cx=.5,cy=.5,r=.5)=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${st.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!==undefined?` stop-opacity="${a}"`:''}/>`).join('')}</radialGradient>`;
const rect=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const circ=(x,y,r,f,o='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
const P=(d,f,o='')=>`<path d="${d}" fill="${f}" ${o}/>`;
const L=(d,c,w,o='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const glow=(id,x,y,r,c,a=.6)=>`<defs>${rg(id,[[0,c,a],[.45,c,a*.35],[1,c,0]])}</defs>${circ(x,y,r,`url(#${id})`)}`;
const schatten=(o=.45,dy=14)=>`<defs>${rg('sh',[[0,'#000',o],[.86,'#000',o],[1,'#000',0]])}</defs>${circ(CX,CY+dy,RR+34,'url(#sh)')}`;
const ring=(a,b,f,o='')=>`<circle cx="${CX}" cy="${CY}" r="${(a+b)/2}" fill="none" stroke="${f}" stroke-width="${b-a}" ${o}/>`;
// Publikum von hinten, als Streifen für den unteren Rand
const crowd=(n,c,seed,s=1,up=.22)=>{const z=rnd(seed),b=[];for(let i=0;i<n;i++){const x=(i+.5)*W/n+(z()-.5)*26,h=62+(z()-.5)*22,r=(17+z()*5)*s,a=z();b.push(`<g class="v${i%3}">`+circ(x.toFixed(0),h.toFixed(0),r.toFixed(1),c)+P(`M${(x-34*s).toFixed(0)} 180Q${(x-36*s).toFixed(0)} ${(h+r*1.05).toFixed(0)} ${x.toFixed(0)} ${(h+r*.95).toFixed(0)}T${(x+34*s).toFixed(0)} 180Z`,c)+(a<up?L(`M${(x+24*s).toFixed(0)} ${(h+44*s).toFixed(0)}L${(x+(26+a*30)*s).toFixed(0)} ${(h-32*s).toFixed(0)}`,c,11*s)+(a<up/2?L(`M${(x-24*s).toFixed(0)} ${(h+44*s).toFixed(0)}L${(x-32*s).toFixed(0)} ${(h-30*s).toFixed(0)}`,c,11*s):''):'')+'</g>')}return b.join('')};
const strahl=()=>`<defs>${lg('be',[[0,'#fff3b8',.75],[1,'#fff3b8',0]],1,0)}${lg('bl',[[0,'#fff3b8',0],[1,'#fff3b8',.6]],1,0)}</defs>${P('M508 142L1240-60V330Z','url(#be)')}${P('M476 142L-40 20V262Z','url(#bl)')}`;
const flamme=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${P('M0-70C22-40 34-24 30 0 27 20 12 28 0 28S-27 20-30 0C-32-18-16-26-14-44-6-38-2-50 0-70z','#ff7a1f')}${P('M2-40C16-20 20-8 17 6 14 18 8 22 0 22S-16 16-17 4C-18-8-6-12 2-40z','#ffc23a')}${P('M0-12c8 12 10 18 7 24-3 7-11 7-14 0-3-7 4-12 7-24z','#fff2b0')}</g>`;
const fackel=(x,y)=>glow('f'+x,x,y,170,'#ff9a3a',.75)+P(`M${x-13} ${y+16}h26l-7 84h-12z`,'#3b2a20')+rect(x-17,y+12,34,10,'#8a8178','rx="3"')+flamme(x,y-8,.9);
const ORT={};
const glas=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${P('M-17-52h34l-3 52h-28z','#e59a24')}${P('M-17-52h10l2 52h-9z','#ffd070','opacity=".6"')}<ellipse cx="-9" cy="-54" rx="11" ry="9" fill="#fff6e2"/><ellipse cx="7" cy="-56" rx="13" ry="10" fill="#fff6e2"/>${L('M17-42q15 0 15 15t-17 15','#f2c98a',5)}</g>`;
const flasche=(x,y,h,c,e)=>P(`M${x-10} ${y}v${-h*.62}q0-8 6-13v${-h*.25}h8v${h*.25}q6 5 6 13v${h*.62}z`,c)+rect(x-10,y-h*.45,20,h*.24,e)+rect(x-7,y-h*.6,3,h*.5,'#fff','opacity=".25"');
ORT.bar=()=>{const z=rnd(5);return `<defs>${lg('w',[[0,'#5a3420'],[1,'#3a2013']])}${rg('lk',[[0,'#ffcf7a',.55],[.5,'#ffad4a',.2],[1,'#ff9a3a',0]])}${lg('hz',[[0,'#8f5a33'],[.5,'#6b3e21'],[1,'#4a2914']])}</defs>
${N(15,i=>rect(i*80,-60,79,H+60,i%3===0?'#4c2b19':i%3===1?'#553220':'#472716')+rect(i*80+79,-60,3,H+60,'#21110a')+N(4,k=>L(`M${i*80+12+k*17} ${z()*200}q${6*z()} 90 0 ${180+z()*200}t2 ${240}`,'#2e190e',2,'opacity=".35"')))}
<rect width="${W}" height="${H}" fill="url(#lk)" opacity=".25"/>
${circ(CX,CY-40,560,'url(#lk)')}
${L('M0 26Q150 72 300 34T600 34 900 34 1180 26','#1b0e08',3)}${N(13,i=>{const x=30+i*92,y=[40,54,52,38,38,50,46,38,40,50,46,36,34][i];return circ(x,y+12,26,'#ffc45a','opacity=".22"')+rect(x-4,y-2,8,8,'#1b0e08')+circ(x,y+13,8,'#ffe3a0')})}
${P(`M0 700h${W}v120H0z`,'#2b170d')}${rect(0,690,W,26,'url(#hz)')}${rect(0,690,W,5,'#c78a52','opacity=".7"')}${N(8,i=>rect(20+i*150,738,126,90,'none','rx="6" stroke="#4a2914" stroke-width="5"'))}
${flasche(1010+70,690,112,'#2f6b3c','#ecd9a8')}${flasche(1112,690,96,'#7a3a16','#d6462f')}${flasche(1146,690,118,'#1f4d5c','#f0e2bd')}${glas(1034,690,1)}${glas(486,690,1.05)}${glas(534,690,.9)}
${V}<g transform="translate(486 118)">${rect(0,0,82,104,'#2a160c','rx="4"')}${rect(7,7,68,90,'#e8d6ae')}${circ(41,46,24,'#1c1712')}${circ(41,46,18,'#c33a2c')}${circ(41,46,12,'#e8d6ae')}${circ(41,46,5,'#1d7a4a')}${rect(18,80,46,5,'#6b3e21')}</g>
<g class="o-bar" transform="translate(1064 112)">${rect(0,0,94,66,'#1d110b','rx="8"')}${rect(5,5,84,56,'none','rx="6" stroke="#ff5a4a" stroke-width="3"')}${rect(5,5,84,56,'none','rx="6" stroke="#ff8a6e" stroke-width="9" opacity=".25"')}<text x="47" y="44" font-family="Outfit,sans-serif" font-weight="600" font-size="30" text-anchor="middle" fill="#ffd9b0">BAR</text></g>${schatten(.55)}${ring(R-2,RR,'url(#hz)')}${ring(RR-5,RR,'#2a150a')}${ring(R,R+5,'#24120a')}${N(12,i=>{const [x,y]=pt((R+RR)/2,i*30+15);return circ(x,y,5,'#d9a441')+circ(x-1.5,y-1.5,2,'#fff0c0')})}`};
ORT.liga=()=>`<defs>${lg('w',[[0,'#38775b'],[1,'#22513d']])}${lg('hz',[[0,'#c79055'],[1,'#8f5d30']])}${rg('n',[[0,'#f4fff4',.42],[.6,'#e9ffe9',.1],[1,'#fff',0]])}</defs>
${rect(0,-60,W,H+60,'url(#w)')}${N(24,i=>rect(i*50,-60,24,H+60,'#fff','opacity=".035"'))}
${circ(CX,40,640,'url(#n)')}${[[560,250],[850,250],[90,250]].map(([x,w])=>rect(x,0,w,9,'#dfe8e0')+rect(x+8,9,w-16,9,'#fff','rx="4"')).join('')}
${L('M0 66Q148 128 296 74T592 74 888 74 1180 64','#f2ead2',3)}${N(30,i=>{const x=8+i*40,t=(x%296)/296,y=68+Math.sin(t*Math.PI)*24;return P(`M${x} ${y}h30l-15 34z`,['#f2c335','#d9412f','#f7f1de','#2f7fc1'][i%4])})}
${rect(0,640,W,180,'url(#hz)')}${rect(0,630,W,14,'#6b4320')}${N(20,i=>rect(i*62,644,3,180,'#7a4d26','opacity=".6"'))}
<g transform="translate(${mini?-300:478} 540)">${rect(-28,86,56,12,'#6b4320','rx="3"')}<g transform="translate(0 86) scale(1.25)">${P('M-14-46h28q0 26-10 29v8h7v9h-22v-9h7v-8q-10-3-10-29z','#e6b740')}${P('M-9-44h6q0 18 4 24-9-4-10-24z','#fff3b8','opacity=".8"')}${L('M-14-40q-9 0-7 9t10 8M14-40q9 0 7 9t-10 8','#c8922a',3)}</g></g>
${[[486,790],[560,800],[1090,798],[1150,788]].map(([x,y])=>P(`M${x-32} ${y-62}h64v9h-64zM${x-27} ${y-53}h9v90h-9zM${x+18} ${y-53}h9v90h-9zM${x-27} ${y-18}h54v7h-54z`,'#4d2f16')).join('')}
${V}${schatten(.4)}<rect x="${CX-RR+8}" y="${CY-RR+8}" width="${2*RR-16}" height="${2*RR-16}" rx="70" fill="#0f3a28"/><rect x="${CX-RR+17}" y="${CY-RR+17}" width="${2*RR-34}" height="${2*RR-34}" rx="62" fill="#1c7a4c"/><rect x="${CX-RR+24}" y="${CY-RR+24}" width="${2*RR-48}" height="${2*RR-48}" rx="56" fill="none" stroke="#f2ead2" stroke-width="2.500" stroke-dasharray="10 8" opacity=".7"/>${[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>circ(CX+a*262,CY+b*262,8,'#e6b740')).join('')}${ring(R-2,R+9,'#0b2a1d')}`;
const tafel=(x,y,r,n)=>`<g>${rect(x-r*1.35,y-r*1.35,r*2.7,r*3.3,'#e9eef2','rx="8"')}${rect(x-r*1.35,y-r*1.35,r*2.7,r*.42,'#ff8b1f','rx="6"')}${circ(x,y+r*.12,r*1.05,'#15181d')}${N(20,i=>{const a=i*18-9,b=a+18,q=(u,v,f)=>P(`M${pt(r*v,a,x,y+r*.12)}L${pt(r*v,b,x,y+r*.12)}L${pt(r*u,b,x,y+r*.12)}L${pt(r*u,a,x,y+r*.12)}Z`,f);return q(0,.84,i%2?'#ecdcb5':'#17181f')+q(.78,.86,i%2?'#1f8a55':'#cf2f36')+q(.48,.55,i%2?'#1f8a55':'#cf2f36')})}${circ(x,y+r*.12,r*.08,'#cf2f36')}<text x="${x}" y="${y+r*1.72}" font-family="Outfit,sans-serif" font-weight="600" font-size="${r*.5}" text-anchor="middle" fill="#28323c">${n}</text></g>`;
ORT.quali=()=>`<defs>${lg('w',[[0,'#5d7180'],[.6,'#8a9ca8'],[1,'#a7b5be']])}${lg('b',[[0,'#7b8a94'],[1,'#4b5863']])}${rg('n',[[0,'#fff',.5],[.6,'#fff',.12],[1,'#fff',0]])}</defs>
${rect(0,-60,W,H+60,'url(#w)')}${P(`M0-60h${W}v134H0z`,'#2c3843')}${L(`M0 74h${W}M0 18h${W}`,'#1c252e',7)}${N(16,i=>L(`M${i*80} 18l40 56 40-56`,'#1c252e',5))}
${N(6,i=>{const x=70+i*210;return P(`M${x-26} 60h52l10 22h-72z`,'#1c252e')+rect(x-32,82,64,6,'#fff')+P(`M${x-32} 88h64l110 560h-284z`,'#fff','opacity=".07"')})}
${circ(CX,CY-60,560,'url(#n)')}${rect(0,650,W,170,'url(#b)')}${rect(0,642,W,10,'#3b4751')}${N(15,i=>P(`M${590+(i-7)*70} 652L${590+(i-7)*190} 820h10L${590+(i-7)*70+4} 652z`,'#ff8b1f','opacity=".5"'))}
${V}${tafel(478,196,46,4)}${tafel(478,372,46,5)}${tafel(478,548,46,6)}${tafel(1166,196,46,8)}${tafel(1166,372,46,9)}${tafel(1166,548,46,10)}
${schatten(.4)}${rect(CX-RR-4,92,2*(RR+4),690,'#eef2f5','rx="26"')}${rect(CX-RR-4,92,2*(RR+4),690,'none','rx="26" stroke="#c3ccd3" stroke-width="4"')}${P(`M${CX-RR-4} 700h${2*(RR+4)}v56q0 26-26 26H${CX-RR+22}q-26 0-26-26z`,'#ff8b1f')}${ring(R-2,R+20,'#1c252e')}${ring(R+14,R+20,'#3b4751')}`;
ORT.nebel=()=>{const z=rnd(9);const kran=(x,s,c)=>`<g transform="translate(${x} 690) scale(${s})" stroke="${c}" stroke-width="9" fill="none" stroke-linejoin="round"><path d="M-40 0L-26-250M40 0L26-250M-30-120h60M-34-60h68M-30-120L34-60M30-120L-34-60M-26-250h52M-60-250H190M0-250v-70L190-250M0-320L-60-250M150-250v90"/><path d="M136-160h28v26h-28z" fill="${c}"/></g>`;return `<defs>${lg('w',[[0,'#0c2436'],[.5,'#1f4a5c'],[.82,'#4d7f88'],[1,'#7ca3a4']])}${lg('wa',[[0,'#2c5a68'],[1,'#0b2230']])}${lg('fo',[[0,'#d8ecec',0],[.5,'#d8ecec',.42],[1,'#d8ecec',0]])}</defs>
${rect(0,-60,W,H+60,'url(#w)')}${N(46,()=>circ((z()*W).toFixed(0),(z()*260).toFixed(0),(.8+z()*1.5).toFixed(1),'#fff','opacity=".6"'))}${glow('mo',1078,150,120,'#eaf6ff',.5)}${circ(1078,150,30,'#f1f8fb')}${circ(1070,144,6,'#c9dde4')}${circ(1088,158,8,'#c9dde4')}${circ(1084,136,4,'#c9dde4')}
${kran(150,.95,'#17394a')}${kran(980,1.15,'#17394a')}${kran(620,.8,'#1f4a5c')}
${lebt?'':strahl()}
${rect(0,560,W,120,'url(#fo)')}
${N(13,i=>rect(560+i*50+(i%3)*4,618-((i*7)%4)*28,46,84+((i*7)%4)*28,['#8d3b30','#2b6a78','#a9762c','#3b5a45'][i%4])+N(5,k=>rect(566+i*50+(i%3)*4+k*8,622-((i*7)%4)*28,3,80+((i*7)%4)*28,'#000','opacity=".18"')))}
${rect(0,690,W,130,'url(#wa)')}${N(26,i=>L(`M${(z()*W).toFixed(0)} ${(704+z()*108).toFixed(0)}q14-7 28 0t28 0`,'#a8d0d2',3,'opacity=".35"'))}
<g transform="translate(${mini?13:0} 0)">${P('M438 720q30-34 60-28t52 28q14 6 22 22H420q4-16 18-22z','#1a2f38')}${P('M464 706L474 176h36L522 706z','#f3efe6')}${[0,1,2,3].map(k=>{const a=214+k*128,b=a+62,f=y=>10*(1-(y-176)/530)*-1;const l=y=>464+10*(706-y)/530,r=y=>522-12*(706-y)/530;return P(`M${l(a)} ${a}H${r(a)}L${r(b)} ${b}H${l(b)}Z`,'#d2392c')}).join('')}${P('M500 176h10l12 530h-20z','#000','opacity=".18"')}${rect(462,166,60,11,'#22333c','rx="3"')}${rect(476,122,32,45,'#fff3b8')}${L('M476 122v45M492 122v45M508 122v45','#22333c',4)}${P('M468 123q24-40 48 0z','#d2392c')}${circ(492,99,5,'#22333c')}${glow('lt',492,142,90,'#fff0a6',.9)}</g>
${V}${L(`M${CX} -10V${CY-RR+10}M${CX-120} ${CY-RR+36}L${CX} 34L${CX+120} ${CY-RR+36}`,'#10242f',7)}${circ(CX,34,11,'#e0a42a')}
${schatten(.45)}${ring(R-2,RR,'#f3efe6')}${[45,135,225,315].map(a=>{const q=(r,d)=>pt(r,d);return P(`M${q(RR,a-17)}A${RR} ${RR} 0 0 1 ${q(RR,a+17)}L${q(R-2,a+17)}A${R-2} ${R-2} 0 0 0 ${q(R-2,a-17)}Z`,'#d2392c')}).join('')}${ring(RR-7,RR,'#000','opacity=".14"')}${ring(R-2,R+6,'#10242f')}${[0,90,180,270].map(a=>{const [x,y]=pt(RR-2,a);return circ(x,y,9,'#d8b98a')+circ(x,y,4,'#8d6b3c')}).join('')}
${rect(420,600,W,150,'url(#fo)','opacity=".8"')}`};
ORT.tulpe=()=>{const z=rnd(3);const tu=(x,y,s,c,d)=>`<g transform="translate(${x} ${y}) scale(${s})">${L('M0 0C-3 40 3 70 0 120','#3c8a4a',7)}${P('M0 96C-34 80-40 40-34 14-12 34 0 60 0 96zM0 104C30 90 38 54 36 30 14 46 2 70 0 104z','#4fa85c')}${P('M-26-52C-20-44-16-40-13-38-10-50-4-60 0-66 4-60 10-50 13-38 16-40 20-44 26-52 32-20 26 6 0 6S-32-20-26-52z',c)}${P('M0-66C10-50 14-20 0 6-14-20-10-50 0-66z',d)}</g>`;
const flu=a=>`<g transform="rotate(${a} ${CX} ${CY})">${rect(CX-7,CY-575,14,575,'#6b3a24')}${rect(CX+7,CY-560,74,250,'#fff3dc','opacity=".92"')}${N(8,i=>rect(CX+7,CY-560+i*35,74,4,'#6b3a24'))}${rect(CX+30,CY-560,3,250,'#6b3a24')}${rect(CX+54,CY-560,3,250,'#6b3a24')}${rect(CX+78,CY-560,5,250,'#6b3a24')}</g>`;
return `<defs>${lg('w',[[0,'#5b2a6b'],[.35,'#c9467a'],[.62,'#ff8a5c'],[.82,'#ffd07a']])}${lg('mu',[[0,'#7a4230'],[1,'#4c2620']],1,0)}</defs>${rect(0,-60,W,H+60,'url(#w)')}
${glow('so',590,560,330,'#fff0b0',.9)}${circ(590,560,58,'#fff3c4')}${[[120,130,1],[330,90,.7],[1010,150,.8],[640,70,.6]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#ffd2c0" opacity=".45"><rect x="-90" y="-8" width="180" height="18" rx="9"/><rect x="-50" y="-26" width="120" height="20" rx="10"/><rect x="-20" y="8" width="150" height="16" rx="8"/></g>`).join('')}
${P(`M0 600Q300 570 600 596T${W} 590V${H}H0Z`,'#4d7d4b')}${[[60,.5],[230,.36],[1130,.42]].map(([x,s])=>`<g transform="translate(${x} 596) scale(${s})" fill="#7a3550"><path d="M-30 0L-20-120h40L30 0z"/><path d="M-22-120Q0-152 22-120z"/><path d="M-4-190h8v150h-8zM-78-118h156v8H-78z" transform="rotate(28 0 -116)"/></g>`).join('')}
${N(9,i=>{const c=['#e8334f','#ffcf3f','#ff7fb0','#fff3e6','#8f3fb5'][i%5],a=(i-4)*130,b=(i-3)*130;return P(`M${640+a*.42} 612L${640+a*2} ${H}H${640+b*2-60}L${640+b*.42-16} 612Z`,c,'opacity=".9"')})}${rect(0,604,W,12,'#3e6b3e')}
${V}${P(`M${CX-150} ${CY-120}L${CX-215} 770H${CX+215}L${CX+150} ${CY-120}Z`,'url(#mu)')}
<g opacity=".97">${[42,132,222,312].map(flu).join('')}</g>
${schatten(.42)}${ring(R-2,RR,'#fff3dc')}${N(28,i=>{const [x,y]=pt((R+RR)/2+1,i*360/28);return `<g transform="translate(${x} ${y}) rotate(${i*360/28})">${P('M-10 2C-12-8-8-12-5-9-3-13 3-13 5-9 8-12 12-8 10 2 7 11-7 11-10 2z',i%2?'#e8334f':'#f09a2c')}</g>`})}${ring(RR-5,RR,'#6b3a24')}${ring(R-3,R+6,'#6b3a24')}
${tu(476,716,1.15,'#e8334f','#ff6a7e')}${tu(536,752,.95,'#ffcf3f','#ffe68f')}${tu(590,776,.8,'#ff7fb0','#ffb0d0')}${tu(1150,712,1.15,'#ffcf3f','#ffe68f')}${tu(1092,750,.95,'#e8334f','#ff6a7e')}${tu(1036,778,.8,'#fff3e6','#ffffff')}`};
ORT.hoch=()=>{const z=rnd(21);const schwert=a=>`<g transform="translate(${CX} ${CY}) rotate(${a})">${P('M-13-330L0-470 13-330V330h-26z','#c9d0d6')}${P('M0-470L13-330V330H0z','#8f99a3')}${P('M-62 344Q0 334 62 344L62 362Q0 352-62 362z','#c79a3a')}${circ(-62,353,11,'#e2b955')}${circ(62,353,11,'#e2b955')}${rect(-9,360,18,66,'#5a2f22','rx="5"')}${N(5,i=>rect(-10,368+i*12,20,4,'#c79a3a'))}${circ(0,434,15,'#e2b955')}</g>`;
const tar=(x,y,w,h)=>`<g><clipPath id="t${x}"><path d="M${x} ${y}h${w}v${h}l${-w/2} -26l${-w/2} 26z"/></clipPath><g clip-path="url(#t${x})">${rect(x,y,w,h,'#7d1f2b')}${N(Math.ceil(w/34),i=>rect(x+i*34,y,16,h,'#173f35','opacity=".75"')+rect(x+i*34+24,y,2.5,h,'#f0c44a','opacity=".8"'))}${N(Math.ceil(h/34),i=>rect(x,y+i*34,w,16,'#173f35','opacity=".6"')+rect(x,y+i*34+24,w,2.5,'#f0c44a','opacity=".7"'))}</g>${rect(x-8,y-8,w+16,10,'#c79a3a','rx="4"')}</g>`;
return `<defs>${rg('v',[[0,'#000',0],[.6,'#000',.1],[1,'#000',.6]],.6,.5,.75)}${lg('hz',[[0,'#7a4a2b'],[1,'#4a2a18']])}</defs>${rect(0,-60,W,H+60,'#4b4743')}${N(17,r=>N(14,i=>{const x=i*92-(r%2?46:0),c=['#6d6760','#635d57','#78716a','#5a554f','#6a625a'][Math.floor(z()*5)];return rect(x+2,r*50+2,88,46,c,'rx="6"')+rect(x+7,r*50+5,76,4,'#fff','opacity=".07" rx="2"')}))}
<rect width="${W}" height="${H}" fill="url(#v)"/>${rect(0,-60,W,86,'#3a2417')}${rect(0,24,W,6,'#23150d')}${N(6,i=>rect(60+i*210,0,34,58,'#3a2417')+rect(60+i*210,54,34,6,'#23150d'))}
${tar(452,64,92,250)}${tar(1106,64,92,250)}
${P(`M${CX-250} 820V726q0-24 24-24h452q24 0 24 24v94z`,'#8a8178')}${P(`M${CX-216} 820V742q0-14 14-14h404q14 0 14 14v78z`,'#160d0a')}${glow('ka',CX,800,330,'#ff7a1f',.85)}${rect(CX-270,692,540,20,'#a39a90','rx="4"')}
${flamme(CX-130,800,1)}${flamme(CX-66,790,1.35)}${flamme(CX+6,794,1.2)}${flamme(CX+70,788,1.4)}${flamme(CX+136,800,1)}${L(`M${CX-170} 818L${CX+60} 804M${CX+170} 818L${CX-60} 806`,'#4a2a18',16)}
${fackel(490,520)}${fackel(1156,520)}
${V}${schwert(41)}${schwert(-41)}
${schatten(.5)}${ring(R-2,RR,'url(#hz)')}${ring(RR-8,RR,'#c79a3a')}${ring(RR-3,RR,'#7f5c1c')}${ring(R-2,R+8,'#c79a3a')}${N(24,i=>{const [x,y]=pt((R+RR)/2,i*15);return circ(x,y,6.5,'#b9b0a4')+circ(x-2,y-2,2.4,'#fff')})}`};
// Hinter Tor 3: nur ein Lichtkegel
ORT.still=()=>`<defs>${rg('sp',[[0,'#fff3dc',.2],[.5,'#fff3dc',.06],[1,'#fff3dc',0]])}${lg('sk',[[0,'#fff3dc',.13],[1,'#fff3dc',0]])}${lg('sr',[[0,'#d8d2c6'],[.5,'#3a3937'],[1,'#141414']])}</defs>
${rect(-400,-400,2400,1800,'#050506')}${circ(CX,CY-20,640,'url(#sp)')}${P(`M${CX-30} -60L${CX-400} 780H${CX+400}L${CX+30} -60z`,'url(#sk)')}<ellipse cx="${CX}" cy="782" rx="330" ry="26" fill="#fff3dc" opacity=".05"/>
${V}${schatten(.8)}${ring(R-2,R+6,'#0c0c0d')}${ring(R+6,R+7.5,'url(#sr)')}`;
ORT.krone=()=>{const falten=(x,w,n,d)=>N(n,i=>P(`M${x+i*w} 0h${w}q${d*18} 380 ${d*4} 760h${-w}q${d*18}-380 ${-d*4}-760z`,i%2?'#a3152a':'#7d0d20')+P(`M${x+i*w+w*.3} 0h${w*.22}q${d*18} 380 ${d*4} 760h${-w*.22}q${d*18}-380 ${-d*4}-760z`,'#e0455a','opacity=".35"'));
const luster=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${L('M0-190V-46','#e9b949',4)}${L('M0-46C-10-10-60-6-74-26M0-46C10-10 60-6 74-26M0-40C-4 0-36 2-42-16M0-40C4 0 36 2 42-16','#e9b949',5)}${P('M-10-52h20l6 40-16 26-16-26z','#e9b949')}${[-74,-42,0,42,74].map(a=>circ(a,a===0?-64:Math.abs(a)>50?-42:-32,18,'#ffe9a8','opacity=".35"')+P(`M${a} ${(a===0?-64:Math.abs(a)>50?-42:-32)-13}q8 12 0 18q-8-6 0-18z`,'#fff4cf')).join('')}${[-60,-30,0,30,60].map((a,i)=>P(`M${a} ${[0,8,18,8,0][i]}l5 10-5 12-5-12z`,'#dff1ff')).join('')}</g>`;
return `<defs>${lg('g',[[0,'#fff0b8'],[.35,'#e9b949'],[.7,'#a86f1c'],[1,'#f6d27a']],1,1)}${rg('n',[[0,'#ffdf9a',.6],[.55,'#ffb85a',.18],[1,'#ff9a3a',0]])}${lg('bo',[[0,'#a8622f'],[1,'#5a2c14']])}</defs>${rect(0,-60,W,H+60,'#3b0a16')}
${[150,320,490].map((y,r)=>rect(380,y+60,800,54,'#5a1420')+rect(380,y+56,800,8,'url(#g)')+N(11,i=>P(`M${392+i*74} ${y+58}v-66q29-34 58 0v66z`,'#1f060d')+P(`M${392+i*74} ${y+58}v-66q29-34 58 0v66`,'none','stroke="#c78f36" stroke-width="4"')+circ(408+i*74,y+42,10,'#0f0306')+circ(434+i*74,y+44,10,'#0f0306')+circ(421+i*74,y+90,5,'#ffe9a8'))).join('')}
${circ(CX,CY-60,600,'url(#n)')}${P(`M0 700h${W}v120H0z`,'url(#bo)')}${rect(0,694,W,8,'url(#g)')}${N(18,i=>L(`M${590+(i-9)*66} 702L${590+(i-9)*130} 820`,'#3f1d0c',2,'opacity=".6"'))}
${falten(-40,34,6,1)}${falten(430,20,3,1)}${falten(1122,22,3,-1)}
${rect(0,-60,W,62,'#8f1125')}${N(9,i=>P(`M${i*140-30} -10h150q-6 82-75 92t-75-92z`,i%2?'#8f1125':'#a3152a')+L(`M${i*140-30} 0q6 78 75 82t75-82`,'#e9b949',6)+circ(i*140+45,88,8,'#e9b949')+P(`M${i*140+39} 94h12l4 24h-20z`,'#e9b949'))}
${luster(505,214,.85)}${luster(1128,214,.85)}
${N(7,i=>{const x=500+i*108;return P(`M${x-24} 806q24-34 48 0z`,'#e9b949')+glow('r'+i,x,786,70,'#ffe6a0',.55)})}
${V}${schatten(.5)}${ring(R-2,RR,'url(#g)')}${ring(RR-4,RR,'#7f5214')}${ring(R-2,R+5,'#7f5214')}${N(36,i=>{const [x,y]=pt((R+RR)/2,i*10);return circ(x,y,i%3?5:8,i%3?'#fff3c8':i%2?'#c51f3a':'#1f8f6a')+(i%3?'':circ(x-2,y-2,2.5,'#fff'))})}
<g transform="translate(${CX} ${CY-RR+6}) scale(${mini?.72:.62})">${P('M-66 0L-84-62-42-34-24-78 0-40 24-78 42-34 84-62 66 0z','url(#g)','stroke="#7f5214" stroke-width="3" stroke-linejoin="round"')}${rect(-68,-6,136,20,'url(#g)','rx="6" stroke="#7f5214" stroke-width="3"')}${[[-84,-64],[-24,-80],[24,-80],[84,-64]].map(([x,y])=>circ(x,y,7,'#fff3c8')).join('')}${circ(0,4,8,'#c51f3a')}${circ(-34,4,6,'#1f8f6a')}${circ(34,4,6,'#1f8f6a')}</g>`};
ORT.iberia=()=>{const bogen=(y,h,w,c,d,n)=>N(n,i=>P(`M${i*w+w*.17} ${y+h}v${-h*.55}a${w*.33} ${w*.33} 0 0 1 ${w*.66} 0v${h*.55}z`,d)+L(`M${i*w+w*.17} ${y+h}v${-h*.55}a${w*.33} ${w*.33} 0 0 1 ${w*.66} 0v${h*.55}`,c,6));
const baum=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${P('M-38 40h76l-10 60h-56z','#c4552a')}${rect(-44,32,88,14,'#e07a45','rx="4"')}${rect(-6,-30,12,66,'#6b3f22')}${circ(0,-70,58,'#2f7d43')}${circ(-34,-48,36,'#2f7d43')}${circ(36,-50,36,'#286c3a')}${circ(-12,-92,30,'#46984f')}${[[-34,-58],[-6,-38],[24,-64],[-14,-96],[30,-98],[44,-40],[4,-72]].map(([a,b])=>circ(a,b,10,'#ff9a1f')+circ(a-3,b-3,3,'#ffd78a')).join('')}</g>`;
return `<defs>${lg('w',[[0,'#2fa7c4'],[.4,'#8fd3c8'],[.7,'#ffe2a0']])}${lg('m',[[0,'#e8a552'],[1,'#c9742f']])}</defs>${rect(0,-60,W,H+60,'url(#w)')}
<g opacity=".75">${N(24,i=>{const a=i*15;return P(`M${CX} ${CY}L${pt(1100,a-3.6)}L${pt(1100,a+3.6)}Z`,'#ffe9a8','opacity=".55"')})}</g>
${rect(0,250,W,190,'url(#m)')}${rect(0,242,W,14,'#f4c887')}${bogen(262,170,118,'#f4c887','#8a3f1c',10)}${rect(0,434,W,220,'url(#m)')}${rect(0,430,W,14,'#f4c887')}${bogen(452,196,148,'#f4c887','#7a3416',8)}
${N(12,i=>P(`M${i*108+8} 246v-54h2v4q22-8 36 2-14 6-36 10v38z`,['#d6322c','#ffd23f'][i%2]))}
${P(`M0 646h${W}v174H0z`,'#e9c283')}${rect(0,640,W,60,'#b8351f')}${rect(0,640,W,9,'#f4c887')}${N(9,i=>rect(40+i*146,660,70,40,'#8d2413','rx="3"'))}${N(40,i=>circ((i*97)%W,730+(i*41)%80,3,'#c99a55'))}
${V}${schatten(.35)}${N(24,i=>{const a=i*15;return P(`M${pt(RR-6,a-6.4)}L${pt(RR+(i%2?26:42),a)}L${pt(RR-6,a+6.4)}Z`,i%2?'#ff9a1f':'#ffd23f')})}${ring(R-2,RR,'#fbf3df')}${N(32,i=>{const a=i*11.25,q=pt((R+RR)/2+1,a);return `<g transform="translate(${q[0]} ${q[1]}) rotate(${a})">${P('M0-15L13 0 0 15-13 0z',i%2?'#1f7fa8':'#d6322c')}${P('M0-7L6 0 0 7-6 0z','#ffd23f')}${circ(27,0,3.5,'#1f7fa8')}</g>`})}${ring(RR-5,RR,'#1f7fa8')}${ring(R-3,R+5,'#1f7fa8')}
${baum(500,704,1.05)}${baum(1130,704,1.05)}`};
ORT.lichter=()=>{const z=rnd(14);const haus=(x,w,h,c,g)=>{const y=726-h;let s=P(g?`M${x} 726V${y}h${w*.18}v-22h${w*.16}v-20h${w*.32}v20h${w*.16}v22h${w*.18}V726z`:`M${x} 726V${y}L${x+w/2} ${y-54}L${x+w} ${y}V726z`,c);s+=g?rect(x-2,y-5,w*.2,8,'#f4fbff','rx="4"')+rect(x+w*.34-2,y-47,w*.32+4,9,'#f4fbff','rx="4"')+rect(x+w*.82,y-5,w*.2,8,'#f4fbff','rx="4"'):L(`M${x-3} ${y+2}L${x+w/2} ${y-54}L${x+w+3} ${y+2}`,'#f4fbff',10);for(let r=0;r<Math.floor(h/54);r++)for(let k=0;k<3;k++){const on=z()<.72;s+=rect(x+w*.14+k*w*.27,y+16+r*54,w*.17,30,on?'#ffd98a':'#16303f','rx="2"')+(on?rect(x+w*.14+k*w*.27-3,y+13+r*54,w*.17+6,36,'#ffc45a','opacity=".25" rx="4"'):'')+rect(x+w*.14+k*w*.27-2,y+46+r*54,w*.17+4,4,'#f4fbff')}return s};
const po=(c,a,o,y)=>`<path d="M-20 ${y}C160 ${y-120} 300 ${y+60} 470 ${y-50}S760 ${y-140} 900 ${y-20} 1100 ${y-90} 1220 ${y-10}V${y-260}C1080 ${y-330} 940 ${y-200} 800 ${y-300}S420 ${y-280} 300 ${y-180} 100 ${y-330}-20 ${y-230}Z" fill="url(#${c})" opacity="${o}"/>`;
return `<defs>${lg('w',[[0,'#071a2b'],[.6,'#0e3a4a'],[1,'#1d5b66']])}${lg('p1',[[0,'#37f0b0',0],[.75,'#37f0b0',.75],[1,'#b8ffe0',.05]])}${lg('p2',[[0,'#a05cff',0],[.8,'#c06cff',.6],[1,'#ff9ae0',0]])}</defs>${rect(0,-60,W,H+60,'url(#w)')}${N(90,()=>circ((z()*W).toFixed(0),(z()*420).toFixed(0),(.8+z()*1.6).toFixed(1),'#fff','opacity=".8"'))}
${po('p2',0,.85,330)}${po('p1',0,1,350)}
${haus(-10,92,220,'#a3402f',1)}${haus(84,88,250,'#d79a2f',0)}${haus(174,96,210,'#2f7f86',1)}${haus(272,86,240,'#b85a3a',0)}${haus(360,92,215,'#d9c08a',1)}${haus(452,88,262,'#c23a33',0)}${haus(542,94,220,'#e0a63a',1)}${haus(638,88,240,'#35808a',0)}${haus(728,94,210,'#a84a5c',1)}${haus(824,88,240,'#cf7a34',0)}${haus(914,92,215,'#d9c08a',1)}${haus(1008,86,230,'#3a6f9a',0)}${haus(1096,94,262,'#c23a33',1)}
${P(`M0 716Q300 700 590 714T${W} 708V${H}H0Z`,'#eaf6fb')}${P(`M0 756Q360 730 700 752T${W} 742V${H}H0Z`,'#cfe6ef')}
${L('M0 44Q148 124 296 60T592 60 888 60 1180 40','#0a1720',3)}${N(26,i=>{const x=20+i*46,t=(x%296)/296,y=62+Math.sin(t*Math.PI)*28,c=['#ffd24a','#ff6a5a','#5ae0b0','#6fb8ff'][i%4];return circ(x,y+10,17,c,'opacity=".3"')+circ(x,y+10,7,c)})}
${V}${schatten(.5)}${ring(R-2,RR,'#12303d')}${ring(RR-5,RR,'#eaf6fb')}${ring(R-2,R+4,'#0a1c26')}${N(36,i=>{const [x,y]=pt((R+RR)/2,i*10);return circ(x,y,15,'#ffcf5a','opacity=".28"')+circ(x,y,6.5,'#fff0b8')})}${P(`M${pt(RR+2,-52)}A${RR+2} ${RR+2} 0 0 1 ${pt(RR+2,50)}Q${pt(RR-14,44)} ${pt(RR-10,34)}T${pt(RR-6,20)} ${pt(RR-20,8)} ${pt(RR-8,-6)} ${pt(RR-18,-24)} ${pt(RR+2,-52)}Z`,'#f7fcff')}
${[[1146,772,1.1],[478,778,.95]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">${rect(-5,-10,10,24,'#5a3a26')}${P('M0-150L30-100H-30zM0-116L40-56H-40zM0-80L50-6H-50z','#1d6b52')}${P('M0-150L14-126Q0-118-14-126zM-32-60Q0-46 32-60L40-56H-40zM-42-10Q0 4 42-10L50-6H-50z','#f4fbff','opacity=".85"')}${[[-10,-108,'#ffd24a'],[14,-76,'#ff6a5a'],[-18,-64,'#6fb8ff'],[-26,-24,'#ff6a5a'],[8,-34,'#ffd24a'],[30,-22,'#5ae0b0']].map(([a,b,c])=>circ(a,b,9,c,'opacity=".35"')+circ(a,b,4.5,c)).join('')}</g>`).join('')}
${N(110,i=>{const x=z()*W,y=z()*H,q=1.5+z()*3.4;return Math.hypot(x-CX,y-CY)<R?'':circ(x.toFixed(0),y.toFixed(0),q.toFixed(1),'#fff','opacity=".85"')})}`};
ORT.wm=()=>{const z=rnd(33);const st=(x,a,c,o)=>`<g transform="translate(${x} 44) rotate(${a})">${P('M-9 0h18L95 900H-95z',c,`opacity="${o}"`)}</g>`;
const lor=s=>`<g transform="translate(${CX} ${CY}) scale(${s} 1)">${N(13,i=>{const a=(100+i*11.5)*1,[x,y]=pt(RR+24,a,0,0);return `<g transform="translate(${x} ${y}) rotate(${a+100})">${P('M0 0C14-16 16-38 0-56-16-38-14-16 0 0z','url(#g)')}${L('M0-4V-46','#8a5a14',1.6)}</g><g transform="translate(${x} ${y}) rotate(${a+44})">${P('M0 0C11-13 13-30 0-44-13-30-11-13 0 0z','#d49a34')}</g>`})}</g>`;
return `<defs>${lg('g',[[0,'#fff0b8'],[.35,'#f0c04a'],[.7,'#a86f1c'],[1,'#f6d27a']],1,1)}${lg('w',[[0,'#07070b'],[.6,'#17130f'],[1,'#2a1f10']])}${lg('bn',[[0,'#fff1c0',.6],[1,'#ffd36a',0]])}${lg('bw',[[0,'#fff',.55],[1,'#fff',0]])}${lg('bu',[[0,'#1b1610'],[1,'#0a0806']])}</defs>${rect(0,-60,W,H+60,'url(#w)')}
${N(9,r=>N(58,i=>{const x=i*21+(r%2)*10,y=300+r*38+Math.pow((x-CX)/600,2)*-70;const l=z();return circ(x,y.toFixed(0),8,r%2?'#1f1a15':'#28211a')+rect(x-9,(y+7).toFixed(0),18,18,r%2?'#1f1a15':'#28211a','rx="6"')+(l<.09?circ(x+4,(y-6).toFixed(0),8,'#ffe6a0','opacity=".25"')+circ(x+4,(y-6).toFixed(0),2.6,'#fff6d8'):'')}))}
${st(120,-32,'url(#bn)',.75)}${st(330,-20,'url(#bw)',.5)}${st(560,14,'url(#bn)',.8)}${st(700,24,'url(#bw)',.6)}${st(CX,0,'url(#bn)',.9)}${st(950,-24,'url(#bw)',.6)}${st(1090,-10,'url(#bn)',.8)}${st(1090,26,'url(#bn)',.6)}
${L(`M0 14h${W}M0 48h${W}`,'#4a4238',6)}${N(24,i=>L(`M${i*50} 48l25-34 25 34`,'#4a4238',4))}${[120,330,560,700,CX,950,1090].map(x=>rect(x-15,38,30,26,'#1a1713','rx="5"')+circ(x,64,11,'#fff6d8')+circ(x,64,26,'#ffe6a0','opacity=".35"')).join('')}
${P(`M380 736H${W}V${H}H340z`,'url(#bu)')}${rect(372,730,W,7,'url(#g)')}${P(`M356 780H${W}v6H354z`,'url(#g)')}${glow('bd',CX,740,420,'#ffcf5a',.35)}
${V}${lor(1)}${lor(-1)}${schatten(.6)}${ring(R-2,RR,'#0d0b09')}${ring(RR-7,RR,'url(#g)')}${ring(R-2,R+6,'url(#g)')}${N(60,i=>{const [x,y]=pt((R+RR)/2,i*6);return circ(x,y,9,'#ffdf8a','opacity=".25"')+circ(x,y,4,'#fff3c8')})}
${P(`M${CX} ${CY-RR-44}l13 26 29 4-21 20 5 29-26-14-26 14 5-29-21-20 29-4z`,'url(#g)','stroke="#7f5214" stroke-width="2"')}`};

// Was sich auf dem iPad bewegt
const flocken=(n,a,b,s)=>{const z=rnd(s),f=Array.from({length:n},()=>[(z()*W).toFixed(0),z()*H,(a+z()*b).toFixed(1)]);return [0,H].map(d=>f.map(([x,y,r])=>circ(x,(y+d).toFixed(0),r,'#fff','opacity=".85"')).join('')).join('')};
const LEBT={
 nebel:()=>`<svg class="bild m strahl" data-o="492 142">${strahl()}</svg>`,
 hoch:()=>`<svg class="bild m feuer">${glow('ka2',CX,800,360,'#ff9a3a',.8)}${[490,1156].map(x=>glow('fb'+x,x,520,210,'#ffb04a',.7)+flamme(x,506,1.08)).join('')}</svg>`,
 lichter:()=>`<svg class="bild schnee" viewBox="0 0 ${W} ${2*H}" preserveAspectRatio="xMidYMin slice">${flocken(44,1.5,2,5)}</svg><svg class="bild schnee nah" viewBox="0 0 ${W} ${2*H}" preserveAspectRatio="xMidYMin slice">${flocken(20,3,2.4,8)}</svg>`,
};
// Publikum: Anzahl, Farbe, Zufall, Größe, Anteil mit Arm oben. Ohne 1 am Ende erscheint es erst beim Jubeln
const VOLK={bar:[16,'#1a0d07',6,.66,.2],liga:[17,'#0f2a1e',8,.62,.15],quali:[17,'#27313b',4,.62,.1,1],nebel:[20,'#0a1a24',12,.62,.18,1],tulpe:[22,'#3a1838',7,.55,.15,1],hoch:[17,'#17100c',15,.66,.2],krone:[18,'#22040c',19,.62,.12],iberia:[18,'#6e2a18',31,.66,.3,1],lichter:[20,'#0b2430',17,.6,.2,1],wm:[18,'#050403',41,.68,.3,1]};
const volk=k=>`<svg class="bild volk" viewBox="0 0 ${W} 132" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${crowd(...VOLK[k].slice(0,5))}</svg>`;

// Farben: p Tafel, p2 Tafel dunkel, a und a2 Betonung, t Schrift darauf, s leise Schrift, z große Zahl, r Rundung, b Rand, bt Rand oben, x Schatten, i Muster
const FARBE={
 still:{p:'#0d0d0e',p2:'#050506',a:'#ece6da',a2:'#ddd5c6',t:'#0c0b0a',s:'#98938a',z:'#f4efe5',r:4,b:'0 solid #0000',x:'none'},
 bar:{p:'#26332d',p2:'#1b2521',a:'#f0b04a',a2:'#d98a24',t:'#2a1608',s:'#c3cfc4',z:'#fdf6e3',r:14,b:'10px solid #7a4a28',x:'inset 0 0 0 3px #4a2914,inset 0 0 60px #0004,0 10px 24px #0007'},
 liga:{p:'#174a34',p2:'#103726',a:'#ffd24a',a2:'#efb323',t:'#2b2205',s:'#bfe0cc',z:'#ffffff',r:22,b:'4px solid #e9e2c8',x:'0 8px 22px #0005'},
 quali:{p:'#25313b',p2:'#1a232b',a:'#ff9a35',a2:'#f57f12',t:'#2b1602',s:'#b9c7d1',z:'#ffffff',r:12,b:'0 solid #0000',bt:'12px solid #ff8b1f',x:'0 10px 26px #0006'},
 nebel:{p:'#12394a',p2:'#0c2937',a:'#ffcf5a',a2:'#eba92c',t:'#2a1c02',s:'#a9d0d8',z:'#ffffff',r:8,b:'5px solid #0a202b',x:'inset 0 0 0 4px #1f5a70,0 12px 26px #0007',i:'repeating-linear-gradient(90deg,#0000 0 24px,#00000026 24px 30px,#ffffff0c 30px 33px)'},
 tulpe:{p:'#4b1c4a',p2:'#371238',a:'#ff9cc0',a2:'#ff6f9f',t:'#3a0a26',s:'#f0c3dc',z:'#ffffff',r:28,b:'5px solid #fff0dc',x:'0 10px 26px #3a083066'},
 hoch:{p:'#33251d',p2:'#251a14',a:'#d8b0ff',a2:'#b384ee',t:'#260b45',s:'#d9c6b2',z:'#fff7e6',r:10,b:'6px solid #6b4a30',x:'inset 0 0 0 3px #c79a3a,0 12px 26px #0008'},
 krone:{p:'#5c0c1d',p2:'#420613',a:'#ffe08a',a2:'#e9b949',t:'#3c2203',s:'#f3c5b4',z:'#fff6dc',r:18,b:'4px solid #e9b949',x:'inset 0 0 0 5px #5c0c1d,inset 0 0 0 7px #b07a28,0 12px 28px #0008'},
 iberia:{p:'#8f2a1c',p2:'#6f1d12',a:'#ffd23f',a2:'#ffb01f',t:'#4a1a02',s:'#ffd3b0',z:'#ffffff',r:20,b:'7px solid #fbf3df',x:'inset 0 0 0 4px #1f7fa8,0 10px 24px #4a160666'},
 lichter:{p:'#0d3443',p2:'#092633',a:'#8ff5cf',a2:'#4fd9ab',t:'#04291d',s:'#aedbe4',z:'#ffffff',r:26,b:'3px solid #dff5ff',x:'0 0 0 4px #7fe8d833,0 12px 28px #0007'},
 wm:{p:'#14110d',p2:'#0d0b08',a:'#ffe08a',a2:'#e2a92f',t:'#2d1c02',s:'#d9c597',z:'#ffffff',r:16,b:'3px solid #f0c04a',x:'0 0 34px #f0c04a44,0 14px 30px #000a'},
};
const stil=k=>{const f=FARBE[k];return `--p:${f.p};--p2:${f.p2};--a:${f.a};--a2:${f.a2};--on2:${f.t};--s:${f.s};--z:${f.z};--rr:${f.r}px;--rand:${f.b};--rando:${f.bt||f.b};--schatten:${f.x};--muster:${f.i||'none'}`};

// Welcher Ort gehört zu welcher Runde der Karriere?
const ort=ev=>ORT[ev.k]?ev.k:['runde','pokal'].includes(ev.k)?'bar':'quali';

// Farbverläufe bekommen eigene Namen, damit sie sich nicht mit anderen Bildern auf der Seite beißen
const eigen=(s,v)=>s.replace(/ id="/g,` id="${v}`).replace(/url\(#/g,`url(#${v}`);
const teile=(k,v)=>{const [hinten,vorn]=ORT[k]().split(V);return [eigen(hinten,v),eigen(vorn,v)]};

const scheibe=()=>`<svg class="bild" x="${CX-R}" y="${CY-R}" width="${2*R}" height="${2*R}">${root.Disc.svg()}</svg>`;
// Ort mit Scheibe als Bühnenbild. Größe und Lage bestimmt karriere.css: --m = Pixel für einen Strich der Zeichnung, die Scheibe sitzt bei 822/412
function szene(k,klein,v='ob-'){mini=!!klein;lebt=false;const [h,f]=teile(k,v);return `<svg class="bild k-welt" viewBox="0 0 ${W} ${H}" aria-hidden="true">${h}${f}${scheibe()}</svg>`}
// Dasselbe als fertiges kleines Bild für die Stockwerke im Dart-Haus
const fotos={};
function foto(k,brett=''){
 const n=k+'/'+brett;
 if(fotos[n])return fotos[n];
 mini=false;lebt=false;
 const [h,f]=teile(k,'');
 return fotos[n]='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 88 ${W} 648" width="${W}" height="648" preserveAspectRatio="xMaxYMid slice"><style>.board text{font:600 23px system-ui,sans-serif;text-anchor:middle;dominant-baseline:central}</style>${h}${f}${scheibe()}</svg>`);
}

// Die Ebenen hinter dem laufenden Spiel
let box=null,jetzt='',lage='';
const still=()=>root.matchMedia('(prefers-reduced-motion:reduce)').matches;
function zeig(k,klein){
 box=box||document.getElementById('ort');
 const gross=Math.min(root.innerWidth,root.innerHeight)>=700&&!still(),neu=k?`${k}/${klein?1:0}/${gross?1:0}`:'';
 if(neu===jetzt)return;
 jetzt=neu;lage='';box.hidden=!k;
 if(!k){box.innerHTML='';return}
 mini=!!klein;lebt=gross&&!!LEBT[k];
 const [h,f]=teile(k,'o-');
 box.style.background=FARBE[k].p2;
 box.innerHTML=`<svg class="bild m"><defs><clipPath id="o-weg"><path d="M-1-400H${W+1}V1400H-1z"/></clipPath></defs><g id="o-hinten" clip-path="url(#o-weg)">${h}</g><g class="rand"></g></svg>${lebt?eigen(LEBT[k](),'om-'):''}<svg class="bild m">${f}</svg>${klein||!VOLK[k]||!VOLK[k][5]?'':volk(k)}`;
}
// Zeichnung so schieben, dass der Rahmen genau um die Scheibe liegt
function passt(el){
 if(!box||box.hidden||!el)return;
 const q=el.getBoundingClientRect(),s=Math.min(q.width,q.height)/2/R,w=root.innerWidth,h=root.innerHeight;
 if(!s)return;
 const x=CX-(q.left+q.width/2)/s,y=CY-(q.top+q.height/2)/s,b=[x,y,w/s,h/s].map(n=>n.toFixed(2)).join(' ');
 if(b===lage)return;
 lage=b;
 for(const m of box.querySelectorAll('.m')){m.setAttribute('viewBox',b);if(m.dataset.o){const [ox,oy]=m.dataset.o.split(' ');m.style.transformOrigin=`${(ox-x)*s}px ${(oy-y)*s}px`}}
 // Neben der gezeichneten Fläche geht es gespiegelt weiter
 box.querySelector('.rand').innerHTML=(x<0?'<use href="#o-hinten" transform="translate(1 0) scale(-1 1)"/>':'')+(x+w/s>W?`<use href="#o-hinten" transform="translate(${2*W-1} 0) scale(-1 1)"/>`:'');
}
// Kurzer Jubel: Schnipsel in den Farben des Ortes, auf großen Geräten springt das Publikum
function jubel(k,klein){if(!VOLK[k])return'';const f=FARBE[k],z=rnd(77);return `<div class="schnipsel">${N(klein?22:40,i=>`<i style="left:${(z()*100).toFixed(1)}%;--d:${(z()*.5).toFixed(2)}s;--w:${(z()*160-80).toFixed(0)}px;--q:${(z()*900-450).toFixed(0)}deg;background:${[f.a,f.a2,'#ffffff',f.s,f.z][i%5]}"></i>`)}</div>${klein?'':volk(k)}`}

root.Orte={ORTE:Object.keys(ORT),FARBE,ort,stil,szene,foto,zeig,passt,jubel};
if(typeof module!=='undefined')module.exports=root.Orte;
})(typeof self!=='undefined'?self:globalThis);
