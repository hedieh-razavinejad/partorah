/* لایهٔ دسترسی به داده؛ تنها راه نوشتن داده برای صفحه‌ها و کامپوننت‌ها.
   انتخاب Adapter فقط همین‌جا و با تنظیم محیطی VITE_DATA_MODE (local | api) انجام می‌شود.
   همهٔ متدها Promise برمی‌گردانند و خطا را با قالب {status, code, message, field?} رد می‌کنند. */
import { dataMode } from '../config.js'
import { localAdapter } from './localAdapter.js'
import { createApiAdapter } from '../api/apiAdapter.js'

let adapter=dataMode()==='api'?createApiAdapter():localAdapter;
let listener=null;
export const setDataAdapter=a=>{adapter=a};
export const getDataAdapter=()=>adapter;
export const selectAdapterFromConfig=()=>{adapter=dataMode()==='api'?createApiAdapter():localAdapter;return adapter};
/* dataStore بعد از هر نوشتن، حافظهٔ نهان را تازه می‌کند (فقط در حالت api مؤثر است) */
export const onDataChanged=fn=>{listener=fn};
const done=async(scope,result)=>{if(listener)await listener(scope);return result};

export const repositoryFor=table=>({
  getAll:query=>adapter.getAll(table,query),
  getById:id=>adapter.getById(table,id),
  create:async payload=>done(table,await adapter.create(table,payload)),
  update:async(id,payload)=>done(table,await adapter.update(table,id,payload)),
  patch:async(id,partial)=>done(table,await adapter.patch(table,id,partial)),
  remove:async id=>done(table,await adapter.remove(table,id))
});
const childRepository=list=>({
  create:async(learningId,payload)=>done('learning',await adapter.createChild('learning',learningId,list,payload)),
  update:async(learningId,id,payload)=>done('learning',await adapter.updateChild('learning',learningId,list,id,payload)),
  patch:async(learningId,id,partial)=>done('learning',await adapter.patchChild('learning',learningId,list,id,partial)),
  remove:async(learningId,id)=>done('learning',await adapter.removeChild('learning',learningId,list,id))
});
export const sessionRepository=childRepository('sessions');
export const questionRepository=childRepository('questions');
export const settingsRepository={
  get:()=>adapter.getSettings(),
  update:async patch=>done('settings',await adapter.updateSettings(patch)),
  getDayColors:()=>adapter.getDayColors(),
  setDayColor:async(date,color)=>done('dayColors',await adapter.setDayColor(date,color||null))
};

export const courseRepository=repositoryFor('courses');
export const classRepository=repositoryFor('classes');
export const examRepository=repositoryFor('exams');
export const assignmentRepository=repositoryFor('assignments');
export const projectRepository=repositoryFor('projects');
export const taskRepository=repositoryFor('tasks');
export const eventRepository=repositoryFor('events');
export const skillRepository=repositoryFor('skills');
export const resourceRepository=repositoryFor('resources');
export const learningRepository=repositoryFor('learning');
export const noteRepository=repositoryFor('notes');
export const entryRepository=repositoryFor('entries');
