{
const K='cx21';let S={};try{S=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
const guardar=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
S.niv=S.niv||{};
// casillas y campos que se recuerdan solos
$$('[data-k]').forEach(e=>{const k=e.dataset.k,c=e.type==='checkbox';
 if(S[k]!=null)c?e.checked=S[k]:e.value=S[k];
 e.addEventListener('input',()=>{S[k]=c?e.checked:e.value;guardar();document.dispatchEvent(new Event('cx'))})});
const D=window.CX||{};
const marcar=(g,v)=>$$('button',g).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===String(v)));
const grupo=(g,v,f)=>{marcar(g,v);g.addEventListener('click',e=>{const b=e.target.closest('button');if(b){marcar(g,b.dataset.v);f(b.dataset.v)}})};

// TEST
if($('#test')){
 const M=D.mov;
 $('#test').innerHTML=M.map((m,i)=>`<div class="mov"><h3>${i+1}. ${m.t}</h3><p class="mut">${m.c}</p>
 <div class="nivs" data-m="${m.id}">${m.n.map((x,j)=>`<button type="button" data-v="${j+1}" aria-pressed="false"><b>Nivel ${j+1}</b>${x.t}</button>`).join('')}</div>
 <div class="fila"><label for="r-${m.id}">${m.u}</label><input type="number" min="0" inputmode="numeric" id="r-${m.id}"><output id="o-${m.id}"></output><span id="v-${m.id}"></span></div></div>`).join('');
 const pinta=m=>{const n=S.niv[m.id],r=S['r-'+m.id],o=$('#o-'+m.id),x=n&&m.n[n-1];
  $('#v-'+m.id).innerHTML=x&&x.y?`<a class="vid" href="https://youtu.be/${x.y}">Ver cómo se hace</a>`:'';
  let t='';if(n&&r!==''&&r!=null){r>=0&&(t=m.s?'Anotado.':r<3?(n>1?'Menos de 3: probá un nivel más abajo.':'Arrancás acá, con las que salgan limpias.'):r>10?(n<4?'Más de 10: probá un nivel más arriba.':'Más de 10: ya superaste esta escalera básica.'):'Este es tu nivel.')}
  o.textContent=t};
 const res=()=>{const h=M.filter(m=>S.niv[m.id]);$('#res').innerHTML=h.length<M.length?`<p>Te faltan ${M.length-h.length} de ${M.length} movimientos. Elegí un nivel en cada uno.</p>`:
  `<table><thead><tr><th>Movimiento</th><th>Tu nivel</th><th>Marca</th></tr></thead><tbody>${M.map(m=>`<tr><td>${m.t}</td><td>Nivel ${+S.niv[m.id]}</td><td>${S['r-'+m.id]?parseInt(S['r-'+m.id])+(m.s?' s':' reps'):'sin anotar'}</td></tr>`).join('')}</tbody></table><a class="btn" href="plan-21-dias.html">Ver mi plan con estos niveles</a>`};
 M.forEach(m=>{grupo($(`[data-m=${m.id}]`),S.niv[m.id],v=>{S.niv[m.id]=+v;guardar();pinta(m);res()});
  const i=$('#r-'+m.id);i.value=S['r-'+m.id]??'';i.addEventListener('input',()=>{S['r-'+m.id]=i.value;guardar();pinta(m);res()});pinta(m)});res();
}

