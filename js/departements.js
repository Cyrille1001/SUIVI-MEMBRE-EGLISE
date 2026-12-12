/* ===== Départements : ADN, Chantre, Portier… (un membre peut appartenir à un département) ===== */
let DEPS = [], MEM = [];
boot('departements', 'Départements', async () => { $('#add').onclick = () => edit(); await load(); });
async function load() {
  try {
    [DEPS, MEM] = await Promise.all([fetchAll(() => sb.from('departements').select('*').order('nom')), fetchAll(() => sb.from('membres').select('id,departement_id').eq('archive', false).order('id'))]);
  } catch (e) {
    if (['PGRST205', '42P01', '42703'].includes(e?.code) || /departement/i.test(e?.message || '')) throw new Error("Les départements ne sont pas encore installés : exécutez sql/05_departements.sql dans Supabase (SQL Editor).");
    throw e;
  }
  DEPS.sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  $('#list').innerHTML = table(['Département', 'Membres', 'Actions'], DEPS.map(d => { const n = MEM.filter(m => m.departement_id === d.id).length;
    return [`<b>${esc(d.nom)}</b>`, n ? `<a href="membres.html?departement=${d.id}">${n} membre(s)</a>` : '0',
      `<button class="btn sm ghost" onclick="edit('${d.id}')">Modifier</button>` + (isResp() ? `<button class="btn sm red" onclick="del('${d.id}')">Supprimer</button>` : '')]; }), 'Aucun département. Créez le premier.');
}
function edit(id) {
  const d = id ? DEPS.find(x => x.id === id) : {};
  const b = openModal(id ? 'Modifier le département' : 'Nouveau département', `<label class="f"><span>Nom du département *</span><input name="nom"></label>
    <div class="foot"><span></span><button class="btn" id="ok">Enregistrer</button></div>`);
  fillForm(b, d);
  $('#ok', b).onclick = () => run(async () => { const f = formData(b); if (!f.nom) return toast('Le nom est obligatoire.', 'bad');
    const { error } = id ? await sb.from('departements').update(f).eq('id', id) : await sb.from('departements').insert(f);
    if (error) { if (error.code === '23505') throw new Error('Ce département existe déjà.'); throw error; }
    closeModal(); toast('Département enregistré.'); await load(); });
}
async function del(id) {
  const d = DEPS.find(x => x.id === id), n = MEM.filter(m => m.departement_id === id).length;
  if (!d || !confirm(`Supprimer le département « ${d.nom} » ?` + (n ? ` ${n} membre(s) resteront enregistrés, sans département.` : ''))) return;
  await run(async () => { const { error } = await sb.from('departements').delete().eq('id', id); if (error) throw error; toast('Département supprimé.'); await load(); });
}
