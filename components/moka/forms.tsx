'use client'
/* eslint-disable react/no-unescaped-entities */
import { useEffect, useRef, useState, type FormEvent } from 'react'

export function NewsletterSignup({source='site'}:{source?:string}){
 const [email,setEmail]=useState('')
 const [consent,setConsent]=useState(false)
 const [website,setWebsite]=useState('')
 const [busy,setBusy]=useState(false)
 const [feedback,setFeedback]=useState('')
 const [success,setSuccess]=useState(false)
 async function submit(e:FormEvent<HTMLFormElement>){
   e.preventDefault();setBusy(true);setFeedback('')
   try{
     const r=await fetch('/api/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,consent,website,source})})
     const data=await r.json()
     if(!r.ok||!data.ok)throw new Error(data.message||'Impossible de confirmer l’inscription.')
     setSuccess(true);setFeedback(data.message)
   }catch(err){setFeedback(err instanceof Error?err.message:'Le formulaire est temporairement indisponible.')}
   finally{setBusy(false)}
 }
 return <div className="mk-signup">
   <span className="mk-eyebrow">Les notes de Moka</span>
   <h3>Une idée à appliquer.<br/><em>Dans ta boîte mail.</em></h3>
   <p>Les nouveaux contenus, les ressources et les prochaines rencontres. Inscription gratuite, désinscription sur demande.</p>
   {success?<p role="status" className="mk-form-success">{feedback}</p>:
   <form onSubmit={submit}>
     <div className="mk-signup-row"><label className="mk-sr-only" htmlFor={'mk-email-'+source}>Ton adresse e-mail</label><input id={'mk-email-'+source} type="email" required maxLength={254} autoComplete="email" placeholder="ton@email.com" value={email} onChange={e=>setEmail(e.target.value)}/><button disabled={busy||!consent} type="submit">{busy?'Envoi…':'Je m’inscris ↗'}</button></div>
     <label className="mk-form-consent"><input type="checkbox" checked={consent} required onChange={e=>setConsent(e.target.checked)}/><span>J’accepte de recevoir les nouveaux contenus de MOKA par e-mail. <a href="/confidentialite">Confidentialité</a>.</span></label>
     <div className="mk-form-honeypot" aria-hidden="true"><label>Website<input value={website} tabIndex={-1} autoComplete="off" onChange={e=>setWebsite(e.target.value)}/></label></div>
     {feedback&&<p className="mk-form-error" role="alert">{feedback}</p>}
   </form>}
 </div>
}

type ContactValues={name:string;email:string;phone:string;organization:string;type:string;message:string;budget:string;eventDate:string;website:string;consent:boolean}
const initial:ContactValues={name:'',email:'',phone:'',organization:'',type:'',message:'',budget:'',eventDate:'',website:'',consent:false}
const options=['Partenariat de marque','Conférence / événement','Projet business','Autre']
const questions=['Qu’est-ce que tu veux faire avec Moka ?','Parle-moi de ton projet.','Comment tu t’appelles ?','À quelle adresse peut-on te répondre ?']

export function ContactForm(){
 const [values,setValues]=useState<ContactValues>(initial)
 const [step,setStep]=useState(0)
 const [busy,setBusy]=useState(false)
 const [reference,setReference]=useState('')
 const [error,setError]=useState('')
 const heading=useRef<HTMLHeadingElement>(null)
 const mounted=useRef(false)
 const requestId=useRef('')
 const set=(field:keyof ContactValues,value:string|boolean)=>setValues(v=>({...v,[field]:value}))
 useEffect(()=>{if(mounted.current)heading.current?.focus();else mounted.current=true},[step])
 const mailto='mailto:yakoumobi@gmail.com?subject='+encodeURIComponent('Collaboration — '+values.type)+'&body='+encodeURIComponent('Nom : '+values.name+'\nE-mail : '+values.email+'\nProjet : '+values.message)
 async function submit(e:FormEvent<HTMLFormElement>){
   e.preventDefault()
   if(busy)return
   if(step===0){if(values.type)setStep(1);return}
   if(step===1){if(values.message.trim().length>=20)setStep(2);return}
   if(step===2){if(values.name.trim().length>=2)setStep(3);return}
   if(!values.consent)return
   setBusy(true);setError('')
   try{
     if(!requestId.current)requestId.current=crypto.randomUUID()
     const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...values,requestId:requestId.current})})
     const result=await response.json()
     if(!response.ok||!result.ok)throw new Error(result.message||'Impossible de confirmer la demande.')
     setReference(result.reference)
   }catch(err){setError(err instanceof Error?err.message:'Formulaire indisponible.')}
   finally{setBusy(false)}
 }
 if(reference)return <div className="mk-contact-success" role="status"><span>✓</span><h3>DEMANDE ENREGISTRÉE.</h3><p>Merci ! Ta proposition a été enregistrée sous la référence <strong>{reference}</strong>. Nous reviendrons vers toi si elle correspond aux projets en cours.</p></div>
 return <form id="collaboration" className="mk-contact-form" onSubmit={submit} style={{maxWidth:660,scrollMarginTop:100}}>
   <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',fontSize:13,color:'#59624c',fontWeight:600}}><span>ÉTAPE {step+1} SUR {questions.length}</span><span>{Math.round((step+1)/questions.length*100)} %</span></div>
   <div role="progressbar" aria-label="Avancement" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={step+1} style={{display:'flex',gap:6}}>
     {questions.map((_,i)=><span key={i} style={{height:5,flex:1,borderRadius:8,background:i<=step?'#638132':'#cdd3c4'}}/>)}
   </div>
   <h3 ref={heading} tabIndex={-1} style={{fontSize:'clamp(24px,5vw,36px)',letterSpacing:'-.035em',lineHeight:1.2,margin:0,outlineOffset:6}}>{questions[step]}</h3>
   {step===0&&<div style={{display:'grid',gap:10}}>{options.map(option=><button type="button" key={option} onClick={()=>{set('type',option);setError('');setStep(1)}} style={{textAlign:'left',background:values.type===option?'#dce9cf':'#f4f5ef',border:'1px solid #a4ad97',borderRadius:8,minHeight:56,padding:'14px 18px',color:'#20251e',fontSize:16,fontWeight:600,cursor:'pointer'}}>{option}</button>)}</div>}
   {step===1&&<label htmlFor="mk-brief"><span style={{fontSize:14,fontWeight:400}}>Ton objectif, ta marque et, si tu les connais, ton budget ou ta date.</span><textarea id="mk-brief" aria-label="Décris ton projet" required minLength={20} maxLength={3500} rows={5} value={values.message} onChange={e=>set('message',e.target.value)} placeholder="Je souhaiterais…"/></label>}
   {step===2&&<label htmlFor="mk-contact-name"><span style={{fontSize:14}}>Ton nom et prénom</span><input id="mk-contact-name" autoComplete="name" required minLength={2} maxLength={100} value={values.name} onChange={e=>set('name',e.target.value)} placeholder="Nom et prénom"/></label>}
   {step===3&&<>
     <label htmlFor="mk-contact-email"><span style={{fontSize:14}}>Ton e-mail professionnel</span><input id="mk-contact-email" autoComplete="email" type="email" required maxLength={254} value={values.email} onChange={e=>set('email',e.target.value)} placeholder="email@entreprise.com"/></label>
     <label className="mk-form-consent"><input type="checkbox" required checked={values.consent} onChange={e=>set('consent',e.target.checked)}/><span>J’accepte l’utilisation de ces informations pour étudier ma demande et me recontacter. <a href="/confidentialite" target="_blank" rel="noreferrer">Confidentialité</a>.</span></label>
   </>}
   <div className="mk-form-honeypot" aria-hidden="true"><label>Site web<input tabIndex={-1} autoComplete="off" value={values.website} onChange={e=>set('website',e.target.value)}/></label></div>
   {error&&<div role="alert" className="mk-form-error">{error}<p>Si nécessaire, <a href={mailto}>envoie ton brief directement par e-mail ↗</a>.</p></div>}
   {step>0&&<div style={{display:'flex',gap:12,alignItems:'center',justifyContent:'space-between',flexWrap:'wrap'}}>
      <button type="button" disabled={busy} onClick={()=>{setError('');setStep(s=>s-1)}} style={{border:0,background:'transparent',color:'#59624c',fontWeight:600,padding:'12px 0',cursor:'pointer'}}>← Retour</button>
      <button type="submit" className="mk-contact-submit" disabled={busy||(step===1&&values.message.trim().length<20)||(step===2&&values.name.trim().length<2)||(step===3&&(!values.email.trim()||!values.consent))}>{busy?'ENREGISTREMENT…':step===3?'ENVOYER MA PROPOSITION':'CONTINUER'} </button>
   </div>}
 </form>
}
