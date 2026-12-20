/* قرارداد مسیرهای API (برای توسعه‌دهندهٔ بک‌اند). جزئیات در docs/BACKEND_CONTRACT.md */
export const ENDPOINTS={
  courses:'/courses',classes:'/classes',exams:'/exams',assignments:'/assignments',
  projects:'/projects',tasks:'/tasks',events:'/events',skills:'/skills',
  resources:'/resources',learning:'/learning',notes:'/notes',entries:'/entries'
};
export const CHILD_LISTS=['sessions','questions'];   // فرزندان /learning/:id
export const SETTINGS_ENDPOINT='/settings';
export const DAY_COLORS_ENDPOINT='/day-colors';
export const AUTH_ENDPOINTS={requestCode:'/auth/request-code',verify:'/auth/verify',logout:'/auth/logout',me:'/me'};
