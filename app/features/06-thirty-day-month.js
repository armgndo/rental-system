
/* day-counted invoice lines written from now on use the 30-day month; older invoices keep their amounts */
const m30f=f=>function(l,...a){const o=f(l,...a);if(l.mode==='m')delete l.m30;else if(l.start&&l.end)l.m30=1;return o};
dailyLine=m30f(dailyLine);monthlyLine=m30f(monthlyLine);partialToDays=(f=>function(l){const was=l.mode,o=f(l);if(was==='m'&&l.mode==='d')l.m30=1;return o})(partialToDays);useDays=m30f(useDays);
