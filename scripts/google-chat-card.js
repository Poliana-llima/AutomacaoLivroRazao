'use strict';
const labels={CAPEX:'CAPEX / OH / FB / CART',CONTA:'Conta gerencial',CLIENTE:'Cliente'};
const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function buildCard(group,groupId,version,suggestions={}){
 if(!groupId||!Number.isInteger(version)||version<1)throw new Error('Invalid group identity');
 if(!group.fields?.length||group.fields.some(f=>!Object.hasOwn(labels,f)))throw new Error('Invalid fields');
 const c=group.context;
 if(!String(c['Nome conta debito']??'').trim())throw new Error('Missing debit account');
 const line=(label,value)=>({decoratedText:{topLabel:label,text:esc(value)||'Não informado',wrapText:true}});
 const action=(fn)=>({function:fn,parameters:[{key:'groupId',value:String(groupId)},{key:'version',value:String(version)}]});
 const widgets=[line('Nome conta débito',c['Nome conta debito']),line('Centro de custo',c['Nome custo']),line('Nome conta crédito',c['Nome conta credito']),line('Complemento',c.Complemento),line('Competência',c.COMPETENCIA_AUTOMATIZADO),line('CAPEX atual',c.CAPEX_AUTOMATIZADO),line('Conta atual',c.CONTA_AUTOMATIZADO),line('Cliente atual',c.CLIENTE_CORRETO_AUTOMATIZADO)];
 for(const f of group.fields){
 const options=(suggestions[f]||[]).filter(s=>s&&s.evidenceId&&typeof s.value==='string'&&s.value.trim()).slice(0,5);
 if(options.length)widgets.push({selectionInput:{name:'sugestao_'+f,label:'Sugestões — '+labels[f],type:'RADIO_BUTTON',items:[...options.map((s,i)=>({text:s.value,value:String(i)})),{text:'Outra classificação',value:'custom',selected:true}]}});
 widgets.push({textInput:{name:'correcao_'+f,label:'Classificação correta — '+labels[f],type:'SINGLE_LINE'}});
 }
 widgets.push({textInput:{name:'justificativa',label:'Observação ou regra (opcional)',type:'MULTIPLE_LINE'}},{selectionInput:{name:'escopo',label:'Aplicação da correção',type:'RADIO_BUTTON',items:[{text:'Somente estes lançamentos',value:'once',selected:true},{text:'Solicitar regra recorrente',value:'always'},{text:'Referência para IA',value:'reference'}]}},{buttonList:{buttons:[{text:'Confirmar classificação',onClick:{action:action('confirmar')}},{text:'Separar grupo',onClick:{action:action('separar')}},{text:'Responder depois',onClick:{action:action('adiar')}}]}});
 return {cardsV2:[{cardId:'revisao-'+groupId,card:{header:{title:'Assistente Livro Razão',subtitle:String(group.quantity)+' lançamento(s)'},sections:[{widgets}]}}]};
}
module.exports={buildCard};
