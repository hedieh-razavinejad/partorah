/* Adapter واقعی: همان قرارداد Adapter محلی را روی REST پیاده می‌کند.
   پاسخ‌ها بررسی می‌شوند؛ ساختار نامعتبر → ApiError(INVALID_RESPONSE). */
import { ENDPOINTS,CHILD_LISTS,SETTINGS_ENDPOINT,DAY_COLORS_ENDPOINT } from './endpoints.js'
import { apiRequest,ApiError } from './client.js'

const bad=()=>new ApiError(502,'INVALID_RESPONSE','پاسخ سرور قابل‌فهم نیست.');
const asList=v=>{if(!Array.isArray(v))throw bad();return v};
const asRecord=v=>{if(!v||typeof v!=='object'||Array.isArray(v)||v.id===undefined||v.id===null)throw bad();return v};
const asObject=v=>{if(!v||typeof v!=='object'||Array.isArray(v))throw bad();return v};

export function createApiAdapter(request=apiRequest){
  const base=table=>{if(!ENDPOINTS[table])throw new ApiError(0,'DATA','جدول ناشناخته: '+table);return ENDPOINTS[table]};
  const sub=(table,parentId,list,id)=>{
    if(table!=='learning'||!CHILD_LISTS.includes(list))throw new ApiError(0,'DATA','فهرست ناشناخته: '+table+'/'+list);
    return base(table)+'/'+encodeURIComponent(parentId)+'/'+list+(id===undefined?'':'/'+encodeURIComponent(id));
  };
  const id=x=>encodeURIComponent(x);
  return{
    getAll:async(table,query)=>asList(await request(base(table),{query})),
    getById:async(table,i)=>{try{return asRecord(await request(base(table)+'/'+id(i)))}catch(e){if(e&&e.status===404)return null;throw e}},
    create:async(table,payload)=>asRecord(await request(base(table),{method:'POST',body:payload})),
    update:async(table,i,payload)=>asRecord(await request(base(table)+'/'+id(i),{method:'PUT',body:payload})),
    patch:async(table,i,partial)=>asRecord(await request(base(table)+'/'+id(i),{method:'PATCH',body:partial})),
    remove:async(table,i)=>{await request(base(table)+'/'+id(i),{method:'DELETE'});return null},
    createChild:async(table,pid,list,payload)=>asRecord(await request(sub(table,pid,list),{method:'POST',body:payload})),
    updateChild:async(table,pid,list,cid,payload)=>asRecord(await request(sub(table,pid,list,cid),{method:'PUT',body:payload})),
    patchChild:async(table,pid,list,cid,partial)=>asRecord(await request(sub(table,pid,list,cid),{method:'PATCH',body:partial})),
    removeChild:async(table,pid,list,cid)=>{await request(sub(table,pid,list,cid),{method:'DELETE'});return null},
    getSettings:async()=>asObject(await request(SETTINGS_ENDPOINT)),
    updateSettings:async patch=>asObject(await request(SETTINGS_ENDPOINT,{method:'PATCH',body:patch})),
    getDayColors:async()=>asObject(await request(DAY_COLORS_ENDPOINT)),
    setDayColor:async(date,color)=>{
      if(color)await request(DAY_COLORS_ENDPOINT+'/'+id(date),{method:'PUT',body:{color}});
      else await request(DAY_COLORS_ENDPOINT+'/'+id(date),{method:'DELETE'});
      return null;
    }
  };
}
