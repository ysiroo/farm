
// Klien API AgriGrow -> Google Apps Script -> Spreadsheet
const GAS_URL = () => window.AGRIGROW_CONFIG.GAS_API_URL;
const gasSiap = () => GAS_URL() && !GAS_URL().includes("TEMPEL_URL");
async function apiGet(action){
  if(!gasSiap()) throw new Error("URL GAS belum diisi di config.js");
  const r = await fetch(`${GAS_URL()}?action=${action}`);
  const j = await r.json(); if(!j.ok) throw new Error(j.error); return j.data;
}
async function apiPost(action, data){
  if(!gasSiap()) throw new Error("URL GAS belum diisi di config.js");
  // text/plain = simple request, menghindari CORS preflight ke GAS
  const r = await fetch(GAS_URL(), {method:"POST",
    headers:{"Content-Type":"text/plain;charset=utf-8"},
    body: JSON.stringify({action, data})});
  const j = await r.json(); if(!j.ok) throw new Error(j.error); return j;
}
window.AgriAPI = { apiGet, apiPost, gasSiap };
