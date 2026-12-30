/* ===== showroom / sold / scrap = off rent: user line hidden, driver cleared, open contract must be closed ===== */
const OFFRENT=['معرض','مباعة','سكراب'];
let ST30={};
const _put30=put;put=async function(col,obj){
  if(col==='cars'&&obj&&obj.id&&OFFRENT.includes(obj.status)){const old=byId('cars',obj.id);const moved=old&&old.status!==obj.status;
    if(obj.driver){obj={...obj,driverOld:obj.driver,driver:''}}
    const r=await _put30(col,obj);
    if(moved){const k=activeK(obj.id);if(k){ST30[obj.id]=obj.status;setTimeout(()=>{toast('السيارة '+obj.plate+' عليها عقد مفتوح #'+k.no+' — اقفله عشان تتحول '+obj.status);closeForm(k)},350)}}
    return r}
  const r=await _put30(col,obj);
  if(col==='contracts'&&obj&&obj.closed&&ST30[obj.carId]){const s=ST30[obj.carId];delete ST30[obj.carId];const c=byId('cars',obj.carId);if(c&&c.status!==s)await _put30('cars',{...c,status:s})}
  return r};
EN["اقفله عشان تتحول"]="close it to switch";
