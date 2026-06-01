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

// ---------- Home preview ----------
async function loadAgenda() {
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

async function loadRitmos() {
  const index = document.querySelector('#ritmos-index');
  const list = document.querySelector('#ritmos-list');
  if (!index || !list) return;

  try {
    // Fetch the JSON data
    const res = await fetch('data/ritmos.json');
    const grupos = await res.json();

    // Render the navigation index
    index.innerHTML = grupos.map(grupo => `
      <li>
        <a href="#${grupo.grupoRitmico.replace(/\s+/g, '-').toLowerCase()}">${grupo.grupoRitmico}</a>
        <ul>
          ${grupo.ritmos.map(ritmo => `
            <li><a href="#${ritmo.nome ? ritmo.nome.replace(/\s+/g, '-').toLowerCase() : ''}">${ritmo.nome || 'Ritmo sem nome'}</a></li>
          `).join('')}
        </ul>
      </li>
    `).join('');

    // Render the rhythm groups
    list.innerHTML = grupos.map(grupo => `
      <div class="group" id="${grupo.grupoRitmico.replace(/\s+/g, '-').toLowerCase()}">
        <h2>${grupo.grupoRitmico}</h2>
        ${grupo.ritmos.map(ritmo => `
          <div class="card" id="${ritmo.nome ? ritmo.nome.replace(/\s+/g, '-').toLowerCase() : ''}">
            <h3>${ritmo.nome}</h3>
            <p class="muted">${ritmo.descricao || ''}</p>
            ${ritmo.partitura ? `<img src="${ritmo.partitura}" alt="Partitura de ${ritmo.nome}" style="width:100%;border-radius:8px;border:1px solid var(--border)">` : ''}
          </div>
        `).join('')}
      </div>
    `).join('');
  } catch (err) {
    console.error(err);
    list.innerHTML = '<p class="muted">Erro ao carregar os ritmos.</p>';
  }
}

// ---------- Boot ----------
mountLayout();
loadAgenda();
loadCarnaval();
loadRitmos();