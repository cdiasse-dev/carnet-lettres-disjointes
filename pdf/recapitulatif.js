// Fabrique le récapitulatif PDF dans le navigateur : aucune note n'est envoyée ailleurs.
// Le texte latin reste sélectionnable ; l'arabe est dessiné ligne par ligne pour garder ligatures et voyelles.
window.carnetPDF=async function({nom,fiches,groupes,reflexion,questions,trad,versions}){
const {jsPDF}=window.jspdf,doc=new jsPDF({unit:'pt',format:'a4',compress:true}),W=595.28,H=841.89,M=58,CW=W-2*M,BAS=H-66;
const C={fond:'#f7f2ea',encre:'#302118',doux:'#624e3f',bordeaux:'#751113',nuit:'#491618',sable:'#ebdfca',trait:'#d3bf9d',or:'#ebc48e'};
for(const n of['inter','interb','gara']){doc.addFileToVFS(n+'.ttf',window.CARNET_POLICES[n]);doc.addFont(n+'.ttf',n,'normal')}
await Promise.all([document.fonts.load('40px "Amiri Quran"','الٓمٓ'),document.fonts.load('40px Inter'),document.fonts.load('600 40px Inter'),document.fonts.load('40px "EB Garamond"')]);
const K=3,cv=document.createElement('canvas'),cx=cv.getContext('2d'),LATIN=/^[\u0020-\u017f\u02b0-\u02fe\u1e00-\u1eff\u2010-\u202f\u2039\u203a\u20ac\u2122\u2192\u2212]*$/;
const css={inter:'400 SZpx Inter,"Amiri Quran",sans-serif',interb:'600 SZpx Inter,"Amiri Quran",sans-serif',gara:'400 SZpx "EB Garamond","Amiri Quran",serif',ar:'400 SZpx "Amiri Quran"'};
let y=0;
const fond=c=>{doc.setFillColor(c);doc.rect(0,0,W,H,'F')},page=()=>{doc.addPage();fond(C.fond);y=M+6},place=h=>{if(y+h>BAS)page()};
function lignes(t,f,sz,w){cx.font=css[f].replace('SZ',sz*K);const out=[];let l='';for(const m of t.split(/\s+/).filter(Boolean)){const e=l?l+' '+m:m;if(cx.measureText(e).width>w*K&&l){out.push(l);l=m}else l=e}if(l)out.push(l);return out}
function image(t,f,sz,col,x,w,lh,rtl,al){const b=sz*K,haut=sz,bas=sz*.5,ht=lh+haut+bas;/* marge : les signes de pause dépassent la ligne */cv.width=Math.ceil(w*K);cv.height=Math.ceil(ht*K);cx.font=css[f].replace('SZ',b);cx.fillStyle=col;cx.direction=rtl?'rtl':'ltr';cx.textAlign=al==='centre'?'center':rtl?'right':'left';cx.fillText(t,al==='centre'?cv.width/2:rtl?cv.width-2:0,(haut+lh*.62)*K);doc.addImage(cv.toDataURL('image/png'),'PNG',x,y-haut,w,ht,undefined,'FAST')}
function arabe(t,sz,{x=M,w=CW,col=C.encre,al}={}){const lh=sz*2.35;for(const l of lignes(t,'ar',sz,w-6)){place(lh);image(l,'ar',sz,col,x,w,lh,true,al);y+=lh}}
function texte(t,{f='inter',sz=11,col=C.encre,x=M,w=CW,lh=sz*1.5}={}){for(const p of String(t).replace(/\r/g,'').split('\n')){if(!p.trim()){y+=lh*.6;continue}
 if(LATIN.test(p)){doc.setFont(f,'normal');doc.setFontSize(sz);for(const l of doc.splitTextToSize(p.replace(/\u202f/g,'\u00a0'),w)){place(lh);doc.setFont(f,'normal');doc.setFontSize(sz);doc.setTextColor(col);doc.text(l,x,y+sz);y+=lh}}
 else{const rtl=/^[^A-Za-zÀ-ÿ]*[\u0600-\u06ff]/.test(p)&&!/[A-Za-zÀ-ÿ]/.test(p),h=Math.max(lh,sz*2.1);for(const l of lignes(p,f,sz,w-4)){place(h);image(l,f,sz,col,x,w,h,rtl);y+=h}}}}
const titre=(t,sz=26)=>{place(sz*3);texte(t,{f:'gara',sz,col:C.bordeaux,lh:sz*1.2});y+=8},label=t=>{place(48);y+=10;texte(t,{f:'interb',sz:10,col:C.doux});y+=1},trait=()=>{doc.setDrawColor(C.trait);doc.setLineWidth(.8);doc.line(M,y,W-M,y)};
const photo=u=>new Promise(ok=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=u}),[couv,bande]=await Promise.all([photo('pdf/couverture.jpg'),photo('pdf/bandeau-large.png')]);
// Couverture
fond(C.nuit);if(couv)doc.addImage(couv,'JPEG',0,0,W,H,'couv','NONE');
y=58;arabe('الٓمٓ',84,{col:C.or,al:'centre'});y=322;
doc.setTextColor('#ffffff');doc.setFont('gara','normal');doc.setFontSize(42);doc.text('Les lettres disjointes',W/2,y,{align:'center'});
doc.setTextColor(C.or);doc.setFontSize(21);doc.text('Mes notes de recherche',W/2,y+32,{align:'center'});
if(nom){if(LATIN.test(nom)){doc.setTextColor('#ffffff');doc.setFont('inter','normal');doc.setFontSize(14);doc.text(doc.splitTextToSize(nom,CW)[0],W/2,y+66,{align:'center'})}else{y+=44;image(nom,'inter',14,'#ffffff',M,CW,34,false,'centre');y-=44}}
doc.setTextColor(C.sable);doc.setFont('inter','normal');doc.setFontSize(10.5);
doc.text(`${new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}  ·  ${fiches.length} ${fiches.length>1?'sourates étudiées':'sourate étudiée'} sur 29`,W/2,y+(nom?88:62),{align:'center'});
const cadre=(t,s)=>{const h=W*92/464;y=0;if(bande)doc.addImage(bande,'PNG',0,0,W,h,'bande','FAST');doc.setTextColor(C.bordeaux);doc.setFont('gara','normal');doc.setFontSize(32);doc.text(t,W/2,h*.51,{align:'center'});doc.setTextColor(C.doux);doc.setFont('inter','normal');doc.setFontSize(11);doc.text(s,W/2,h*.71,{align:'center'});y=h},
separe=()=>{place(70);y+=18;const m=W/2;doc.setDrawColor(C.trait);doc.setLineWidth(.9);doc.line(M,y,m-20,y);doc.line(m+20,y,W-M,y);doc.setDrawColor(C.bordeaux);doc.setLineWidth(.8);doc.rect(m-5,y-5,10,10);const r=7.07;doc.lines([[r,r],[-r,r],[-r,-r],[r,-r]],m,y-r,[1,1],'S',true);doc.setFillColor(C.bordeaux);doc.circle(m,y,1.7,'F');y+=12};
// Vue d'ensemble
const rq=[['Ce qui revient le plus',reflexion.r1],['Points communs entre sourates aux mêmes lettres',reflexion.r2],['Ce que je retiens',reflexion.r3]].filter(a=>a[1]?.trim());
if(groupes.length||rq.length||questions.length){page();
 if(groupes.length){titre('Comment le Coran est décrit',30);for(const [t,l] of groupes){place(50);texte(t,{f:'gara',sz:17,col:C.encre,lh:23});texte(l.join('  ·  '),{sz:10,col:C.doux});y+=8;trait();y+=8}y+=14}
 if(rq.length){titre('Ma réflexion',30);for(const [l,t] of rq){label(l);texte(t)}y+=22}
 if(questions.length){titre('Mes questions en suspens',30);for(const [l,t] of questions){label(l);texte(t)}}}
