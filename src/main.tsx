import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Activity, ArrowLeft, ArrowRight, BarChart3, CalendarDays, Check, ChevronDown, Clock3, Dumbbell, Flame, History, LogOut, Plus, Play, Save, Settings, ShieldCheck, TimerReset, Trash2, UserRound, Weight, X } from 'lucide-react';
import './style.css';

type SetEntry={reps:number;weight:number;done:boolean};
type Exercise={name:string;sets:number;reps:number;rest:number;note:string;group:string};
type Saved={id?:string;training_date:string;day_key:string;exercise_name:string;sets:SetEntry[]};
type Day={key:string,label:string,focus:string,exercises:Exercise[],cardio:string};
const days:Day[]=[
 {key:'mon',label:'Lunes',focus:'Cuádriceps y aductores',cardio:'Caminadora con inclinación',exercises:[
  {name:'Sentadilla en Smith',sets:4,reps:10,rest:90,note:'Baja con control, mantén el abdomen firme y las rodillas alineadas.',group:'Cuádriceps'},
  {name:'Prensa de piernas',sets:3,reps:12,rest:75,note:'Apoya toda la espalda y evita bloquear las rodillas.',group:'Cuádriceps'},
  {name:'Extensión de cuádriceps',sets:3,reps:12,rest:60,note:'Extiende sin impulso y baja lentamente.',group:'Cuádriceps'},
  {name:'Sentadilla goblet',sets:3,reps:12,rest:60,note:'Sostén la mancuerna cerca del pecho y conserva el torso estable.',group:'Cuádriceps'},
  {name:'Máquina de aductores',sets:3,reps:15,rest:60,note:'Cierra las piernas de forma controlada, sin rebotes.',group:'Aductores'}]},
 {key:'tue',label:'Martes',focus:'Espalda y bíceps',cardio:'Elíptica',exercises:[
  {name:'Jalón al pecho',sets:4,reps:10,rest:90,note:'Lleva la barra hacia la parte alta del pecho, sin balancearte.',group:'Espalda'},
  {name:'Remo sentado',sets:3,reps:12,rest:75,note:'Lleva los codos atrás y junta suavemente las escápulas.',group:'Espalda'},
  {name:'Remo unilateral con mancuerna',sets:3,reps:12,rest:60,note:'Mantén la espalda neutra y evita girar el tronco.',group:'Espalda'},
  {name:'Pullover en polea',sets:3,reps:12,rest:60,note:'Mantén los brazos ligeramente flexionados y controla el recorrido.',group:'Espalda'},
  {name:'Curl de bíceps con mancuernas',sets:3,reps:12,rest:60,note:'Codos junto al cuerpo, sin impulso.',group:'Bíceps'},
  {name:'Curl martillo',sets:3,reps:12,rest:60,note:'Palmas enfrentadas y muñecas neutrales.',group:'Bíceps'}]},
 {key:'wed',label:'Miércoles',focus:'Glúteos e isquiotibiales',cardio:'Bicicleta estática',exercises:[
  {name:'Hip thrust',sets:4,reps:10,rest:90,note:'Extiende la cadera sin hiperextender la zona lumbar.',group:'Glúteos'},
  {name:'Peso muerto rumano',sets:3,reps:10,rest:90,note:'Lleva la cadera atrás y conserva la espalda neutra.',group:'Isquiotibiales'},
  {name:'Curl femoral',sets:3,reps:12,rest:60,note:'Controla tanto la flexión como el regreso.',group:'Isquiotibiales'},
  {name:'Patada de glúteo en polea',sets:3,reps:12,rest:60,note:'Evita arquear la espalda y no gires la pelvis.',group:'Glúteos'},
  {name:'Máquina de abductores',sets:3,reps:15,rest:60,note:'Abre las piernas con control y pausa brevemente.',group:'Glúteos'}]},
 {key:'thu',label:'Jueves',focus:'Pecho, hombros y tríceps',cardio:'Caminadora',exercises:[
  {name:'Press de pecho en máquina',sets:3,reps:12,rest:75,note:'Mantén los hombros abajo y controla el regreso.',group:'Pecho'},
  {name:'Aperturas en máquina',sets:3,reps:12,rest:60,note:'Cierra sin golpear las placas y conserva una leve flexión.',group:'Pecho'},
  {name:'Press de hombros',sets:3,reps:10,rest:75,note:'Evita arquear la zona lumbar.',group:'Hombros'},
  {name:'Elevaciones laterales',sets:3,reps:15,rest:60,note:'Eleva hasta la altura de los hombros sin balancearte.',group:'Hombros'},
  {name:'Extensión de tríceps en polea',sets:3,reps:12,rest:60,note:'Mantén los codos pegados al cuerpo.',group:'Tríceps'},
  {name:'Extensión de tríceps sobre cabeza',sets:3,reps:12,rest:60,note:'Controla el movimiento y mantén los codos estables.',group:'Tríceps'}]},
 {key:'fri',label:'Viernes',focus:'Core, pantorrillas y estabilidad',cardio:'Elíptica o escaladora',exercises:[
  {name:'Crunch en máquina',sets:3,reps:15,rest:45,note:'Flexiona el tronco sin tirar del cuello.',group:'Core'},
  {name:'Plancha',sets:3,reps:35,rest:45,note:'Mantén una línea recta; registra segundos en lugar de repeticiones.',group:'Core'},
  {name:'Elevación de piernas',sets:3,reps:12,rest:45,note:'Evita despegar la zona lumbar del apoyo.',group:'Core'},
  {name:'Pallof press',sets:3,reps:12,rest:45,note:'Resiste la rotación y mantén la pelvis estable.',group:'Estabilidad'},
  {name:'Elevación de pantorrillas',sets:4,reps:15,rest:45,note:'Completa el recorrido y pausa arriba.',group:'Pantorrillas'},
  {name:'Bird dog',sets:3,reps:10,rest:45,note:'Extiende brazo y pierna contrarios sin mover la pelvis.',group:'Estabilidad'}]}
];
const env=(import.meta as any).env;
const supabase:SupabaseClient|null=env.VITE_SUPABASE_URL&&env.VITE_SUPABASE_ANON_KEY?createClient(env.VITE_SUPABASE_URL,env.VITE_SUPABASE_ANON_KEY):null;
const todayKey=()=>new Date().toISOString().slice(0,10);
const localKey='mi-entrenamiento-v1';
const profilesKey='mi-entrenamiento-perfiles-v1';
const profileStorageKey=(id:string)=>localKey+'-'+id;
function App(){
 const [dayIndex,setDayIndex]=useState(Math.max(0,Math.min(4,(new Date().getDay()+6)%7)));
 const [date,setDate]=useState(todayKey());
 const [records,setRecords]=useState<Saved[]>([]);
 const [profiles,setProfiles]=useState<{id:string,name:string}[]>([]);
 const [profileId,setProfileId]=useState('');
 const [profileDraft,setProfileDraft]=useState('');
 const [showProfile,setShowProfile]=useState(false);
 const [user,setUser]=useState<any>(null);
 const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
 const [authMode,setAuthMode]=useState<'login'|'signup'>('login');
 const [authBusy,setAuthBusy]=useState(false); const [message,setMessage]=useState('');
 const [tab,setTab]=useState<'plan'|'history'|'progress'>('plan');
 const [timer,setTimer]=useState(0); const [timerRunning,setTimerRunning]=useState(false);
 const [expanded,setExpanded]=useState<string|null>(days[0].exercises[0].name);
 const [saving,setSaving]=useState(false); const [custom,setCustom]=useState('');
 const [showAdd,setShowAdd]=useState(false);
 const day=days[dayIndex];
 const isCloud=!!supabase&&!!user;
 useEffect(()=>{if('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{});},[]);
 useEffect(()=>{const savedProfiles=JSON.parse(localStorage.getItem(profilesKey)||'[]') as {id:string,name:string}[];setProfiles(savedProfiles);const active=localStorage.getItem('mi-entrenamiento-perfil-activo');if(active&&savedProfiles.some(p=>p.id===active)){setProfileId(active);const raw=localStorage.getItem(profileStorageKey(active));if(raw){try{setRecords(JSON.parse(raw))}catch{}}}else{const legacy=localStorage.getItem(localKey);if(legacy&&!savedProfiles.length){const id='perfil-'+Date.now();const first={id,name:'Mi perfil'};localStorage.setItem(profilesKey,JSON.stringify([first]));localStorage.setItem('mi-entrenamiento-perfil-activo',id);localStorage.setItem(profileStorageKey(id),legacy);setProfiles([first]);setProfileId(id);try{setRecords(JSON.parse(legacy))}catch{}}else setShowProfile(true)}
  if(!supabase)return;
  supabase.auth.getSession().then(({data})=>setUser(data.session?.user??null));
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setUser(s?.user??null));
  return()=>subscription.unsubscribe();
 },[]);
 useEffect(()=>{if(!supabase||!user)return;supabase.from('training_sessions').select('*').order('training_date',{ascending:false}).limit(500).then(({data,error})=>{if(error)setMessage('No se pudo cargar la nube: '+error.message);else setRecords((data||[]) as Saved[])})},[user]);
 useEffect(()=>{if(profileId&&!isCloud)localStorage.setItem(profileStorageKey(profileId),JSON.stringify(records))},[records,isCloud,profileId]);
 useEffect(()=>{if(!timerRunning)return;const id=window.setInterval(()=>setTimer(t=>{if(t<=1){setTimerRunning(false);return 0}return t-1}),1000);return()=>window.clearInterval(id)},[timerRunning]);
 const dayRecords=records.filter(r=>r.training_date===date&&r.day_key===day.key);
 const completed=dayRecords.reduce((n,r)=>n+r.sets.filter(s=>s.done).length,0);
 const total=day.exercises.reduce((n,e)=>n+e.sets,0);
 const updateRecord=(ex:Exercise,sets:SetEntry[])=>{setRecords(prev=>{const idx=prev.findIndex(r=>r.training_date===date&&r.day_key===day.key&&r.exercise_name===ex.name);const item={...(idx>=0?prev[idx]:{}),training_date:date,day_key:day.key,exercise_name:ex.name,sets};if(idx<0)return [...prev,item];const next=[...prev];next[idx]=item;return next})};
 const getSets=(ex:Exercise):SetEntry[]=>{const found=dayRecords.find(r=>r.exercise_name===ex.name);return found?.sets||Array.from({length:ex.sets},()=>({reps:ex.reps,weight:0,done:false}))};
 const save=async()=>{setSaving(true);setMessage('');if(isCloud){for(const r of dayRecords){const {data:existing}=await supabase!.from('training_sessions').select('id').eq('user_id',user.id).eq('training_date',r.training_date).eq('day_key',r.day_key).eq('exercise_name',r.exercise_name).maybeSingle();const payload={user_id:user.id,training_date:r.training_date,day_key:r.day_key,exercise_name:r.exercise_name,sets:r.sets,updated_at:new Date().toISOString()};const res=existing?.id?await supabase!.from('training_sessions').update(payload).eq('id',existing.id):await supabase!.from('training_sessions').insert(payload);if(res.error){setMessage('Error guardando: '+res.error.message);setSaving(false);return}}setMessage('Entrenamiento sincronizado con tu cuenta.')}else setMessage('Guardado en este dispositivo. Configura tu cuenta para sincronizar entre celulares.');setSaving(false)};
 const auth=async(e:React.FormEvent)=>{e.preventDefault();if(!supabase){setMessage('La sincronización aún no está configurada. Puedes usar el modo local.');return}setAuthBusy(true);setMessage('');const result=authMode==='signup'?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password});if(result.error)setMessage(result.error.message);else if(authMode==='signup'&&!result.data.session)setMessage('Revisa tu correo para confirmar la cuenta.');else setUser(result.data.user);setAuthBusy(false)};
 const signOut=async()=>{await supabase?.auth.signOut();setUser(null)};
 const allDone=records.reduce((n,r)=>n+r.sets.filter(s=>s.done).length,0);
 const workoutDays=new Set(records.filter(r=>r.sets.some(s=>s.done)).map(r=>r.training_date)).size;
 const history=useMemo(()=>[...records].filter(r=>r.sets.some(s=>s.done)).sort((a,b)=>b.training_date.localeCompare(a.training_date)),[records]);
 const startRest=(seconds:number)=>{setTimer(seconds);setTimerRunning(true)};
 const createProfile=()=>{const name=profileDraft.trim();if(!name)return;const id='perfil-'+Date.now()+'-'+Math.random().toString(36).slice(2,7);const next=[...profiles,{id,name}];setProfiles(next);localStorage.setItem(profilesKey,JSON.stringify(next));localStorage.setItem('mi-entrenamiento-perfil-activo',id);setProfileId(id);setRecords([]);setProfileDraft('');setShowProfile(false)};
 const changeProfile=(id:string)=>{localStorage.setItem('mi-entrenamiento-perfil-activo',id);setProfileId(id);const raw=localStorage.getItem(profileStorageKey(id));try{setRecords(raw?JSON.parse(raw):[])}catch{setRecords([])}setShowProfile(false);setTab('plan')};
 const addExercise=()=>{if(!custom.trim())return;const ex={name:custom.trim(),sets:3,reps:12,rest:60,note:'Ejercicio añadido por ti. Ajusta las series y la carga según tu objetivo.',group:'Personalizado'};day.exercises.push(ex);setCustom('');setShowAdd(false);setExpanded(ex.name)};
 const removeExercise=(name:string)=>{day.exercises=day.exercises.filter(e=>e.name!==name);setRecords(p=>p.filter(r=>!(r.training_date===date&&r.day_key===day.key&&r.exercise_name===name)));setExpanded(null)};
 const fmt=(n:number)=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 return <div className="app-shell">
  <aside className="sidebar"><div className="brand"><div className="brand-mark"><Dumbbell size={22}/></div><div><b>MI ENTRENAMIENTO</b><small>FUERZA · CONSTANCIA · PROGRESO</small></div></div>
   <div className="side-label">MENÚ PRINCIPAL</div>
   <button className={tab==='plan'?'nav active':'nav'} onClick={()=>setTab('plan')}><CalendarDays/>Mi rutina</button>
   <button className={tab==='history'?'nav active':'nav'} onClick={()=>setTab('history')}><History/>Historial</button>
   <button className={tab==='progress'?'nav active':'nav'} onClick={()=>setTab('progress')}><BarChart3/>Mi progreso</button>
   <div className="side-bottom"><div className="sync-card"><ShieldCheck size={18}/><div><b>{isCloud?'Datos sincronizados':'Modo dispositivo'}</b><small>{isCloud?'Tu cuenta está conectada':supabase?'Inicia sesión para sincronizar':'La nube requiere configuración'}</small></div></div>{user&&<button className="nav" onClick={signOut}><LogOut/>Cerrar sesión</button>}</div>
  </aside>
  <main className="main"><header className="topbar"><div><span className="eyebrow">TU ESPACIO DE ENTRENAMIENTO</span><h1>{tab==='plan'?'Vamos a entrenar':tab==='history'?'Historial de actividad':'Seguimiento de progreso'}</h1></div><div className="top-actions"><span className="today-pill"><span className="live-dot"/>{new Date().toLocaleDateString('es-CO',{weekday:'short',day:'numeric',month:'short'})}</span><button className="avatar" title="Cambiar perfil" onClick={()=>{setProfileDraft('');setShowProfile(true)}}><UserRound size={19}/></button></div></header>
  {!supabase&&<div className="notice"><ShieldCheck size={17}/><span>Modo local activo: tus registros quedan guardados en este celular. Para sincronizarlos con otros dispositivos, falta conectar Supabase.</span></div>}
  {message&&<div className="toast"><span>{message}</span><button onClick={()=>setMessage('')}><X size={16}/></button></div>}
  {tab==='plan'&&<><section className="hero"><div><span className="eyebrow light">PLAN SEMANAL · LUNES A VIERNES</span><h2>Un día a la vez.<br/><em>Un avance a la vez.</em></h2><p>Registra tus cargas, completa tus series y construye tu progreso.</p><div className="hero-stats"><div><b>{completed}<small> / {total}</small></b><span>Series completadas</span></div><div><b>{day.exercises.length}</b><span>Ejercicios del día</span></div></div></div><div className="hero-art"><div className="orb orb-one"/><div className="orb orb-two"/><Dumbbell size={112} strokeWidth={1.1}/><span className="art-caption">KEEP<br/>MOVING</span></div></section>
   <section className="day-row">{days.map((d,i)=><button key={d.key} onClick={()=>{setDayIndex(i);setExpanded(d.exercises[0]?.name||null)}} className={i===dayIndex?'day-chip selected':'day-chip'}><span>{d.label.slice(0,3).toUpperCase()}</span><b>{d.label}</b><small>{d.focus.split(' y ')[0]}</small></button>)}</section>
   <div className="section-heading"><div><span className="eyebrow">TU PLAN DE HOY</span><h2>{day.focus}</h2></div><label className="date-control"><CalendarDays size={16}/><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label></div>
   <div className="workout-layout"><section className="exercise-list">{day.exercises.map((ex,i)=>{const sets=getSets(ex);const done=sets.filter(s=>s.done).length;const open=expanded===ex.name;return <article className={'exercise-card '+(open?'opened':'')} key={ex.name}><button className="exercise-head" onClick={()=>setExpanded(open?null:ex.name)}><div className="exercise-number">{String(i+1).padStart(2,'0')}</div><div className="exercise-title"><b>{ex.name}</b><span>{ex.group} · {ex.sets} series × {ex.reps}{ex.name==='Plancha'?' seg':' reps'}</span></div><div className="exercise-progress">{done}/{sets.length}</div><ChevronDown className={open?'rotated':''}/></button>{open&&<div className="exercise-body"><p className="exercise-note">{ex.note}</p><div className="sets-header"><span>SERIE</span><span>REPS</span><span>PESO (KG)</span><span>LISTO</span></div>{sets.map((s,j)=><div className={'set-row '+(s.done?'set-done':'')} key={j}><b>{String(j+1).padStart(2,'0')}</b><input aria-label="Repeticiones" type="number" min="0" value={s.reps} onChange={e=>{const n=[...sets];n[j]={...s,reps:Number(e.target.value)};updateRecord(ex,n)}}/><input aria-label="Peso en kilogramos" type="number" min="0" step=".5" placeholder="0" value={s.weight||''} onChange={e=>{const n=[...sets];n[j]={...s,weight:Number(e.target.value)};updateRecord(ex,n)}}/><button className={'check-set '+(s.done?'checked':'')} onClick={()=>{const n=[...sets];n[j]={...s,done:!s.done};updateRecord(ex,n);if(!s.done)startRest(ex.rest)}}>{s.done?<Check size={16}/>:<span/>}</button></div>)}<div className="exercise-footer"><button className="text-button" onClick={()=>updateRecord(ex,[...sets,{reps:ex.reps,weight:sets[sets.length-1]?.weight||0,done:false}])}><Plus size={15}/> Añadir serie</button><span><Clock3 size={14}/> Descanso: {ex.rest} s</span><button className="remove-button" onClick={()=>removeExercise(ex.name)} title="Quitar ejercicio"><Trash2 size={15}/></button></div></div>}</article>})}
    <button className="add-exercise" onClick={()=>setShowAdd(true)}><Plus size={18}/> Añadir ejercicio</button>
    <div className="cardio-card"><div className="cardio-icon"><Activity/></div><div><span className="eyebrow">PARA CERRAR</span><b>Cardio · {day.cardio}</b><small>20 minutos · Intensidad moderada</small></div><span className="cardio-time">20'<Flame size={16}/></span></div>
    <button className="save-button" onClick={save} disabled={saving}><Save size={18}/>{saving?'Guardando…':'Guardar entrenamiento'}</button>
   </section>
   <aside className="right-column"><div className="timer-card"><div className="timer-top"><span className="eyebrow light">TEMPORIZADOR</span><TimerReset size={19}/></div><div className="timer-ring"><div><strong>{fmt(timer)}</strong><small>{timerRunning?'DESCANSO EN CURSO':'TIEMPO DE DESCANSO'}</small></div></div><div className="timer-actions"><button onClick={()=>setTimerRunning(!timerRunning)} className="timer-play">{timerRunning?<span>PAUSAR</span>:<><Play size={14} fill="currentColor"/> INICIAR</>}</button><button onClick={()=>{setTimer(0);setTimerRunning(false)}} className="timer-reset">REINICIAR</button></div><div className="quick-times">{[30,45,60,90].map(t=><button key={t} onClick={()=>{setTimer(t);setTimerRunning(false)}}>{t}s</button>)}</div></div>
    <div className="tip-card"><div className="tip-icon"><Activity size={18}/></div><span className="eyebrow">RECUERDA</span><h3>La técnica va primero.</h3><p>Prioriza un movimiento controlado. Aumenta el peso solo cuando completes las repeticiones con buena técnica.</p></div>
    <div className="mini-progress"><div className="mini-title"><b>Tu sesión</b><span>{Math.round(total?completed/total*100:0)}%</span></div><div className="progress-track"><i style={{width:(total?completed/total*100:0)+'%'}}/></div><small>{completed} de {total} series completadas</small></div>
   </aside></div>
   {showAdd&&<div className="modal-backdrop" onClick={()=>setShowAdd(false)}><form className="modal" onSubmit={e=>{e.preventDefault();addExercise()}} onClick={e=>e.stopPropagation()}><button type="button" className="modal-close" onClick={()=>setShowAdd(false)}><X/></button><span className="eyebrow">PERSONALIZA TU RUTINA</span><h2>Agregar ejercicio</h2><label>Nombre del ejercicio<input autoFocus value={custom} onChange={e=>setCustom(e.target.value)} placeholder="Ej. Sentadilla búlgara"/></label><button className="save-button" type="submit"><Plus size={17}/>Agregar a {day.label}</button></form></div>}
  </>}
  {tab==='history'&&<section className="content-panel"><div className="section-heading"><div><span className="eyebrow">REGISTRO PERSONAL</span><h2>Tus entrenamientos</h2></div><span className="count-pill">{history.length} registros</span></div>{history.length===0?<div className="empty-state"><History size={34}/><h3>Aún no hay entrenamientos guardados</h3><p>Cuando marques series como completadas, aparecerán aquí.</p><button onClick={()=>setTab('plan')}>Ir a mi rutina</button></div>:<div className="history-list">{history.map((r,i)=><div className="history-item" key={i}><div className="history-date"><b>{new Date(r.training_date+'T12:00:00').toLocaleDateString('es-CO',{day:'2-digit'})}</b><small>{new Date(r.training_date+'T12:00:00').toLocaleDateString('es-CO',{month:'short',year:'numeric'})}</small></div><div className="history-info"><b>{r.exercise_name}</b><span>{days.find(d=>d.key===r.day_key)?.label||'Rutina'} · {r.sets.filter(s=>s.done).length} series completadas</span></div><div className="history-weight"><Weight size={15}/>{Math.max(0,...r.sets.map(s=>s.weight))} kg</div></div>)}</div>}</section>}
  {tab==='progress'&&<section className="content-panel"><span className="eyebrow">CONSTANCIA QUE SE CONSTRUYE</span><h2>Tu progreso</h2><div className="metric-grid"><div className="metric-card"><div><Activity/></div><strong>{workoutDays}</strong><span>Días entrenados</span></div><div className="metric-card"><div><Check/></div><strong>{allDone}</strong><span>Series completadas</span></div><div className="metric-card"><div><Dumbbell/></div><strong>{records.length}</strong><span>Registros guardados</span></div></div><h3 className="subheading">Actividad reciente</h3>{history.length===0?<p className="muted">Completa y guarda tus primeras series para ver tu evolución.</p>:<div className="chart-bars">{history.slice(0,10).reverse().map((r,i)=><div className="bar-col" key={i}><div className="bar" style={{height:Math.max(12,r.sets.filter(s=>s.done).length*16)+'px'}}/><small>{new Date(r.training_date+'T12:00:00').toLocaleDateString('es-CO',{day:'2-digit',month:'short'})}</small></div>)}</div>}<p className="muted footnote">Los indicadores se calculan con los registros que guardes en la aplicación.</p></section>}
  <footer>MI ENTRENAMIENTO <span>·</span> HECHO PARA AVANZAR</footer>
  </main>
  {showProfile&&<div className="modal-backdrop"><div className="modal profile-modal"><span className="eyebrow">PERFIL PERSONAL</span><h2>{profileId?'¿Quién va a entrenar?':'Crea tu perfil'}</h2><p className="profile-help">Cada persona tendrá sus propios entrenamientos y registros en este dispositivo.</p>{profiles.map(p=><button key={p.id} className="profile-choice" onClick={()=>changeProfile(p.id)}><UserRound size={17}/>{p.name}<ArrowRight size={16}/></button>)}<form onSubmit={e=>{e.preventDefault();createProfile()}}><label>Nombre de la persona<input autoFocus value={profileDraft} onChange={e=>setProfileDraft(e.target.value)} placeholder="Escribe tu nombre" maxLength={50}/></label><button className="save-button" type="submit" disabled={!profileDraft.trim()}><Plus size={17}/>Crear perfil</button></form></div></div>}
  {!user&&supabase&&<div className="auth-fab" onClick={()=>document.getElementById('auth-panel')?.classList.toggle('show')}><UserRound size={18}/><span>Sincronizar</span></div>}
  {!user&&supabase&&<div id="auth-panel" className="auth-panel"><button className="modal-close" onClick={()=>document.getElementById('auth-panel')?.classList.remove('show')}><X/></button><span className="eyebrow">CUENTA PERSONAL</span><h3>{supabase?'Sincroniza tus entrenamientos':'Activa la sincronización'}</h3>{supabase?<form onSubmit={auth}><input type="email" required placeholder="Correo electrónico" value={email} onChange={e=>setEmail(e.target.value)}/><input type="password" required minLength={6} placeholder="Contraseña" value={password} onChange={e=>setPassword(e.target.value)}/><button className="save-button" disabled={authBusy}>{authBusy?'Un momento…':authMode==='login'?'Iniciar sesión':'Crear cuenta'}</button><button type="button" className="text-button" onClick={()=>setAuthMode(authMode==='login'?'signup':'login')}>{authMode==='login'?'Crear una cuenta':'Ya tengo cuenta'}</button></form>:<p>Para usar la misma cuenta en Android y iPhone, configura las variables de Supabase siguiendo el README del repositorio.</p>}</div>}
 </div>
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
