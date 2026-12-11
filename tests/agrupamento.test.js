'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {groupPending}=require('../scripts/agrupador');
const base={CL:'EMPRESA A','Cod.Custo':'001','Nome custo':'TI','Nome conta debito':'LICENCAS','Nome conta credito':'','Complemento':'LICENCA 123','COMPETENCIA_AUTOMATIZADO':'11/2026',CAPEX_AUTOMATIZADO:'OH',CONTA_AUTOMATIZADO:'',OBSERVACAO_AUTOMATIZADO:'',CLIENTE_CORRETO_AUTOMATIZADO:'CLIENTE A',STATUS_PROCESSAMENTO:'REVISAO_HUMANA',CAMPOS_PENDENTES_IA:'CONTA'};
const row=(id,over={})=>({...base,LANCAMENTO_ID:id,...over});
test('agrupa contexto identico',()=>assert.equal(groupPending([row('a'),row('b')]).groups[0].quantity,2));
for(const [field,value] of [['CL','EMPRESA B'],['Cod.Custo','002'],['Complemento','LICENCA 124'],['Nome conta debito','OUTRA'],['COMPETENCIA_AUTOMATIZADO','12/2026'],['CLIENTE_CORRETO_AUTOMATIZADO','CLIENTE B'],['CAPEX_AUTOMATIZADO','CAPEX'],['CAMPOS_PENDENTES_IA','CAPEX']]){
test('separa '+field,()=>assert.equal(groupPending([row('a'),row('b',{[field]:value})]).groups.length,2));
}
test('ignora nao pendentes',()=>assert.equal(groupPending([row('a',{STATUS_PROCESSAMENTO:'OK'})]).summary.pending,0));
test('TR05 e dupla origem vao para triagem uma vez',()=>{const r=groupPending([row('a',{STATUS_VERIFICACAO:'REVISAO_HUMANA'})]);assert.equal(r.triage.length,1);assert.deepEqual(r.triage[0].origins,['TR04','TR05']);});
test('sem ID',()=>assert.equal(groupPending([row('')]).triage[0].reason,'SEM_ID_PERSISTENTE'));
test('ID duplicado inclusive fora da fila',()=>assert.equal(groupPending([row('a'),row('a',{STATUS_PROCESSAMENTO:'OK'})]).triage[0].reason,'ID_DUPLICADO'));
test('campo desconhecido',()=>assert.equal(groupPending([row('a',{CAMPOS_PENDENTES_IA:'OUTRO'})]).triage[0].reason,'CAMPO_DESCONHECIDO'));
test('campo vazio',()=>assert.equal(groupPending([row('a',{CAMPOS_PENDENTES_IA:''})]).triage[0].reason,'SEM_CAMPOS_EXPLICITOS'));
test('contexto incompleto',()=>assert.equal(groupPending([row('a',{CL:''})]).triage[0].reason,'CONTEXTO_INCOMPLETO'));
test('ordem dos campos nao interfere',()=>assert.equal(groupPending([row('a',{CAMPOS_PENDENTES_IA:'CAPEX | CONTA'}),row('b',{CAMPOS_PENDENTES_IA:'CONTA | CAPEX'})]).groups.length,1));
test('nao altera entrada',()=>{const rows=[row('a')];const before=JSON.stringify(rows);groupPending(rows);assert.equal(JSON.stringify(rows),before);});
