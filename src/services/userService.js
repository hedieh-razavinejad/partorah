/* اطلاعات کاربر و مدیریت کاربران (نمایشی؛ در پروژهٔ واقعی با /me و /admin/users جایگزین می‌شود).
   صفحه‌ها فقط از این ماژول با «کاربران» کار می‌کنند، نه از db. */
import { users, currentUser, mutateUsers } from './db.js'
import { fail } from '../utils/errors.js'
import { DEMO_PHONE } from '../constants/app.js'

export const isDemoUser=()=>{const u=currentUser();return!!u&&u.phone===DEMO_PHONE};
export const getCurrentUser=()=>currentUser()||null;
export const getMe=()=>{const u=currentUser();return u?{...u}:{name:'',phone:''}};
export const listUsers=()=>users.map(u=>({...u}));
export const isPhoneTaken=phone=>users.some(u=>u.phone===phone);
export async function updateProfile({name,email,avatar}){
  const u=currentUser();if(!u)throw fail(401,'UNAUTHORIZED','نشست شما تمام شده است.');
  if(!String(name||'').trim())throw fail(422,'VAL-01','نام نمایشی را وارد کنید.','name');
  mutateUsers(()=>{Object.assign(u,{name:name.trim(),email:email||'',avatar:avatar||''})});
  return{...u};
}
