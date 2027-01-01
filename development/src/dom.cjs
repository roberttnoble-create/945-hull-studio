// Extracted from frozen v0.4.1; engineering behavior retained.

const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opts=(a,v)=>a.map(([k,n])=>'<option value="'+esc(k)+'"'+(k===v?' selected':'')+'>'+esc(n)+'</option>').join('');
const num=(id,v,step='.125',extra='')=>'<input id="'+id+'" type="number" inputmode="decimal" step="'+step+'" value="'+esc(v)+'" '+extra+'>';
const field=(title,html)=>'<label>'+title+'</label>'+html;

module.exports = { $, esc, opts, num, field };
