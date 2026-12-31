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
function image(t,f,sz,col,x,w,lh,rtl,al){const b=sz*K;cv.width=Math.ceil(w*K);cv.height=Math.ceil(lh*K);cx.font=css[f].replace('SZ',b);cx.fillStyle=col;cx.direction=rtl?'rtl':'ltr';cx.textAlign=al==='centre'?'center':rtl?'right':'left';cx.fillText(t,al==='centre'?cv.width/2:rtl?cv.width-2:0,cv.height*.62);doc.addImage(cv.toDataURL('image/png'),'PNG',x,y,w,lh,undefined,'FAST')}
function arabe(t,sz,{x=M,w=CW,col=C.encre,al}={}){const lh=sz*2.15;for(const l of lignes(t,'ar',sz,w-6)){place(lh);image(l,'ar',sz,col,x,w,lh,true,al);y+=lh}}
function texte(t,{f='inter',sz=11,col=C.encre,x=M,w=CW,lh=sz*1.5}={}){for(const p of String(t).replace(/\r/g,'').split('\n')){if(!p.trim()){y+=lh*.6;continue}
 if(LATIN.test(p)){doc.setFont(f,'normal');doc.setFontSize(sz);for(const l of doc.splitTextToSize(p.replace(/\u202f/g,'\u00a0'),w)){place(lh);doc.setFont(f,'normal');doc.setFontSize(sz);doc.setTextColor(col);doc.text(l,x,y+sz);y+=lh}}
 else{const rtl=/^[^A-Za-zÀ-ÿ]*[\u0600-\u06ff]/.test(p)&&!/[A-Za-zÀ-ÿ]/.test(p),h=Math.max(lh,sz*2.1);for(const l of lignes(p,f,sz,w-4)){place(h);image(l,f,sz,col,x,w,h,rtl);y+=h}}}}
const titre=(t,sz=26)=>{place(sz*3);texte(t,{f:'gara',sz,col:C.bordeaux,lh:sz*1.2});y+=8},label=t=>{place(48);y+=10;texte(t,{f:'interb',sz:10,col:C.doux});y+=1},trait=()=>{doc.setDrawColor(C.trait);doc.setLineWidth(.8);doc.line(M,y,W-M,y)};
// Couverture
fond(C.nuit);const etoile=(x,Y,r)=>{doc.line(x-r,Y,x+r,Y);doc.line(x,Y-r,x,Y+r)};doc.setDrawColor(C.or);doc.setLineWidth(.9);
doc.setFillColor(C.or);doc.circle(W/2,128,25,'F');doc.setFillColor(C.nuit);doc.circle(W/2+11,121,22,'F');
[[110,120,6],[170,84,4],[214,150,4],[395,92,5],[440,152,4],[486,110,6],[140,190,4],[462,206,4]].forEach(a=>etoile(...a));
y=205;arabe('الٓمٓ',92,{col:C.or,al:'centre'});y=430;
doc.setTextColor('#ffffff');doc.setFont('gara','normal');doc.setFontSize(42);doc.text('Les lettres disjointes',W/2,y,{align:'center'});
doc.setTextColor(C.or);doc.setFontSize(21);doc.text('Mes notes de recherche',W/2,y+34,{align:'center'});
if(nom){if(LATIN.test(nom)){doc.setTextColor('#ffffff');doc.setFont('inter','normal');doc.setFontSize(14);doc.text(doc.splitTextToSize(nom,CW)[0],W/2,y+82,{align:'center'})}else{y+=58;image(nom,'inter',14,'#ffffff',M,CW,34,false,'centre')}}
doc.setTextColor(C.sable);doc.setFont('inter','normal');doc.setFontSize(10.5);
doc.text(`${new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}  ·  ${fiches.length} ${fiches.length>1?'sourates étudiées':'sourate étudiée'} sur 29`,W/2,y+(nom&&!LATIN.test(nom)?46:104),{align:'center'});
doc.setDrawColor(C.or);[[690,46,-30,34],[722,-34,26,-20],[750,20,-24,12]].forEach(([Y,a,b,c])=>doc.lines([[110,-a,190,a,300,b],[90,(b-a)*90/110,200,c,300,-b]],-2,Y,[1,1],'S'));
// Vue d'ensemble
const rq=[['Ce qui revient le plus',reflexion.r1],['Points communs entre sourates aux mêmes lettres',reflexion.r2],['Ce que je retiens',reflexion.r3]].filter(a=>a[1]?.trim());
if(groupes.length||rq.length||questions.length){page();
 if(groupes.length){titre('Comment le Coran est décrit',30);for(const [t,l] of groupes){place(50);texte(t,{f:'gara',sz:17,col:C.encre,lh:23});texte(l.join('  ·  '),{sz:10,col:C.doux});y+=8;trait();y+=8}y+=14}
 if(rq.length){titre('Ma réflexion',30);for(const [l,t] of rq){label(l);texte(t)}y+=22}
 if(questions.length){titre('Mes questions',30);for(const [l,t] of questions){label(l);texte(t)}}}
// Fiches
fiches.forEach((s,i)=>{if(!i||y>H*.5)page();else y+=34;
 const h=y;doc.setPage(doc.getNumberOfPages());image(s.lettres,'ar',28,'#a34f16',W-M-190,190,62,true);y=h;
 texte('Sourate '+s.n,{sz:10,col:C.doux,w:CW-195});texte(s.t,{f:'gara',sz:29,col:C.bordeaux,lh:35,w:CW-195});y=Math.max(y,h+62)+2;trait();y+=8;
 if(s.adj?.trim()){label('Description du Coran');texte(s.adj,{f:'gara',sz:20,col:C.bordeaux,lh:26})}
 if(s.sens?.trim()){label('Sens et racine');texte(s.sens)}
 if(s.versets.length){label('Versets retenus');for(const v of s.versets){place(100);texte('Verset '+v.v,{f:'interb',sz:9.5,col:C.bordeaux});arabe(v.ar,17);for(const [k,t] of v.tr){texte(t);texte(k,{sz:8.5,col:C.doux});y+=3}y+=7}}
 for(const [l,t] of [['Autres versets repérés',s.autres],['De quoi parle la sourate',s.theme],['Le lien avec cette description',s.lien],['Mes sources',s.src],['Ma question',s.q]])if(t?.trim()){label(l);texte(t)}
});
y+=26;place(60);trait();y+=8;texte('Texte arabe : QuranEnc.com. '+trad+' Les appels de note [1] renvoient aux notes des traducteurs, lisibles dans le carnet en ligne. Document personnel d’élève, non officiel.',{sz:8.5,col:C.doux});
const n=doc.getNumberOfPages();for(let i=2;i<=n;i++){doc.setPage(i);doc.setFont('inter','normal');doc.setFontSize(9);doc.setTextColor(C.doux);doc.text('Les lettres disjointes',M,H-34);doc.text(`${i} / ${n}`,W-M,H-34,{align:'right'})}
doc.setProperties({title:'Les lettres disjointes, mes notes de recherche',author:nom||''});return doc.output('blob')};
