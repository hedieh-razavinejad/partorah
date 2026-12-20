/* Adapter محلی (نسخهٔ نمایشی): داده در localStorage مرورگر می‌ماند.
   همان قرارداد و همان قالب خطا (status/code/message/field) که Adapter API دارد.
   خروجی‌ها کپی‌اند تا صفحه‌ها نتوانند ناخواسته داده را دستکاری کنند. */
import { db, mutate } from '../db.js'
import { fail } from '../../utils/errors.js'
import { isValidIso } from '../../utils/validation.js'
import { find,createRecord,updateRecord,patchRecord,removeRecord,createChild,updateChild,patchChild,removeChild } from '../records.js'

const copy=r=>r===undefined||r===null?null:JSON.parse(JSON.stringify(r));
const tableOf=t=>{if(!Array.isArray(db[t]))throw fail(400,'DATA','جدول ناشناخته: '+t);return db[t]};
const childRow=(pid,list,id)=>((find('learning',pid)||{})[list]||[]).find(x=>x.id===Number(id));
const onlyLearning=t=>{if(t!=='learning')throw fail(400,'DATA','فقط «مورد یادگیری» جلسه و سؤال دارد.')};

export const localAdapter={
  async getAll(table){return tableOf(table).map(copy)},
  async getById(table,id){tableOf(table);return copy(find(table,id))},
  async create(table,payload){return copy(find(table,createRecord(table,payload)))},
  async update(table,id,payload){return copy(find(table,updateRecord(table,id,payload)))},
  async patch(table,id,partial){return copy(find(table,patchRecord(table,id,partial)))},
  async remove(table,id){removeRecord(table,id);return null},
  async createChild(table,pid,list,payload){onlyLearning(table);return copy(childRow(pid,list,createChild(pid,list,payload)))},
  async updateChild(table,pid,list,cid,payload){onlyLearning(table);return copy(childRow(pid,list,updateChild(pid,list,cid,payload)))},
  async patchChild(table,pid,list,cid,partial){onlyLearning(table);return copy(childRow(pid,list,patchChild(pid,list,cid,partial)))},
  async removeChild(table,pid,list,cid){onlyLearning(table);removeChild(pid,list,cid);return null},
  async getSettings(){return copy(db.settings)},
  async updateSettings(patch){
    if(patch.dueDays!==undefined&&!(patch.dueDays>=1&&patch.dueDays<=30))throw fail(422,'VAL','«نزدیک به موعد» باید عددی بین ۱ تا ۳۰ باشد.','dueDays');
    if(patch.weekStart!==undefined&&![0,1,2].includes(patch.weekStart))throw fail(422,'VAL','شروع هفته معتبر نیست.','weekStart');
    mutate(()=>{db.settings={...db.settings,...patch}});
    return copy(db.settings);
  },
  async getDayColors(){return copy(db.dayColors||{})},
  async setDayColor(date,color){
    if(!isValidIso(date))throw fail(422,'VAL-04','تاریخ معتبر نیست.','date');
    mutate(()=>{db.dayColors=db.dayColors||{};if(color)db.dayColors[date]=color;else delete db.dayColors[date]});
    return null;
  }
};
