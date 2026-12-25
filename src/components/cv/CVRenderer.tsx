import { displayName, expDates, hasAny, initials, nameLines, splitItems } from "@/lib/cv-helpers";
import type { CVData, Palette, TemplateId } from "@/lib/types";
import React from "react";
// @ts-ignore: CSS side-effect imports are handled by the bundler.
import "./cv.css";

const PATHS: Record<string, React.ReactNode> = {
  pin:(<><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.4"/></>),
  phone:(<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2 4.1 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8 11.5a16 16 0 0 0 6 6l1.1-1.1a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2z"/>),
  mail:(<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>),
  globe:(<><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19"/><path d="M12 2.5c2.6 2.5 4 5.9 4 9.5s-1.4 7-4 9.5c-2.6-2.5-4-5.9-4-9.5s1.4-7 4-9.5z"/></>),
  github:(<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>),
  linkedin:(<><rect x="2.5" y="9" width="5.5" height="11.5"/><circle cx="5.2" cy="4.5" r="2"/><path d="M10 9h4v2c.6-1.1 2.1-2.2 4.1-2.2 3 0 4.4 1.9 4.4 5.2v6.5h-4v-6c0-1.5-.5-2.6-2-2.6S14 16 14 17.3v3.2h-4z"/></>),
};
const Icon=({n}:{n:string})=>(<svg className="cv-icn" viewBox="0 0 24 24" aria-hidden>{PATHS[n]??PATHS.globe}</svg>);
const linkIcon=(l:string)=>{const x=(l||"").toLowerCase();return x.includes("git")?"github":x.includes("link")?"linkedin":"globe";};
type P={d:CVData};
const Photo=({d,cls}:{d:CVData;cls?:string})=>d.photo
  ?<img className={"photo "+(cls||"")} src={d.photo} alt=""/>
  :<div className={"mono "+(cls||"")}>{initials(d)}</div>;
function contactItems(d:CVData){
  const r:{ic:string;v:string}[]=[];
  if(d.location)r.push({ic:"pin",v:d.location});
  if(d.phone)r.push({ic:"phone",v:d.phone});
  if(d.email)r.push({ic:"mail",v:d.email});
  d.links.forEach(k=>{if(k.value)r.push({ic:linkIcon(k.label),v:k.value});});
  return r;
}
const ContactsStacked=({d}:P)=>(<>{contactItems(d).map((c,i)=>(<div className="ci" key={i}><Icon n={c.ic}/><span>{c.v}</span></div>))}</>);
const ContactsRow=({d}:P)=>(<div className="ctrow">{contactItems(d).map((c,i)=>(<span key={i}><Icon n={c.ic}/>{c.v}</span>))}</div>);
const ContactsInline=({d}:P)=>(<div className="ctrow">{contactItems(d).map((c,i,a)=>(<React.Fragment key={i}>{c.v}{i<a.length-1?"   ·   ":""}</React.Fragment>))}</div>);
const SkillsChips=({d,cls="chip"}:{d:CVData;cls?:string})=>(<>{d.skillGroups.filter(g=>g.items.trim()).map((g,i)=>(<div className="skg" key={i}><span className="lbl">{g.label}</span><div className="chips">{splitItems(g.items).map((x,j)=><span className={cls} key={j}>{x}</span>)}</div></div>))}</>);
const SkillsPills=({d}:P)=>(<>{d.skillGroups.filter(g=>g.items.trim()).map((g,i)=>(<div className="skg" key={i}><span className="lbl">{g.label}</span><div className="pills">{splitItems(g.items).map((x,j)=><span className="pill" key={j}>{x}</span>)}</div></div>))}</>);
const SkillsText=({d}:P)=>(<>{d.skillGroups.filter(g=>g.items.trim()).map((g,i)=>(<div className="skg" key={i}><span className="lbl">{g.label}</span><span className="it">{g.items}</span></div>))}</>);
const Langs=({d}:P)=>(<>{d.languages.filter(l=>l.name.trim()).map((l,i)=>(<div className="lang" key={i}><span>{l.name}</span><span className="lv">{l.level}</span></div>))}</>);
const Edu=({d}:P)=>(<>{d.education.filter(e=>e.degree.trim()).map((e,i)=>{
  const range=[e.start,e.end].filter(Boolean).join(" – ");
  return(<div className="edu" key={i}><div className="d">{e.degree}</div>
    <div className="m">{e.school}{e.school&&range?" · ":""}{range&&<b>{range}</b>}{e.note&&(e.school||range?" · ":"")+e.note}</div></div>);
})}</>);
const Certs=({d}:P)=>(<>{(d.certifications||[]).filter(c=>c.name.trim()).map((c,i)=>(
  <div className="cert" key={i}><div className="d">{c.name}</div>
    <div className="m">{[c.issuer,c.year].filter(Boolean).join(" · ")}</div></div>))}</>);
const Projects=({d}:P)=>(<>{(d.projects||[]).filter(p=>p.name.trim()).map((p,i)=>(
  <div className="proj" key={i}><div className="pn">{p.name}{p.tech&&<span className="pt"> — {p.tech}</span>}</div>
    {p.description&&<div className="pd">{p.description}</div>}</div>))}</>);
const Bullets=({b}:{b:string[]})=>(<ul>{(b||[]).filter(x=>x.trim()).map((x,i)=><li key={i}>{x}</li>)}</ul>);
const expList=(d:CVData)=>d.experiences.filter(e=>e.role.trim()||e.org.trim());
const hasEdu=(d:CVData)=>hasAny(d.education,e=>!!e.degree.trim());
const hasLang=(d:CVData)=>hasAny(d.languages,l=>!!l.name.trim());
const hasCert=(d:CVData)=>hasAny(d.certifications||[],c=>!!c.name.trim());
const hasProject=(d:CVData)=>hasAny(d.projects||[],p=>!!p.name.trim());

/* Sections communes */
const MainSections=({d}:P)=>(<>
  <h2>Expérience</h2>
  <div className="tl">{expList(d).map((e,i)=>(<div className="job" key={i}><div className="jr">{e.role}</div>
    <div className="jm"><span className="org">{e.org}</span>{e.org&&" · "}<b>{expDates(e)}</b></div><Bullets b={e.bullets}/></div>))}</div>
  {hasEdu(d)&&(<><h2>Formation</h2><Edu d={d}/></>)}
  {hasCert(d)&&(<><h2>Certifications</h2><Certs d={d}/></>)}
  {hasProject(d)&&(<><h2>Projets</h2><Projects d={d}/></>)}
</>);
const MainSectionsFlat=({d}:P)=>(<>
  <h2>Expérience</h2>
  {expList(d).map((e,i)=>(<div className="job" key={i}><div className="jr">{e.role}</div>
    <div className="jm"><span className="org">{e.org}</span>{e.org&&" · "}<b>{expDates(e)}</b></div><Bullets b={e.bullets}/></div>))}
  {hasEdu(d)&&(<><h2>Formation</h2><Edu d={d}/></>)}
  {hasCert(d)&&(<><h2>Certifications</h2><Certs d={d}/></>)}
  {hasProject(d)&&(<><h2>Projets</h2><Projects d={d}/></>)}
</>);

/* ── MODÈLES ── */

function Aurora({d}:P){
  const[l1,l2]=nameLines(d);
  return(
    <div className="cv-root tpl-aurora">
      <aside className="side">
        <Photo d={d}/>
        <h3>Informations personnelles</h3><ContactsStacked d={d}/>
        <h3>Compétences</h3><SkillsChips d={d}/>
        {hasLang(d)&&(<><h3>Langues</h3><Langs d={d}/></>)}
        {d.interests&&(<><h3>Centres d&apos;intérêt</h3><div style={{fontSize:11,color:"#dde5ee",lineHeight:1.5}}>{d.interests}</div></>)}
      </aside>
      <main className="main">
        <div className="name">{l1}{l2&&<><br/>{l2}</>}</div>
        {d.title&&<div className="role">{d.title}</div>}
        {d.summary&&(<><h2 className="profil-h">Profil Professionnel</h2><p className="summary">{d.summary}</p></>)}
        <MainSections d={d}/>
      </main>
    </div>
  );
}

/* Pour Horizon, Spectrum, Vertex : profil-w donne le bon padding au h2 pleine largeur */
const ProfilFull=({d,cls}:{d:CVData;cls:string})=>d.summary?(
  <div className={"profil-w "+cls}>
    <h2 className="profil-h">Profil Professionnel</h2>
    <p className="summary">{d.summary}</p>
  </div>
):null;

function Horizon({d}:P){
  return(
    <div className="cv-root tpl-horizon">
      <header className="band"><Photo d={d}/><div>
        <div className="name">{displayName(d)}</div>
        {d.title&&<div className="role">{d.title}</div>}
        <ContactsRow d={d}/>
      </div></header>
      <ProfilFull d={d} cls="ho-pw"/>
      <div className="body">
        <main><MainSections d={d}/></main>
        <aside>
          <h2>Compétences</h2><SkillsChips d={d}/>
          {hasLang(d)&&(<><h2>Langues</h2><Langs d={d}/></>)}
          {d.interests&&(<><h2>Intérêts</h2><div className="interests">{d.interests}</div></>)}
        </aside>
      </div>
    </div>
  );
}

function Onyx({d}:P){
  return(
    <div className="cv-root tpl-onyx">
      <div className="head">
        <div className="name">{displayName(d)}</div>
        {d.title&&<div className="role">{d.title}</div>}
        <ContactsInline d={d}/>
      </div>
      {d.summary&&(<><h2 className="profil-h">Profil Professionnel</h2><p className="summary">{d.summary}</p></>)}
      <h2>Parcours</h2>
      {expList(d).map((e,i)=>(
        <div className="job" key={i}>
          <div className="jhead"><span className="jr">{e.role}</span><span className="jd">{expDates(e)}</span></div>
          <div className="jm"><span className="org">{e.org}</span></div><Bullets b={e.bullets}/>
        </div>))}
      <div className="grid">
        <div><h2>Compétences</h2><SkillsPills d={d}/></div>
        <div>
          {hasEdu(d)&&(<><h2>Formation</h2><Edu d={d}/></>)}
          {hasCert(d)&&(<><h2>Certifications</h2><Certs d={d}/></>)}
          {hasProject(d)&&(<><h2>Projets</h2><Projects d={d}/></>)}
          {hasLang(d)&&(<><h2>Langues</h2><Langs d={d}/></>)}
        </div>
      </div>
      {d.interests&&(<><h2>Centres d&apos;intérêt</h2><div className="interests">{d.interests}</div></>)}
    </div>
  );
}

function Slate({d}:P){
  return(
    <div className="cv-root tpl-slate">
      <aside className="rail">
        <h3>Coordonnées</h3>
        {d.location&&<div className="ci"><b>Localisation</b>{d.location}</div>}
        {d.phone&&<div className="ci"><b>Téléphone</b>{d.phone}</div>}
        {d.email&&<div className="ci"><b>Email</b>{d.email}</div>}
        {d.links.filter(k=>k.value).map((k,i)=><div className="ci" key={i}><b>{k.label}</b>{k.value}</div>)}
        <h3>Compétences</h3><SkillsText d={d}/>
        {hasLang(d)&&(<><h3>Langues</h3><Langs d={d}/></>)}
        {d.interests&&(<><h3>Intérêts</h3><div className="interests">{d.interests}</div></>)}
      </aside>
      <main className="main">
        <div className="name">{displayName(d)}</div>
        {d.title&&<div className="role">{d.title}</div>}
        <div className="rule"/>
        {d.summary&&(<><h2 className="profil-h">Profil Professionnel</h2><p className="summary">{d.summary}</p></>)}
        <h2>Expérience</h2>
        {expList(d).map((e,i)=>(
          <div className="job" key={i}>
            <div className="jhead"><span className="jr">{e.role}</span><span className="jd">{expDates(e)}</span></div>
            <div className="jm"><span className="org">{e.org}</span></div><Bullets b={e.bullets}/></div>))}
        {hasEdu(d)&&(<><h2>Formation</h2><Edu d={d}/></>)}
        {hasCert(d)&&(<><h2>Certifications</h2><Certs d={d}/></>)}
        {hasProject(d)&&(<><h2>Projets</h2><Projects d={d}/></>)}
      </main>
    </div>
  );
}

function Editorial({d}:P){
  return(
    <div className="cv-root tpl-editorial">
      <div className="head">
        <div className="name">{displayName(d)}</div>
        {d.title&&<div className="role">{d.title}</div>}
        <ContactsInline d={d}/>
      </div>
      {d.summary&&(<><h2 className="profil-h">Profil Professionnel</h2><p className="summary">{d.summary}</p></>)}
      <h2>Expérience</h2>
      {expList(d).map((e,i)=>(
        <div className="job" key={i}>
          <div className="yr">{expDates(e)}</div>
          <div><div className="jr">{e.role}</div><div className="jm"><span className="org">{e.org}</span></div><Bullets b={e.bullets}/></div>
        </div>))}
      <div className="grid">
        <div><h2>Compétences</h2><SkillsPills d={d}/></div>
        <div>
          {hasEdu(d)&&(<><h2>Formation</h2><Edu d={d}/></>)}
          {hasCert(d)&&(<><h2>Certifications</h2><Certs d={d}/></>)}
          {hasProject(d)&&(<><h2>Projets</h2><Projects d={d}/></>)}
          {hasLang(d)&&(<><h2>Langues</h2><Langs d={d}/></>)}
        </div>
      </div>
      {d.interests&&(<><h2>Centres d&apos;intérêt</h2><div className="interests">{d.interests}</div></>)}
    </div>
  );
}

function Chronicle({d}:P){
  return(
    <div className="cv-root tpl-chronicle">
      <div className="head">
        <div><div className="name">{displayName(d)}</div>{d.title&&<div className="role">{d.title}</div>}</div>
        <ContactsInline d={d}/>
      </div>
      {d.summary&&(<><h2 className="profil-h">Profil Professionnel</h2><p className="summary">{d.summary}</p></>)}
      <h2>Expérience</h2>
      {expList(d).map((e,i)=>(
        <div className="job" key={i}>
          <div className="chip">{expDates(e)}</div>
          <div><div className="jr">{e.role}</div><div className="jm"><span className="org">{e.org}</span></div><Bullets b={e.bullets}/></div>
        </div>))}
      <div className="grid">
        <div><h2>Compétences</h2>{d.skillGroups.filter(g=>g.items.trim()).map((g,i)=>(
          <div className="skg" key={i}><span className="lbl">{g.label}</span>
            <div className="chips">{splitItems(g.items).map((x,j)=><span className="chipk" key={j}>{x}</span>)}</div></div>))}
        </div>
        <div>
          {hasEdu(d)&&(<><h2>Formation</h2><Edu d={d}/></>)}
          {hasCert(d)&&(<><h2>Certifications</h2><Certs d={d}/></>)}
          {hasProject(d)&&(<><h2>Projets</h2><Projects d={d}/></>)}
          {hasLang(d)&&(<><h2>Langues</h2><Langs d={d}/></>)}
        </div>
      </div>
    </div>
  );
}

function Spectrum({d}:P){
  return(
    <div className="cv-root tpl-spectrum">
      <header className="band"><div className="row"><Photo d={d}/><div>
        <div className="name">{displayName(d)}</div>
        {d.title&&<div className="role">{d.title}</div>}
        <ContactsRow d={d}/>
      </div></div></header>
      <ProfilFull d={d} cls="sp-pw"/>
      <div className="body">
        <main><MainSectionsFlat d={d}/></main>
        <aside>
          <h2>Compétences</h2><SkillsChips d={d}/>
          {hasLang(d)&&(<><h2>Langues</h2><Langs d={d}/></>)}
          {d.interests&&(<><h2>Intérêts</h2><div className="interests">{d.interests}</div></>)}
        </aside>
      </div>
    </div>
  );
}

function Vertex({d}:P){
  const[l1,l2]=nameLines(d);
  return(
    <div className="cv-root tpl-vertex">
      <header className="top">
        <Photo d={d} cls="hphoto"/>
        <div className="top-main">
          <div className="name">{l1}{l2&&<><br/>{l2}</>}</div>
          {d.title&&<div className="role">{d.title}</div>}
          <ContactsRow d={d}/>
        </div>
      </header>
      <ProfilFull d={d} cls="ve-pw"/>
      <div className="body">
        <main><MainSections d={d}/></main>
        <aside>
          <h2>Compétences</h2><SkillsChips d={d}/>
          {hasLang(d)&&(<><h2>Langues</h2><Langs d={d}/></>)}
          {d.interests&&(<><h2>Intérêts</h2><div className="interests">{d.interests}</div></>)}
        </aside>
      </div>
    </div>
  );
}

const levelToN=(l?:string)=>{const s=(l||"").toLowerCase();if(s.includes("expert"))return 4;if(s.includes("avan"))return 3;if(s.includes("interm"))return 2;if(s.includes("deb")||s.includes("déb"))return 1;return 0;};

function Classic({d}:P){
  const[l1,l2]=nameLines(d);
  return(
    <div className="cv-root tpl-classic">
      <aside className="cl-s1">
        <div className="cl-name">{l1}{l2&&<><br/>{l2}</>}</div>
        {d.title&&<div className="cl-title">{d.title}</div>}
      </aside>
      <main className="cl-m1">
        {d.summary&&(<><h2 className="profil-h">Profil Professionnel</h2><p className="cl-summary">{d.summary}</p></>)}
      </main>
      <aside className="cl-s2">
        <div className="side-h">Informations</div>
        {contactItems(d).map((c,i)=>(<div className="ci" key={i}><Icon n={c.ic}/><span>{c.v}</span></div>))}
        {d.skillGroups.filter(g=>g.items.trim()).length>0&&(<>
          <div className="side-h">Compétences</div>
          {d.skillGroups.filter(g=>g.items.trim()).map((g,i)=>{
            const n=levelToN(g.level);
            return(<div className="cl-skg" key={i}>
              <span className="lbl">{g.label}</span><span className="it">{g.items}</span>
              {n>0&&(<div className="cl-bar">{[1,2,3,4].map(v=><div key={v} className={"cl-seg"+(n>=v?" on":"")}/>)}</div>)}
            </div>);
          })}</>)}
        {hasLang(d)&&(<><div className="side-h">Langues</div><Langs d={d}/></>)}
        {d.interests&&(<><div className="side-h">Intérêts</div><div style={{fontSize:11,color:"#3c4650",lineHeight:1.5}}>{d.interests}</div></>)}
      </aside>
      <main className="cl-m2">
        <h2>Expérience</h2>
        {expList(d).map((e,i)=>(
          <div className="cl-job" key={i}>
            <div className="cl-jhead"><span className="cl-jr">{e.role}</span><span className="cl-jd">{expDates(e)}</span></div>
            <div className="cl-jm"><span className="org">{e.org}</span></div><Bullets b={e.bullets}/>
          </div>))}
        {hasEdu(d)&&(<><h2>Formation</h2><Edu d={d}/></>)}
        {hasCert(d)&&(<><h2>Certifications</h2><Certs d={d}/></>)}
        {hasProject(d)&&(<><h2>Projets</h2><Projects d={d}/></>)}
      </main>
    </div>
  );
}

function ATS({d, compact = false}:{d:CVData;compact?:boolean}){
  return(
    <div className={`cv-root tpl-ats${compact?" tpl-ats-compact":""}`}>
      <header>
        <div className="name">{displayName(d)}</div>
        {d.title&&<div className="role">{d.title}</div>}
        <div className="ats-contacts">{contactItems(d).map((c,i)=><span key={i}>{c.v}</span>)}</div>
      </header>
      {d.summary&&<section><h2>Profil professionnel</h2><p>{d.summary}</p></section>}
      <section>
        <h2>Expérience professionnelle</h2>
        {expList(d).map((e,i)=><div className="ats-entry" key={i}>
          <div className="ats-entry-title">{e.role}</div>
          <div className="ats-meta">{[e.org,expDates(e)].filter(Boolean).join(" | ")}</div>
          <Bullets b={e.bullets}/>
        </div>)}
      </section>
      {d.skillGroups.some(g=>g.items.trim())&&<section><h2>Compétences</h2><SkillsText d={d}/></section>}
      {hasEdu(d)&&<section><h2>Formation</h2><Edu d={d}/></section>}
      {hasCert(d)&&<section><h2>Certifications</h2><Certs d={d}/></section>}
      {hasProject(d)&&<section><h2>Projets</h2><Projects d={d}/></section>}
      {hasLang(d)&&<section><h2>Langues</h2><Langs d={d}/></section>}
      {d.interests&&<section><h2>Centres d’intérêt</h2><p>{d.interests}</p></section>}
    </div>
  );
}

const MAP:Record<TemplateId,(p:P)=>JSX.Element>={
  aurora:Aurora,horizon:Horizon,onyx:Onyx,slate:Slate,
  editorial:Editorial,chronicle:Chronicle,spectrum:Spectrum,vertex:Vertex,classic:Classic,
  ats:({d})=><ATS d={d}/>,"ats-compact":({d})=><ATS d={d} compact/>,
};
export default function CVRenderer({data,template,palette}:{data:CVData;template:TemplateId;palette:Palette}){
  const Tpl=MAP[template]??Aurora;
  const style={["--accent"as any]:palette.accent,["--accent-dark"as any]:palette.dark,["--accent-soft"as any]:palette.soft,["--accent-text"as any]:palette.text}as React.CSSProperties;
  return<div style={style}><Tpl d={data}/></div>;
}
