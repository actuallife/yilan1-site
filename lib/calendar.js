// 行事曆事件的分團視角：翔鷹團有自己的日期、地點與月召
export function leadOf(ev, slug) {
  if (slug === 'eagle') return ev.eagle?.lead || ev.leads?.eagle || null;
  return ev.leads?.[slug] || null;
}

export function placeOf(ev, slug) {
  if (slug === 'eagle') return ev.eagle?.place || ev.place;
  if (slug === 'parents') return ev.place;
  return ev.places?.[slug] || ev.place;
}

/** 翔鷹團的日期：eagle.date 為 null 表示待定；未列出則同母團 */
export function eagleDate(ev) {
  if (!ev.eagle || !('date' in ev.eagle)) return { date: ev.date, endDate: ev.endDate, differs: false };
  if (ev.eagle.date === null) return { date: null, differs: true };
  return { date: ev.eagle.date, endDate: ev.eagle.endDate, differs: ev.eagle.date !== ev.date };
}

/** 某分團看到的行事曆（翔鷹團換成自己的日期與地點；只屬於其他分團的活動不列） */
export function calendarForTeam(events, slug) {
  return events
    .filter((e) => !e.only || e.only === slug)
    .map((e) => {
      if (slug !== 'eagle' || e.special) return e;
      const d = eagleDate(e);
      return { ...e, date: d.date || e.date, endDate: d.date ? d.endDate : e.endDate, dateTBD: d.date === null, place: placeOf(e, 'eagle') };
    });
}