// PLAN
if($('#plan')){
 let d='A',p='v',s='1';const N=id=>Math.min(4,Math.max(1,+S.niv[id]||1)),B=D.bib;
 const ej=(t,y,series,dosis)=>({t,y,series,dosis});
 const base=(id,series,reps,seg)=>{const x=D.mov.find(m=>m.id===id).n[N(id)-1];return ej(x.t,x.y,series,x.d||(seg?seg+' s':reps+' reps'))};
 const dia=()=>{const x=s==='1'?2:3,mas=s==='3'?4:x,e=N('empuje'),t=N('tiron'),l=N('piernas');
  if(d==='A')return[[1,base('empuje',mas,8)],[1,base('hombros',x,5)],[0,e>1?ej('Fondos de tríceps en silla',B.fondos,x,'6 reps'):null],[1,base('core',x,0)],[0,N('core')<4?ej('Elevaciones de rodillas tumbado',B.rodillas,x,'10 reps'):null]];
  if(d==='B')return[[1,base('tiron',mas,8)],[0,t>2?ej('Sitting pull-ups (si tenés barra)',B.sitting,x,'5 reps'):null],[1,ej(l>1?'Sentadillas':'Sentadillas asistidas',l>1?B.sentadilla:B.asistida,mas,(l>1?15:10)+' reps')],[0,l>1?ej('Zancada estática, por pierna',B.zancada,x,'8 reps'):null],[1,ej('Puente de glúteos',B.puente,x,'15 reps')]];
  return[[1,e>3?ej('Flexiones diamante',B.diamante,x,'6 reps'):base('empuje',x,8)],[1,base('tiron',mas,10)],[1,l>2?ej('Búlgaras, por pierna',B.bulgara,x,'6 reps'):base('piernas',x,10)],[0,base('hombros',x,6)],[0,N('core')>1?ej('Hollow body',B.hollow,x,'20 s'):base('core',x,0)]]};
 const rojo=()=>[base('empuje','2 o 3 vueltas',8),base('tiron','2 o 3 vueltas',8),ej(N('piernas')>1?'Sentadillas':'Sentadillas asistidas',N('piernas')>1?B.sentadilla:B.asistida,'2 o 3 vueltas','12 reps'),ej('Puente de glúteos',B.puente,'2 o 3 vueltas','12 reps'),ej('Plancha (con rodillas si hace falta)',B.plancha,'2 o 3 vueltas','20 s')];
 const pinta=()=>{let l=p==='r'?rojo():dia().filter(x=>x[1]&&(p==='v'||x[0])).map(x=>p==='a'?{...x[1],series:2}:x[1]);
  $('#txt').textContent={v:'Plan verde: la sesión completa, de 30 a 40 minutos. Descansá 60 a 90 segundos entre series.',a:'Plan amarillo: solo los ejercicios principales, 2 series. De 25 a 35 minutos.',r:'Plan rojo: un circuito de 10 a 20 minutos, descansando lo justo. Es el mismo para los tres días.'}[p]+' '+(p==='v'?{1:'Esta semana dejá 3 repeticiones de sobra: la prioridad es la técnica.',2:'Esta semana buscá llegar a las repeticiones, con 2 o 3 de sobra.',3:'Esta semana sumás una serie en los básicos, con 1 o 2 de sobra.'}[s]:'Dejá siempre 2 o 3 repeticiones de sobra.');
  $('#plan').innerHTML=`<table><thead><tr><th>Ejercicio</th><th>${p==='r'?'Vueltas':'Series'}</th><th>Cuánto</th></tr></thead><tbody>${l.map(x=>`<tr><td>${x.y?`<a class="vid" href="https://youtu.be/${x.y}">${x.t}</a>`:x.t}</td><td>${p==='r'?'2 o 3':x.series}</td><td>${x.dosis}</td></tr>`).join('')}</tbody></table>`};
 const f=D.mov.filter(m=>!S.niv[m.id]).length;$('#aviso').innerHTML=f?'Todavía no completaste el test, así que lo que falta aparece en nivel 1. <a href="test.html"><b>Hacé el test primero</b></a>.':'Plan armado con tus niveles: '+D.mov.map(m=>m.t.toLowerCase()+' '+N(m.id)).join(', ')+'.';
 grupo($('#gs'),s,v=>{s=v;pinta()});grupo($('#gd'),d,v=>{d=v;pinta()});grupo($('#gp'),p,v=>{p=v;pinta()});pinta();
}

// PLANILLA
if($('#dias')){
 $('#dias').innerHTML=D.dias.map((x,i)=>{const n=i+1,tit=n%7===1?`<h3 style="margin-top:26px">Semana ${(n+6)/7}</h3>`:'';
  return tit+`<div class="dia"><b>Día ${n}</b><span>${x[1]}</span>${x[0]?`<div class="sem" data-d="${n}" role="group" aria-label="Plan que hiciste el día ${n}"><button type="button" class="v" data-v="v" aria-label="Verde, plan A">A</button><button type="button" class="a" data-v="a" aria-label="Amarillo, plan B">B</button><button type="button" class="r" data-v="r" aria-label="Rojo, plan C">C</button></div>`:`<input type="checkbox" data-d="${n}" aria-label="Día ${n} hecho">`}</div>`}).join('');
 S.dias=S.dias||{};
 const tot=()=>{const k=Object.values(S.dias).filter(Boolean).length,e=D.dias.filter((x,i)=>x[0]&&S.dias[i+1]).length;$('#tot').textContent=`${k} de 21 días · ${e} de 9 entrenamientos`;$('#bar').style.width=k/21*100+'%'};
 $$('.sem').forEach(g=>{const n=g.dataset.d;marcar(g,S.dias[n]);g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.dias[n]=S.dias[n]===b.dataset.v?'':b.dataset.v;marcar(g,S.dias[n]);guardar();tot()})});
 $$('input[data-d]').forEach(c=>{c.checked=!!S.dias[c.dataset.d];c.addEventListener('change',()=>{S.dias[c.dataset.d]=c.checked;guardar();tot()})});tot();
 const dif=()=>$$('[data-f]').forEach(o=>{const a=parseFloat(S['a-'+o.dataset.f]),b=parseFloat(S['b-'+o.dataset.f]);o.textContent=isNaN(a)||isNaN(b)?'':(b>a?'+':'')+Math.round((b-a)*10)/10});
 document.addEventListener('cx',dif);dif();
 $('#copiar').addEventListener('click',async()=>{const t='Mis 21 días con CalisteniaX\n'+$('#tot').textContent+'\n'+D.med.filter(m=>S['a-'+m[0]]||S['b-'+m[0]]).map(m=>`${m[1]}: día 1 = ${S['a-'+m[0]]||'-'}, día 21 = ${S['b-'+m[0]]||'-'}`).join('\n');
  const o=$('#cop');try{await navigator.clipboard.writeText(t);o.textContent='Copiado. Pegalo en el mensaje.'}catch(e){o.textContent='';const a=$('#txtcop');a.hidden=false;a.value=t;a.select()}});
 $('#imp').addEventListener('click',()=>window.print());
}

// CARPETA: avance
if($('#av')){const r=$$('[data-listo]');let k=0;r.forEach(c=>{const t=S['ok-'+c.dataset.listo];if(t){k++;$('small',c).textContent='Hecho ✓'}});$('#av').textContent=k?`Llevás ${k} de ${r.length} recursos hechos.`:'Tu avance queda guardado en este celular.'}
}
