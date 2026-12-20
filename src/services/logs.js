/* «بک‌اند» ساختگی: داده در مرورگر می‌ماند؛ در پروژهٔ واقعی با API جایگزین می‌شود. */
import { KEY } from '../constants/app.js'
import { load, stashQuiet } from './storage.js'

export let errorLog=load(KEY+'-errors')||[];
export let auditLog=load(KEY+'-audit')||[];
export const logError=e=>{errorLog.unshift({at:new Date().toISOString(),code:e.code||'UI',message:e.message});errorLog=errorLog.slice(0,30);stashQuiet(KEY+'-errors',errorLog)};
export function addAudit(text){auditLog.unshift({at:new Date().toISOString(),text});stashQuiet(KEY+'-audit',auditLog)}
