'use strict';

const FIELD_MAP = Object.freeze({
  CAPEX: 'CAPEX_AUTOMATIZADO',
  CONTA: 'CONTA_AUTOMATIZADO',
  CLIENTE: 'CLIENTE_CORRETO_AUTOMATIZADO'
});
const contextFields = [
  'CL','Cod.Custo','Nome custo','Nome conta debito','Nome conta credito',
  'Complemento','COMPETENCIA_AUTOMATIZADO','CAPEX_AUTOMATIZADO',
  'CONTA_AUTOMATIZADO','OBSERVACAO_AUTOMATIZADO',
  'CLIENTE_CORRETO_AUTOMATIZADO','FINGERPRINT_IA'
];
const required = ['CL','Cod.Custo','Nome custo','Complemento','COMPETENCIA_AUTOMATIZADO'];
const str = v => String(v ?? '').trim();
const status = v => str(v).toUpperCase();
const exact = v => String(v ?? '');
function groupPending(rows) {
  if (!Array.isArray(rows)) throw new TypeError('rows must be an array');
  const groups = new Map(), triage = [], counts = new Map();
  for (const row of rows) {
    if (!row || typeof row !== 'object') throw new TypeError('invalid row');
    const id = str(row.LANCAMENTO_ID);
    if (id) counts.set(id,(counts.get(id)||0)+1);
  }
  let pending = 0;
  for (const row of rows) {
    const origins = [];
    if (status(row.STATUS_PROCESSAMENTO)==='REVISAO_HUMANA') origins.push('TR04');
    if (status(row.STATUS_VERIFICACAO)==='REVISAO_HUMANA') origins.push('TR05');
    if (!origins.length) continue;
    pending++;
    const id = str(row.LANCAMENTO_ID);
    const item = { lancamentoId:id || null, rowNumber:row.row_number ?? null, origins };
    const fields = [...new Set(str(row.CAMPOS_PENDENTES_IA).split('|').map(status).filter(Boolean))].sort();
    let reason;
    if (!id) reason='SEM_ID_PERSISTENTE';
    else if (counts.get(id)>1) reason='ID_DUPLICADO';
    else if (!str(row['Nome conta debito'])) reason='SEM_CONTA_DEBITO';
    else if (origins.includes('TR05')) reason='ESCOPO_VERIFICACAO_REQUER_TRIAGEM';
    else if (!fields.length) reason='SEM_CAMPOS_EXPLICITOS';
    else if (fields.some(f=>!Object.hasOwn(FIELD_MAP,f))) reason='CAMPO_DESCONHECIDO';
    else if (required.some(f=>!str(row[f])) || ![row['Nome conta debito'],row['Nome conta credito']].some(v=>str(v))) reason='CONTEXTO_INCOMPLETO';
    if (reason) {triage.push({...item,reason,context:Object.fromEntries(contextFields.map(f=>[f,exact(row[f])]))});continue;}
    const context = Object.fromEntries(contextFields.map(f=>[f,exact(row[f])]));
    // Exact values, no semantic normalization; numeric identifiers remain intact.
    const key = JSON.stringify([context,fields]);
    if (!groups.has(key)) groups.set(key,{context,fields,items:[]});
    groups.get(key).items.push(item);
  }
  const result = [...groups.values()].map(g=>({...g,quantity:g.items.length}));
  return {groups:result,triage,summary:{input:rows.length,pending,grouped:result.reduce((n,g)=>n+g.quantity,0),groups:result.length,triage:triage.length}};
}
module.exports = {groupPending,FIELD_MAP};
