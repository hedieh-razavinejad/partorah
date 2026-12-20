import { tableRows, findRow, getSettings, getDayColors } from '../services/dataStore.js'
import { getMe } from '../services/userService.js'
import { planItems } from '../services/plan.js'
import { ui } from './useUi.js'

/* خواندن داده‌ها وابسته به rev تا بعد از هر تغییر به‌روز شود. صفحه‌ها فقط از اینجا (یا repositories) به داده می‌رسند. */
export const rows=(table,domain)=>{ui.rev;return tableRows(table).filter(r=>!domain||!r.domain||r.domain===domain).slice()};
export const row=(table,id)=>{ui.rev;const r=findRow(table,id);return r?{...r}:null};
export const me=()=>{ui.rev;return getMe()};
export const plan=(from,to)=>{ui.rev;return planItems(from,to)};
export const settings=()=>{ui.rev;return getSettings()};
export const dayColors=()=>{ui.rev;return getDayColors()};
