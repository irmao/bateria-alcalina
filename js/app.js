import { header, footer } from './components.js';

function mountLayout(){
  const h = document.querySelector('#header');
  const f = document.querySelector('#footer');
  if(h) h.innerHTML = header();
  if(f) f.innerHTML = footer();

  // mobile menu
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  if(toggle && nav){
    toggle.addEventListener('click', () => nav.classList.toggle('open'));
  }

  // active link
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a').forEach(a=>{
    if(a.getAttribute('href') === path){
      a.style.textDecoration = 'underline';
    }
  });
}

// ---------- Helpers ----------
function formatDateBR(iso){
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('pt-BR', {ano:'numeric', month:'2-digit', day:'2-digit'});
}

function sortByDateAsc(arr){
  return arr.slice().sort((a,b)=> new Date(a.date) - new Date(b.date));
}

function filterByType(arr, type){
  if(!type) return arr;
  return arr.filter(e => e.type === type);
}

// ---------- Agenda ----------
async function loadAgenda(){
  const list = document.querySelector('#agenda-list');
  if(!list) return;

  try{
    const res = await fetch('data/events.json');
    let events = await res.json();
    const type = new URLSearchParams(location.search).get('type');

    events = sortByDateAsc(events);
    events = filterByType(events, type);

    if(events.length === 0){
      list.innerHTML = '<p class="muted">Nenhum evento encontrado.</p>';
      return;
    }

    list.innerHTML = events.map(e => `
      <div class="event">
        <div><strong>${e.title}</strong></div>
        <div class="muted">${formatDateBR(e.date)} — ${e.location}</div>
        <div>
          <span class="badge">${e.type}</span>
        </div>
      </div>
    `).join('');
  }catch(err){
    list.innerHTML = '<p class="muted">Erro ao carregar agenda.</p>';
  }
}

// ---------- Home preview ----------
async function loadAgendaPreview() {
  const el = document.querySelector('#agenda-preview');
  if (!el) return;

  const ICS_URL = "https://calendar.google.com/calendar/ical/bateriaalcalina%40gmail.com/public/basic.ics";

  try {
    const res = await fetch(ICS_URL);
    const text = await res.text();

    // ===== Parse simples de ICS =====
    const events = [];
    const blocks = text.split("BEGIN:VEVENT");

    blocks.forEach(block => {
      if (!block.includes("DTSTART")) return;

      const getField = (name) => {
        const match = block.match(new RegExp(name + ":(.*)"));
        return match ? match[1].trim() : "";
      };

      const rawDate = getField("DTSTART");
      const title = getField("SUMMARY");
      const location = getField("LOCATION");

      if (!rawDate || !title) return;

      // trata formato YYYYMMDD ou YYYYMMDDTHHMMSS
      let date;
      if (rawDate.includes("T")) {
        const d = rawDate.split("T")[0];
        date = new Date(
          d.slice(0,4) + "-" +
          d.slice(4,6) + "-" +
          d.slice(6,8)
        );
      } else {
        date = new Date(
          rawDate.slice(0,4) + "-" +
          rawDate.slice(4,6) + "-" +
          rawDate.slice(6,8)
        );
      }

      events.push({ title, date, location });
    });

    // ===== Filtrar eventos futuros =====
    const now = new Date();
    const upcoming = events
      .filter(e => e.date >= now)
      .sort((a, b) => a.date - b.date)
      .slice(0, 3);

    if (upcoming.length === 0) {
      el.innerHTML = '<p class="muted">Nenhum evento próximo.</p>';
      return;
    }

    // ===== Render =====
    el.innerHTML = upcoming.map(e => `
      <div class="card">
        <h4>${e.title}</h4>
        <div class="muted">
          ${e.date.toLocaleDateString('pt-BR')} — ${e.location || ''}
        </div>
      </div>
    `).join('');

  } catch (err) {
    console.error(err);
    el.innerHTML = '<p class="muted">Erro ao carregar agenda.</p>';
  }
}

// ---------- Carnaval ----------
async function loadCarnaval(){
  const list = document.querySelector('#carnaval-list');
  if(!list) return;

  try{
    const res = await fetch('data/carnaval.json');
    let items = await res.json();
    items = items.sort((a,b)=> b.ano - a.ano);

    list.innerHTML = items.map(c => `
      <div class="carnaval-item">
        <h3>${c.ano} — ${c.tema}</h3>
        <p>${c.descricao}</p>
        ${c.videos && c.videos.length ? `<div>${c.videos.map(v=>`<iframe class="iframe" src="${v}" loading="lazy"></iframe>`).join('')}</div>` : ''}
        ${c.fotos && c.fotos.length ? `<div class="grid">${c.fotos.map(src=>`<img src="${src}" alt="${c.tema}" style="width:100%;border-radius:8px;border:1px solid var(--border)"/>`).join('')}</div>` : ''}
      </div>
    `).join('');
  }catch(err){
    list.innerHTML = '<p class="muted">Erro ao carregar carnaval.</p>';
  }
}

// ---------- Boot ----------
mountLayout();
loadAgenda();
loadAgendaPreview();
loadCarnaval();