// Fiches
fiches.forEach((s,i)=>{page();
 cadre(s.t,`Sourate ${s.n}  ·  ${s.c} versets`);y+=10;arabe(s.lettres,30,{col:C.bordeaux,al:'centre'});
 if(s.adj?.trim()){label('Mot utilisé pour décrire le Coran');texte(s.adj,{f:'gara',sz:20,col:C.bordeaux,lh:26})}
 if(s.sens?.trim()){label('Sens et racine');texte(s.sens)}
 if(s.versets.length){label('Versets repérés');for(const v of s.versets){place(100);texte('Verset '+v.v,{f:'interb',sz:9.5,col:C.bordeaux});y+=10;arabe(v.ar,17);for(const [k,t] of v.tr){texte(t);texte(k,{sz:8.5,col:C.doux});y+=3}y+=7}}
 const ecrit=a=>{for(const [l,t] of a)if(t?.trim()){label(l);texte(t)}};
 ecrit([['Autres versets qui parlent du Coran',s.autres],['De quoi parle la sourate\u00a0?',s.theme],['Comment ce mot s’illustre dans la sourate',s.lien]]);
 if(s.q?.trim()||s.src?.trim()){separe();ecrit([['Mes questions en suspens',s.q],['Mes sources',s.src]])}
});
y+=26;place(60);trait();y+=8;texte('Texte arabe : QuranEnc.com. '+trad+' Les appels de note [1] renvoient aux notes des traducteurs, lisibles dans le carnet en ligne. Document personnel d’élève, non officiel.',{sz:8.5,col:C.doux});
const n=doc.getNumberOfPages();for(let i=2;i<=n;i++){doc.setPage(i);doc.setFont('inter','normal');doc.setFontSize(9);doc.setTextColor(C.doux);doc.text('Les lettres disjointes',M,H-34);doc.text(`${i} / ${n}`,W-M,H-34,{align:'right'})}
doc.setProperties({title:'Les lettres disjointes, mes notes de recherche',author:nom||''});return doc.output('blob')};
