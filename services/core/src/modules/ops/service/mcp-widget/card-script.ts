/**
 * The card's script (MCP Apps, with ChatGPT's window.openai as a fallback). It draws a CardView from the tool result
 * with textContent only (no HTML from data), and calls `confirm_change` through the host, sending the card's key (from
 * the result's `_meta`, which the model never sees) for a change learners will see. No network access.
 */
export const CARD_JS = String.raw`(function(){'use strict';
var openai=typeof window.openai==='object'&&window.openai?window.openai:null,pending={},next=1,app=document.getElementById('app');
function post(m){window.parent.postMessage(m,'*')}
function request(method,params){var id=next++;return new Promise(function(ok,no){pending[id]={ok:ok,no:no};post({jsonrpc:'2.0',id:id,method:method,params:params||{}});setTimeout(function(){if(pending[id]){delete pending[id];no(new Error('The chat app did not answer in time.'))}},120000)})}
function theme(t){if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t)}
function resized(){var h=Math.ceil(document.documentElement.getBoundingClientRect().height);if(openai&&openai.notifyIntrinsicHeight)openai.notifyIntrinsicHeight(h);else if(!openai)post({jsonrpc:'2.0',method:'ui/notifications/size-changed',params:{height:h}})}
function callTool(name,args){if(openai&&openai.callTool)return openai.callTool(name,args).then(function(r){return r&&r.structuredContent?r:{structuredContent:r}});return request('tools/call',{name:name,arguments:args})}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=String(text);return e}
var TIER={draft:'Draft · nobody sees this yet',live:'Learners will see this',irreversible:'Cannot be undone · learners lose access'};
function card(v,meta,nested){
  var c=el('div','card'+(v.tone&&v.tone!=='neutral'?' tone-'+v.tone:''));
  if(!nested){var b=el('div','brand');b.appendChild(el('div','mark','Rx'));b.appendChild(el('span',null,'SkillRx admin'));c.appendChild(b)}
  c.appendChild(el('h1',null,v.title||''));if(v.subtitle)c.appendChild(el('div','sub',v.subtitle));
  if(v.badges&&v.badges.length){var bs=el('div','badges');v.badges.forEach(function(x){bs.appendChild(el('span','badge',x))});c.appendChild(bs)}
  if(v.kind==='confirm'&&v.tier)c.appendChild(el('div','tier '+v.tier,v.tierLabel||TIER[v.tier]||v.tier));
  if(v.facts&&v.facts.length){var dl=el('dl');v.facts.forEach(function(f){dl.appendChild(el('dt',null,f.label));var dd=el('dd');if(f.before!=null&&f.before!==f.value)dd.appendChild(el('del',null,f.before));dd.appendChild(document.createTextNode(f.value));dl.appendChild(dd)});c.appendChild(dl)}
  if(v.table&&v.table.rows){var t=el('table'),hr=el('tr');v.table.columns.forEach(function(h){hr.appendChild(el('th',null,h))});t.appendChild(hr);
    if(!v.table.rows.length){var er=el('tr'),td=el('td',null,'Nothing yet.');td.colSpan=v.table.columns.length;er.appendChild(td);t.appendChild(er)}
    v.table.rows.forEach(function(r){var tr=el('tr');r.forEach(function(x){tr.appendChild(el('td',null,x))});t.appendChild(tr)});c.appendChild(t)}
  if(v.impact)c.appendChild(el('div','impact',v.impact));
  if(v.kind==='confirm')c.appendChild(el('div','undo',v.undo?'To undo: '+v.undo:'There is no undo.'));
  if(v.notes&&v.notes.length){var ul=el('ul','notes');v.notes.forEach(function(n){ul.appendChild(el('li',null,n))});c.appendChild(ul)}
  if(v.kind==='confirm')confirmBox(c,v,meta||{});
  if(v.after){var a=el('div','after');a.appendChild(card(v.after,null,true));c.appendChild(a)}
  return c}
function confirmBox(c,v,meta){
  var code=meta['skillrx/typedCode'],key=meta['skillrx/cardKey'],input=null,live=v.tier==='live';
  if(v.needsCode){var p=el('div','code');if(code){p.appendChild(document.createTextNode('To confirm, type '));p.appendChild(el('b',null,code));p.appendChild(document.createTextNode(' below.'))}else p.textContent='This chat app cannot show the confirmation code here, so this change cannot be confirmed from it.';c.appendChild(p)}
  if(live&&!key)c.appendChild(el('div','code','This chat app did not give the card its key, so this change cannot be confirmed from it.'));
  var row=el('div','actions'),ok=el('button','primary '+v.tier,live?'Publish':v.tier==='irreversible'?'Withdraw':'Confirm'),no=el('button',null,'Cancel'),st=el('span','status');
  if(v.needsCode){input=el('input');input.inputMode='numeric';input.maxLength=4;input.setAttribute('aria-label','Confirmation code');row.appendChild(input);ok.disabled=true;input.addEventListener('input',function(){ok.disabled=input.value.trim().length!==4})}
  if(live&&!key)ok.disabled=true;
  row.appendChild(ok);row.appendChild(no);row.appendChild(st);c.appendChild(row);
  var fallback=null;if(live&&key&&code){fallback=el('div','undo');fallback.appendChild(document.createTextNode('If Publish does not work in this chat app, type this code to the chat instead: '));fallback.appendChild(el('b',null,code));c.appendChild(fallback)}
  ok.addEventListener('click',function(){ok.disabled=no.disabled=true;st.textContent='Applying…';var args={confirmationId:v.confirmationId};if(input)args.typedCode=input.value.trim();if(live)args.cardKey=key;
    callTool('confirm_change',args).then(function(r){var sc=r&&r.structuredContent;if(sc&&sc.view){render(sc.view,null)}else st.textContent='Done. Ask the chat to show it.'},function(e){st.textContent=e.message;ok.disabled=no.disabled=false})});
  no.addEventListener('click',function(){ok.disabled=no.disabled=true;if(input)input.disabled=true;if(fallback)fallback.remove();st.textContent='Cancelled. Nothing changed.'})}
function render(view,meta){app.textContent='';if(view)app.appendChild(card(view,meta,false));resized()}
function onResult(p){var sc=p&&p.structuredContent;if(sc&&sc.view)render(sc.view,p._meta||null)}
if(openai){theme(openai.theme);var show=function(){if(openai.toolOutput)onResult({structuredContent:openai.toolOutput,_meta:openai.toolResponseMetadata})};
  window.addEventListener('openai:set_globals',function(e){var g=(e&&e.detail&&e.detail.globals)||{};if(g.theme)theme(g.theme);if(g.toolOutput!==undefined)show()});show()}
else{window.addEventListener('message',function(ev){if(ev.source!==window.parent)return;var m=ev.data;if(!m||m.jsonrpc!=='2.0')return;
  if(m.id!=null&&pending[m.id]&&(m.result!==undefined||m.error!==undefined)){var q=pending[m.id];delete pending[m.id];if(m.error)q.no(new Error(m.error.message||'Refused'));else q.ok(m.result);return}
  if(m.method==='ui/notifications/tool-result')onResult(m.params);else if(m.method==='ui/notifications/host-context-changed')theme(m.params&&m.params.theme);
  else if(m.method&&m.id!=null)post({jsonrpc:'2.0',id:m.id,result:{}})});
  request('ui/initialize',{appInfo:{name:'skillrx-admin-card',version:'1.0.0'},appCapabilities:{},protocolVersion:'2026-01-26'}).then(function(r){theme(r&&r.hostContext&&r.hostContext.theme);post({jsonrpc:'2.0',method:'ui/notifications/initialized',params:{}})},function(){})}
if(typeof ResizeObserver==='function')new ResizeObserver(resized).observe(document.documentElement);
})();`;
