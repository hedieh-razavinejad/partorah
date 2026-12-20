/* پیشرفت عبور یک بخش از صفحه‌نمایش (۰ تا ۱) */
export const progressOf=(top,height,vh)=>Math.max(0,Math.min(1,(vh*.88-top)/(height*.92+vh*.1)));
