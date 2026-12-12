import { mountUniGun } from '../unigun.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const {t, items} = JSON.parse($('#catalog').textContent);
const locale = document.documentElement.lang;
const paths = {
  explore: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16.5 7.5l-3 6-6 3 3-6z',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4',
  saved: 'M6 3h12a1 1 0 0 1 1 1v17l-7-4.6L5 21V4a1 1 0 0 1 1-1Z',
  exchange: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-5.5 5-5.5 15 0 20 5.5-5 5.5-15 0-20',
  down: 'm6 9 6 6 6-6', check:'m4 12 5 5L20 6',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  research:'M8 3h8M10 3v6L4 18q-1.5 3 2 3h12q3.5 0 2-3l-6-9V3M7 14h10',
  intern:'M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM9 7V4h6v3M3 11q9 5 18 0M12 12v3',
  filter:'M3 7h4M11 7h10M3 17h10M17 17h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  sort:'M8 5h13M8 10h10M8 15h7M4 4v16M1 17l3 3 3-3',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  close:'M6 6l12 12M18 6 6 18',
  link:'M14 4h6v6M20 4l-9 9M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
$$('[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon); });
const esc = v => v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const key = 'opp:saved:v1';
let saved = new Set(), synced = false, temporary;
async function toggleSaved(id) {
  const focus = document.activeElement;
  if (!await account.toggle(id)) return;
  if (focus?.dataset.save && document.activeElement === document.body) {
    const button = $('dialog[open] [data-save]') || $('#results [data-save="' + id + '"]');
    button?.focus({preventScroll:true});
  }
}

const form = $('#filters');
const modal = $('dialog');
const q = $('#search input');
const defaults = {view:'explore', type:'all', q:'', city:'', field:'', dated:'', order:'default'};
let state;
function readState() {
  const p = new URLSearchParams(location.search);
  const one = (k, options) => options.includes(p.get(k)) ? p.get(k) : defaults[k];
  state = {
    view:one('view', ['explore','calendar','saved']),
    type:one('type', ['all','research','intern','exchange']),
    q:(p.get('q') || '').slice(0, 120),
    city:one('city', items.map(o => o.city)), field:one('field', items.map(o => o.field)),
    dated:one('dated',['1']), order:one('order',['soon'])
  };
  q.value = state.q;
}
function url(values = state, id = '') {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(values)) if (v !== defaults[k]) params.set(k,v);
  return (params.size ? '?' + params : '') + (id ? '#' + id : '');
}
function change(values, id = '', replace = false) {
  Object.assign(state, values);
  const href = location.pathname + url(state,id);
  if (href !== location.pathname + location.search + location.hash)
    history[replace ? 'replaceState' : 'pushState'](null,'',href);
  q.value = state.q;
  closeMenus();
  render();
}
function setFilters(){
  form.elements.city.value = state.city;
  form.elements.field.value = state.field;
  form.elements.dated.checked = !!state.dated;
  form.elements.dated.disabled = state.view === 'calendar';
  if (form.elements.dated.disabled) form.elements.dated.checked = true;
}
function closeMenus() {
  for(const b of $$('[aria-controls]')) {
    b.setAttribute('aria-expanded', 'false');
    document.getElementById(b.getAttribute('aria-controls')).hidden = true;
  }
}
for (const b of $$('[aria-controls]')) {
  b.onclick = () => {
    const panel = document.getElementById(b.getAttribute('aria-controls'));
    const open = panel.hidden;
    closeMenus();
    if (open) {
      setFilters();
      panel.hidden = false;
      b.setAttribute('aria-expanded','true');
      panel.scrollIntoView({block:'nearest'});
    }
  };
}
document.addEventListener('keydown',e=>{
  if (e.key === 'Escape' && !modal.open) {
    $('[aria-expanded="true"]')?.focus();
    closeMenus();
  }
});
document.addEventListener('focusin', e => { if(!e.target.closest('.menu')) closeMenus(); });
$('#search').onsubmit = e => {
  e.preventDefault();
  change({q:q.value.trim()});
};
q.oninput = () => { if (!q.value && state.q) change({q:''}); };
form.onsubmit = e => {
  e.preventDefault();
  change({field:form.elements.field.value,city:form.elements.city.value,
    dated:form.elements.dated.checked && state.view !== 'calendar' ? '1' : ''});
};
$('#reset').onclick = () => change({city:'',field:'',dated:''});
$('#sort').onchange = e => change({order:e.target.value});
document.addEventListener('click', e => {
  if (!e.target.closest('.menu')) closeMenus();
  const action = e.target.closest('button, a');
  if (!action || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const d = action.dataset;
  if (d.save) toggleSaved(d.save);
  if (d.view) {
    e.preventDefault();
    change({...defaults, view:d.view});
    window.scrollTo(0,0);
  }
  if (d.category) change({type:d.category});
  if (d.open) { e.preventDefault(); change({},d.open); }
  if (d.reset) change({...defaults,view:state.view});
  if (d.dismiss) change({},'',true);
});
modal.oncancel = e => {e.preventDefault();change({},'',true);};
modal.onclick = e => { if(e.target === modal) change({},'',true); };
window.addEventListener('popstate',()=>{readState();render();});

// Date-only notices retain the host's local date. Do not invent a time for the UI.
function limit(o, date = o.end) {
  if (!date) return Infinity;
  return Date.parse(date.length === 10 ? date+'T23:59:59.999'+o.offset : date);
}
const elapsed = o => (o.archive && Date.now() >= Date.parse(o.archive)) || Date.now() > limit(o);
function nextDue(o) {
  return o.additionalDeadline && limit(o,o.additionalDeadline) >= Date.now() ? o.additionalDeadline : o.end;
}
function dateText(day, options={year:'numeric',month:'short',day:'numeric'}) {
  return new Date(day.slice(0,10)+'T00:00:00Z').toLocaleDateString(locale,{...options,timeZone:'UTC'});
}
function dateTime(day) {
  return dateText(day) + (day.length > 10 ? ' ' + day.slice(11,16) + ' UTC' + day.slice(-6) : '');
}
function pending(o) {
  if (o.opens && Date.now() < Date.parse(o.opens + 'T00:00:00+02:00')) return dateText(o.opens);
  if (o.season && Date.now() < Date.parse(o.season+'-01')) return dateText(o.season+'-01',{year:'numeric',month:'long'});
  return '';
}
function due(o) {
  const day = nextDue(o);
  if(elapsed(o)) return `<span class="due">${icon('clock')}${t.closed}</span>`;
  const start = pending(o);
  const urgent = day && limit(o,day) - Date.now() < 7*86400000;
  const info = start ? t.starts + ' ' + start : day ? t.until + ' ' + dateText(day) : o.yearRound ? t.rolling : t.noDate;
  return `<span class="due${urgent ? ' urgent' : ''}">${icon(urgent ? 'clock' : 'calendar')}${info}</span>`;
}
function bookmark(o) {
  const active = saved.has(o.id);
  const label = active ? t.remove : t.add;
  return `<button class="bookmark" data-save="${o.id}" aria-pressed="${active}" title="${label}" aria-label="${label} — ${esc(o.title)}">${icon('saved')}</button>`;
}
function logo(o) {
  return `<img class="logo" alt="" width="46" height="46" src="/assets/marks/${o.logo}">`;
}
function org(o) {
  return `<div class="org">${logo(o)}<div><strong>${esc(o.org)}</strong><span>${icon('pin')}${t[o.city]}</span></div></div>`;
}
function tags(o) {
  return `<div class="tags"><span class="${o.type}">${t[o.type]}</span><span>${esc(t[o.field])}</span></div>`;
}
function link(o) {
  return `<a data-open="${o.id}" href="${esc(url(state,o.id))}">${esc(o.title)}</a>`;
}
function card(o) {
  return `<article class="card">
    <div class="card-top">${org(o)}${bookmark(o)}</div>
    <h2>${link(o)}</h2>${tags(o)}
    <div class="card-base">${due(o)}<span class="more">${t.more}${icon('arrow')}</span></div>
  </article>`;
}

function eventsFor(o) {
  const dates = o.additionalDeadline ? [[o.additionalDeadline,t.prof], [o.end,t.regular]] : [[o.end,t.until]];
  return dates.filter(([date])=>date).map(([date,label])=>({o,date,label}));
}
function calendarDownload({o,date,label}) {
  // A deadline without a specified time is exported as an all-day event.
  const stamp = instant => instant.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
  const start = date.length > 10 ? 'DTSTART:'+stamp(new Date(date)) : 'DTSTART;VALUE=DATE:'+date.replaceAll('-','');
  const escapeIcs = s => s.replace(/[\\,;]/g,'\\$&').replace(/\r?\n/g,'\\n');
  const text = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Opp//Calendar//EN','BEGIN:VEVENT',
    'UID:'+o.id+'-'+date.slice(0,10)+'@opp.hachile.org','DTSTAMP:'+stamp(new Date()),start,
    'SUMMARY:'+escapeIcs(o.title+' ('+label+')'),'DESCRIPTION:'+escapeIcs(o.org+'\n'+o.url),
    'URL:'+o.url,'END:VEVENT','END:VCALENDAR',''].join('\r\n');
  return `<a class="download" href="data:text/calendar;charset=utf-8,${encodeURIComponent(text)}" download="${o.id}-${date.slice(0,10)}.ics" title="${t.export}" aria-label="${t.export}">${icon('calendar')}</a>`;
}
function calendar(events) {
  let last = '';
  return events.map(event=>{
    const {o,date,label}=event;
    const month = dateText(date,{year:'numeric',month:'long'});
    const heading = last===month ? '' : `<h3>${month}</h3>`;
    last=month;
    return `${heading}<article class="event">
      <time datetime="${date}">${date.slice(8,10)}</time>${logo(o)}
      <div><h4>${link(o)}</h4><p>${esc(o.org)} / ${label}${date.length>10 ? ' '+date.slice(11,16)+' UTC'+date.slice(-6) : ''}</p></div>
      ${calendarDownload(event)}${bookmark(o)}</article>`;
  }).join('');
}
function detail(o) {
  const events = eventsFor(o);
  const start = pending(o);
  const lines = events.map(event=>`<div><span>${event.label}</span><strong>${dateTime(event.date)}</strong>${limit(o,event.date)>=Date.now()?calendarDownload(event):t.closed}</div>`).join('');
  modal.innerHTML=`<div class="detail">
    <div class="card-top">${org(o)}<button class="x" aria-label="${t.close}" data-dismiss="1">${icon('close')}</button></div>
    <h2 id="detail-title">${esc(o.title)}</h2>${tags(o)}
    <div class="info">${start ? `<div>${t.starts} ${start}</div>` : ''}${lines || (start?'':due(o))}</div>
    <h3>${t.overview}</h3><p>${esc(o.detail)}</p>
    <div class="actions">${bookmark(o)}<a target="_blank" rel="noopener noreferrer" href="${esc(o.url)}" class="primary">${t.official}${icon('link')}</a></div>
  </div>`;
  if(!modal.open) modal.showModal();
}
function render() {
  const agenda = state.view==='calendar', list=state.view==='saved';
  const current=items.find(o=>o.id===location.hash.slice(1));
  for (const a of $$('#languages a')) a.href = a.pathname + url(state,current?.id);
  for (const a of $$('nav a')) {
    if(a.dataset.view===state.view) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  $('#count').hidden=!saved.size;
  $('#count').textContent=saved.size;
  for(const b of $$('.types button')) b.setAttribute('aria-pressed',String(b.dataset.category===state.type));
  $('#intro').hidden = !agenda && !list;
  $('#intro h2').textContent=t[state.view];
  $('#intro p').textContent=agenda ? t.dates : synced ? t.cloud : t.local;
  $('.sort').hidden=agenda;
  $('#sort').value=state.order;
  const fields=[t[state.city], t[state.field], state.dated && !agenda && t.only].filter(Boolean);
  $('#badge').hidden=!fields.length;
  $('#badge').textContent=fields.length;
  if(state.q) fields.unshift('“'+state.q+'”');
  $('#active').hidden=!fields.length;
  $('#active').innerHTML=fields.length?`<span>${esc(fields.join(' / '))}</span><button data-reset="1">${t.clear} ${icon('close')}</button>`:'';
  const terms=state.q.trim().normalize('NFKC').toLowerCase().split(/\s+/);
  const matches=items.filter(o=>
    (list ? saved.has(o.id) : !elapsed(o)) &&
    (state.type==='all' || o.type===state.type) &&
    (!state.city || state.city===o.city) && (!state.field || state.field===o.field) &&
    (!state.dated || o.end) &&
    terms.every(w=>window.oppSearch[o.id].includes(w) || o.detail.toLowerCase().includes(w)));
  if(state.order==='soon') matches.sort((a,b)=>limit(a,nextDue(a))-limit(b,nextDue(b)));
  const result=$('#results');
  result.className=agenda?'agenda':'grid';
  if(!matches.length || (agenda && !matches.some(o=>o.end))) {
    const empty=list&&!saved.size;
    result.innerHTML=`<div class="empty">${icon(empty?'saved':'search')}<h3>${empty?t.empty:t.none}</h3>
      ${empty ? `<button class="primary" data-view="explore">${t.explore}</button>` : `<button class="primary" data-reset="1">${t.clear}</button>`}</div>`;
  } else if(agenda) {
    const events=matches.flatMap(eventsFor).filter(e=>limit(e.o,e.date)>=Date.now()).sort((a,b)=>a.date.localeCompare(b.date));
    result.innerHTML=calendar(events);
  } else result.innerHTML=matches.map(card).join('');
  if(current) detail(current);
  else if(modal.open) modal.close();
}
readState();
const account = mountUniGun({
  site:'opp', root:$('#unigun'), lang:locale === 'zh-Hant' ? 'fz' : locale,
  valid:id => items.some(o => o.id === id),
  read:() => temporary || JSON.parse(localStorage.getItem(key) || '[]'),
  write(ids) {
    try {
      localStorage.setItem(key, JSON.stringify(ids));
      temporary = null;
    } catch {
      temporary = ids;
      $('#toast').hidden = false;
      setTimeout(() => { $('#toast').hidden = true; }, 4000);
    }
  },
  onChange(ids, user) {
    saved = ids;
    synced = Boolean(user);
    render();
  }
});
