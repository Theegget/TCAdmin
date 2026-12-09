import React,{useState,useEffect,useRef} from "react";
import {FileCheck2,RefreshCw,AlertCircle} from "lucide-react";

export default function MusicApprovals({token}){
 const [items,setItems]=useState([]),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(""),[previews,setPreviews]=useState({});
 const urls=useRef(new Set());
 useEffect(()=>()=>{for(const url of urls.current)URL.revokeObjectURL(url);urls.current.clear()},[]);
 async function request(query="",options={}){
  const r=await fetch("/api/admin/music-approvals"+query,{...options,headers:{Authorization:"Bearer "+token,...options.headers}});
  if(!r.ok){const d=await r.json().catch(()=>({}));throw Error(d.message||d.error||"Request failed ("+r.status+")");}
  return r;
 }
 async function load(){setBusy(true);setError("");try{const r=await request();const d=await r.json();setItems(d.tracks||[]);}catch(e){setError(e.message);}finally{setBusy(false);}}
 useEffect(()=>{load()},[token]);
 async function review(id,kind){setBusy(true);setError("");try{const r=await request("?id="+encodeURIComponent(id)+"&kind="+kind);const blob=await r.blob();if(kind==="audio"&&!["audio/ogg","audio/mpeg"].includes(blob.type)||kind==="texture"&&blob.type!=="image/png")throw Error("Unexpected review file type.");const url=URL.createObjectURL(blob);urls.current.add(url);setPreviews(p=>({...p,[id+kind]:url}));}catch(e){setError(e.message);}finally{setBusy(false);}}
 async function approve(id){if(!window.confirm("Approve this submission and publish its files?"))return;setBusy(true);setError("");setNotice("");try{await request("",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,status:"approved"})});setNotice("Music approved and published.");await load();}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <section className="tcadmin-panel">
 <div className="tcadmin-panel-title"><div><FileCheck2 size={19}/><div><h2>Approval</h2><p>Review TC Music submissions before they become public.</p></div></div><button className="tcadmin-refresh" disabled={busy} onClick={load}><RefreshCw size={14}/> Refresh</button></div>
 {error&&<div className="tcadmin-error"><AlertCircle size={17}/>{error}</div>}{notice&&<div className="tcadmin-notice">{notice}</div>}
 <div className="tcadmin-verification-list">{items.map(t=><article className="tcadmin-verification-request" key={t.id}>
 <div className="tcadmin-verification-request-heading"><div><strong>{t.title}</strong><span>{t.artist} · {t.disc?"Minecraft disc requested":"Music only"}</span></div><span className="tcadmin-role-chip">{t.status}</span></div>
 <p>{t.description}</p><small>Submission {t.id}</small>
 {previews[t.id+"audio"]&&<audio controls src={previews[t.id+"audio"]} style={{display:"block",width:"100%",margin:"12px 0"}}/>}
 {previews[t.id+"texture"]&&<img src={previews[t.id+"texture"]} alt="Submitted disc texture" style={{display:"block",maxWidth:128,maxHeight:128,margin:"12px 0"}}/>}
 {["pending","approving"].includes(t.status)&&<div className="tcadmin-verification-request-actions"><button className="tcadmin-secondary" disabled={busy} onClick={()=>review(t.id,"audio")}>Review audio</button>{t.texture_name&&<button className="tcadmin-secondary" disabled={busy} onClick={()=>review(t.id,"texture")}>Review disc texture</button>}<button className="tcadmin-save" disabled={busy||t.status==="pending"&&(!previews[t.id+"audio"]||(t.texture_name&&!previews[t.id+"texture"]))} onClick={()=>approve(t.id)}>{t.status==="approving"?"Retry approval":"Approve"}</button></div>}
 </article>)}</div>
 {!items.length&&!error&&<div className="tcadmin-muted">{busy?"Loading submissions…":"No pending music submissions."}</div>}
 </section>;
}
