const content = document.getElementById("content");
let data = null;
const fmtDate = s => { const [y,m,d]=s.split("-").map(Number); return new Date(y,m-1,d).toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit",year:"numeric"}); };
const shortDate = s => { const [y,m,d]=s.split("-").map(Number); return new Date(y,m-1,d).toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"}); };
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function tableView(title, subtitle, dates, rows, isIndividual){
  const headers = dates.map(d=>`<th>${shortDate(d)}</th>`).join("");
  const body = rows.map((r,i)=>{
    const cells = r.scores.map(v=>`<td>${v===null?"–":esc(v)}</td>`).join("");
    return `<tr><td>${r.rank ?? i+1}</td><td>${esc(r.name)}</td>${cells}<td class="total">${r.total}</td></tr>`;
  }).join("");
  return `<section class="panel"><div class="panel-head"><div><h3>${title}</h3><p class="sub">${subtitle}</p></div><div class="count">${rows.length} ${isIndividual?"Teilnehmer":"Mannschaften"}</div></div>
  <div class="table-wrap"><table><thead><tr><th>Rang</th><th>Name</th>${headers}<th class="total">Summe</th></tr></thead><tbody>${body}</tbody></table></div></section>`;
}
function render(view){
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  if(!data){content.innerHTML='<div class="loading">Keine Daten geladen.</div>';return;}
  if(view==="individual"){
    content.innerHTML=tableView("Einzelergebnisse","Gesamtrang nach Summe der erzielten Punkte. Die Spaltenüberschriften stammen aus den Datumsfeldern der Excel-Datei.",data.individualDates,data.individual,true);
  } else if(view==="teams"){
    content.innerHTML=tableView("Mannschaftsergebnisse","Separate Mannschaftswertung mit Tagespunkten und Gesamtsumme.",data.teamDates,data.teams,false);
  } else if(view==="dates"){
    content.innerHTML=`<section class="panel"><div class="panel-head"><div><h3>Termine</h3><p class="sub">Termine aus den Datumsüberschriften der aktuellen Excel-Saison.</p></div><div class="count">${data.individualDates.length} Termine</div></div><div class="date-grid">${data.individualDates.map(d=>`<div class="date-card"><strong>${fmtDate(d)}</strong><span>Boule-Spieltag</span></div>`).join("")}</div></section>`;
  } else if(view==="winners"){
    content.innerHTML=`<section class="panel"><div class="panel-head"><div><h3>Ehemalige Gewinner</h3><p class="sub">Clubmeister-Chronik aus dem Tabellenblatt „Galerie der Clubmeister“.</p></div></div><div class="winner-list">${data.winners.map(w=>`<div class="winner"><div class="year">${esc(w.year)}</div><strong>${esc(w.name)}</strong></div>`).join("")}</div></section>`;
  } else if(view==="stats"){
    const top=data.individual.filter(x=>x.average!==null).slice().sort((a,b)=>b.average-a.average);
    content.innerHTML=`<section class="panel"><div class="panel-head"><div><h3>Statistik – Einzel</h3><p class="sub">Durchschnitt der eingetragenen Punktwerte pro Teilnahme. Ein „x“ wird als Nichtteilnahme gewertet und nicht in den Durchschnitt einbezogen.</p></div></div><div class="table-wrap"><table><thead><tr><th>Rang</th><th>Name</th><th>Teilnahmen</th><th>Punkte gesamt</th><th class="total">Ø Punkte / Teilnahme</th></tr></thead><tbody>${top.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.name)}</td><td>${r.participations}</td><td>${r.total}</td><td class="total">${r.average.toFixed(2).replace(".",",")}</td></tr>`).join("")}</tbody></table></div></section>`;
  } else {
    content.innerHTML=`<section class="panel"><h3>Mitteilungen</h3><p class="sub">Hier erscheinen später Vereinsnachrichten und Hinweise. Für das Veröffentlichen von Mitteilungen wird der geschützte Administratorbereich benötigt.</p><div class="empty">Aktuell sind keine Mitteilungen hinterlegt.</div></section>`;
  }
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>render(b.dataset.view)));
fetch("/api/data").then(r=>{if(!r.ok)throw new Error("API nicht erreichbar");return r.json();}).catch(()=>fetch("data.json").then(r=>{if(!r.ok)throw new Error("Daten nicht gefunden");return r.json();})).then(d=>{data=d;render("individual");}).catch(()=>{content.innerHTML='<div class="panel empty">Die Ergebnisdaten konnten nicht geladen werden. Bitte die App über einen Webserver öffnen.</div>';});
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});


// Minimal admin editor: reachable only after Cloudflare Access protects /admin and /api/admin/*.
async function openAdmin() {
  const content = document.getElementById("content");
  try {
    const who = await fetch("/api/admin/whoami", {cache:"no-store"});
    if (!who.ok) throw new Error("Admin-Anmeldung fehlt. Bitte zuerst über Cloudflare Access anmelden.");
    const identity = await who.json();
    const current = await (await fetch("/api/data", {cache:"no-store"})).json();
    content.innerHTML = `<section class="panel"><div class="panel-head"><div><h3>Verwaltung</h3><p class="sub">Angemeldet als ${esc(identity.email)}</p></div></div><p>Ergebnisse und Termine werden als JSON-Datenbestand gespeichert. Bitte nur Änderungen vornehmen, die du geprüft hast.</p><textarea id="admin-json" style="width:100%;min-height:360px;font:12px monospace">${esc(JSON.stringify(current,null,2))}</textarea><p><button id="save-admin" class="tab active">Änderungen speichern</button> <span id="save-status"></span></p></section>`;
    document.getElementById("save-admin").addEventListener("click", async()=>{
      const status=document.getElementById("save-status");
      try {
        const updated=JSON.parse(document.getElementById("admin-json").value);
        const res=await fetch("/api/admin/data",{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify(updated)});
        if(!res.ok) throw new Error("Speichern fehlgeschlagen ("+res.status+").");
        data=updated; status.textContent="Gespeichert."; render("individual");
      } catch(e) { status.textContent=e.message; }
    });
  } catch(e) {
    content.innerHTML=`<section class="panel"><h3>Admin-Anmeldung</h3><p>${esc(e.message)}</p><p>Der Admin-Bereich ist durch Cloudflare Access geschützt. Bitte die Anmeldung über den eingerichteten E-Mail-Code öffnen.</p></section>`;
  }
}
const adminButton=document.createElement("button");
adminButton.className="tab";
adminButton.textContent="Verwaltung";
adminButton.addEventListener("click",openAdmin);
document.querySelector(".tabs")?.appendChild(adminButton);
