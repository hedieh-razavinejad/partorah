import { computed } from 'vue'
import { J, jParts, todayIso, MONTHS, fa } from '../utils/date.js'

/* تبدیل مقدار ISO به روز، ماه و سال شمسی و برعکس */
export function useJalaliDate(getValue, setValue) {
  const thisYear = jParts(todayIso()).y
  const parts = computed(() => jParts(getValue() || todayIso()))
  const set = (key, v) => {
    const p = { ...parts.value, [key]: Number(v) }
    let iso = J.toIso(p.y, p.m, p.d)
    while (!iso && p.d > 28) { p.d--; iso = J.toIso(p.y, p.m, p.d) }
    setValue(iso)
  }
  /* سال ذخیره‌شده (مثلاً از ورود فایل) همیشه در فهرست هست تا انتخاب خالی نشان داده نشود */
  const years = computed(() => {
    const list = [thisYear - 2, thisYear - 1, thisYear, thisYear + 1, thisYear + 2]
    const y = parts.value.y
    if (Number.isFinite(y) && !list.includes(y)) list.push(y)
    return list.sort((a, b) => a - b)
  })
  return { parts, set, years, MONTHS, fa }
}
