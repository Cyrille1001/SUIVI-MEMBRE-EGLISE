/* ===== Départements : ADN, Chantre, Portier… (un membre peut appartenir à un département) ===== */
let DEPS = [], MEM = [];
const sansAccent = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const parNom = (a, b) => a.nom_prenoms.localeCompare(b.nom_prenoms, 'fr');
boot('departements', 'Départements', async () => { $('#add').onclick = () => edit(); await load(); });

async function load() {
  try {
    [DEPS, MEM] = await Promise.all([fetchAll(() => sb.from('departements').select('*').order('nom')),
      fetchAll(() => sb.from('membres').select('id,nom_prenoms,matricule,telephone,departement_id').eq('archive', false).order('id'))]);
  } catch (e) {
    if (['PGRST205', '42P01', '42703'].includes(e?.code) || /departement/i.test(e?.message || '')) throw new Error("Les départements ne sont pas encore installés : exécutez sql/05_departements.sql dans Supabase (SQL Editor).");
    throw e;
  }
  DEPS.sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  $('#list').innerHTML = table(['Département', 'Responsable', 'Membres', 'Actions'], DEPS.map(d => { const n = MEM.filter(m => m.departement_id === d.id).length;
    return [`<b>${esc(d.nom)}</b>`, esc(d.responsable || '—'), n,
      `<button class="btn sm" onclick="ajouter('${d.id}')">Ajouter</button><button class="btn sm ghost" onclick="voir('${d.id}')">Voir les membres</button><button class="btn sm ghost" onclick="edit('${d.id}')">Modifier</button>`
      + (isResp() ? `<button class="btn sm red" onclick="del('${d.id}')">Supprimer</button>` : '')]; }), 'Aucun département. Créez le premier.');
}

/* Voir les membres du département (avec « Retirer ») */
function voir(id) {
  const d = DEPS.find(x => x.id === id), L = MEM.filter(m => m.departement_id === id).sort(parNom);
  openModal(`Membres – ${d.nom} (${L.length})`, (L.length
    ? table(['Membre', 'Téléphone', ''], L.map(m => [`<a href="membre.html?id=${m.id}"><b>${esc(m.nom_prenoms)}</b></a><br><small>${esc(m.matricule || '')}</small>`, esc(m.telephone || ''),
        `<button class="btn sm red" onclick="retirer('${m.id}', '${id}')">Retirer</button>`]), '')
    : '<p class="empty">Aucun membre dans ce département.</p>') + `<div class="foot"><span></span><button class="btn" onclick="ajouter('${id}')">Ajouter des membres</button></div>`, { wide: true });
}
async function retirer(mid, did) {
  const m = MEM.find(x => x.id === mid), d = DEPS.find(x => x.id === did);
  if (!m || !d || !confirm(`Retirer ${m.nom_prenoms} du département « ${d.nom} » ?`)) return;
  await run(async () => {
    const { error } = await sb.from('membres').update({ departement_id: null }).eq('id', mid); if (error) throw error;
    await logH(mid, 'Département retiré', d.nom); toast('Membre retiré du département.'); await load(); voir(did);
  });
}

/* Ajouter un ou plusieurs membres au département (un membre n'a qu'un département : il quitte l'ancien) */
function ajouter(id) {
  const d = DEPS.find(x => x.id === id), dn = Object.fromEntries(DEPS.map(x => [x.id, x.nom]));
  const L = MEM.filter(m => m.departement_id !== id).sort(parNom);
  const b = openModal(`Ajouter des membres – ${d.nom}`, `<input id="aq" placeholder="Rechercher un membre…" autocomplete="off">
    <div class="alist" id="al">${L.length ? L.map(m => `<label class="chk" data-n="${esc(sansAccent(m.nom_prenoms + ' ' + (m.matricule || '')))}"><input type="checkbox" value="${m.id}"><span>${esc(m.nom_prenoms)}${m.departement_id ? ` <small>(actuellement : ${esc(dn[m.departement_id] || '')})</small>` : ''}</span></label>`).join('') : '<p class="empty">Tous les membres sont déjà dans ce département.</p>'}</div>
    <div class="foot"><span id="ac"></span><button class="btn" id="ok">Ajouter</button></div>`);
  const cases = () => [...b.querySelectorAll('#al input[type=checkbox]')];
  const maj = () => { const q = sansAccent($('#aq', b).value.trim());
    b.querySelectorAll('#al .chk').forEach(l => l.classList.toggle('off', !l.dataset.n.includes(q)));
    const k = cases().filter(c => c.checked).length; $('#ac', b).textContent = k ? `${k} sélectionné(s)` : ''; };
  $('#aq', b).oninput = maj; $('#al', b).onchange = maj;
  $('#ok', b).onclick = async e => {
    const btn = e.currentTarget; if (btn.disabled) return; btn.disabled = true;
    await run(async () => {
      const ids = cases().filter(c => c.checked).map(c => c.value);
      if (!ids.length) return toast('Cochez au moins un membre.', 'bad');
      const deplaces = ids.filter(i => MEM.find(m => m.id === i)?.departement_id).length;
      if (deplaces && !confirm(`${deplaces} membre(s) quitteront leur département actuel pour « ${d.nom} ». Continuer ?`)) return;
      const { error } = await sb.from('membres').update({ departement_id: id }).in('id', ids); if (error) throw error;
      await Promise.all(ids.map(mid => logH(mid, 'Département modifié', d.nom)));
      closeModal(); toast(`${ids.length} membre(s) ajouté(s) à « ${d.nom} ».`); await load();
    });
    btn.disabled = false;
  };
}

function edit(id) {
  const d = id ? DEPS.find(x => x.id === id) : {};
  const b = openModal(id ? 'Modifier le département' : 'Nouveau département', `<div class="fg">
    <label class="f full"><span>Nom du département *</span><input name="nom"></label>
    <label class="f full"><span>Responsable</span><input name="responsable" placeholder="Nom du responsable"></label></div>
    <div class="foot"><span></span><button class="btn" id="ok">Enregistrer</button></div>`);
  fillForm(b, d);
  $('#ok', b).onclick = () => run(async () => { const f = formData(b); if (!f.nom) return toast('Le nom est obligatoire.', 'bad');
    const { error } = id ? await sb.from('departements').update(f).eq('id', id) : await sb.from('departements').insert(f);
    if (error) {
      if (error.code === '23505') throw new Error('Ce département existe déjà.');
      if (/responsable/.test(error.message || '')) throw new Error("Réexécutez sql/05_departements.sql dans Supabase (SQL Editor) pour activer le champ Responsable.");
      throw error;
    }
    closeModal(); toast('Département enregistré.'); await load(); });
}
async function del(id) {
  const d = DEPS.find(x => x.id === id), n = MEM.filter(m => m.departement_id === id).length;
  if (!d || !confirm(`Supprimer le département « ${d.nom} » ?` + (n ? ` ${n} membre(s) resteront enregistrés, sans département.` : ''))) return;
  await run(async () => { const { error } = await sb.from('departements').delete().eq('id', id); if (error) throw error; toast('Département supprimé.'); await load(); });
}
