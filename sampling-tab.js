(() => {
  'use strict';
  const get=part=>document.getElementById('sampling-'+part);
  const number=new Intl.NumberFormat('th-TH',{maximumFractionDigits:2});
  const dateFormat=new Intl.DateTimeFormat('th-TH',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const dateText=value=>value?dateFormat.format(new Date(value+'T00:00:00Z')):'—';
  const typeLabels={soil:'ดิน',water:'น้ำ',plant:'พืช / ข้าว'};
  const coordinateLabels={recorded:'Lat/Long ที่บันทึก',converted:'แปลงจาก X/Y',review:'พิกัดรอตรวจ',missing:'ไม่มีพิกัด'};
  const filters=['round','tambon','moo','type','coordinate','query'];
  const ready=()=>Boolean(state.currentUser&&state.cloudToken&&state.dataLoaded);
  const present=n=>typeof n==='number'&&Number.isFinite(n);
  const formatted=value=>present(value)?number.format(value):'—';
  const types=r=>Object.keys(typeLabels).filter(key=>r[key]);
  const badges=r=>types(r).map(key=>'<span class="sampling-badge">'+typeLabels[key]+'</span>').join('');
  const lists={records:[],visible:[],pending:[]};
  const coordCache=new WeakMap();
  let loaded=false, loading=false, busy=false, fileVersion=0, activeEdit=null;
  let map, layer;
  const pins=new Map();

  function note(part,message,error=false) {
    const el=get(part);
    el.textContent=message;
    el.classList.toggle('error',error);
  }
  function requestError(error) {
    return error.code==='UNKNOWN_ACTION'?'Apps Script รุ่นที่ใช้อยู่ยังไม่รองรับแท็บจุดเก็บตัวอย่าง กรุณาอัปเดต Apps Script จากชุดนี้':error.message;
  }
  function coords(record) {
    if(coordCache.has(record))return coordCache.get(record);
    const direct=present(record.latitude)&&present(record.longitude)?[record.latitude,record.longitude]:null;
    const fromUtm=present(record.utm_x)&&present(record.utm_y)?utm47NToLatLng(record.utm_x,record.utm_y):null;
    const alternate=fromUtm?[fromUtm.lat,fromUtm.lng]:null;
    let gap=null;
    if(direct&&alternate){
      const rad=Math.PI/180;
      const a=Math.sin((direct[0]-alternate[0])*rad/2)**2+
        Math.cos(direct[0]*rad)*Math.cos(alternate[0]*rad)*Math.sin((direct[1]-alternate[1])*rad/2)**2;
      gap=Math.round(12742017.6*Math.asin(Math.sqrt(Math.min(a,1))));
    }
    const location=direct||alternate;
    const result={location,alternate,gap,kind:gap>25?'review':direct?'recorded':alternate?'converted':'missing'};
    coordCache.set(record,result);
    return result;
  }
  function group(rows,field) {
    const counts=new Map();
    for(const row of rows){
      const key=field(row);
      counts.set(key,(counts.get(key)||0)+1);
    }
    return counts;
  }
  function options(part,choices,all) {
    const input=get(part),previous=input.value;
    input.replaceChildren(new Option(all,''));
    choices.forEach(([value,label])=>input.add(new Option(label,value)));
    if(choices.some(([value])=>String(value)===previous))input.value=previous;
  }
  function updateFilters(preferredRound) {
    const rounds=Array.from(new Set(lists.records.map(r=>r.round))).sort((a,b)=>a.localeCompare(b,'th',{numeric:true}));
    options('round',rounds.map(round=>[round,round]),'ทุกรอบ');
    if(rounds.includes(preferredRound))get('round').value=preferredRound;
    const activeRound=get('round').value;
    const available=lists.records.filter(r=>!activeRound||r.round===activeRound);
    const areas=Array.from(new Set(available.map(r=>r.tambon))).sort((a,b)=>a.localeCompare(b,'th'));
    options('tambon',areas.map(area=>[area,'ต.'+area]),'ทุกตำบล');
    const activeTambon=get('tambon').value;
    const villages=Array.from(new Set(available.filter(r=>!activeTambon||r.tambon===activeTambon).map(r=>r.moo))).sort((a,b)=>a-b);
    options('moo',villages.map(moo=>[moo,'หมู่ '+moo]),'ทุกหมู่');
  }
  function filtered() {
    const [round,tambon,moo,type,coordinate,query]=filters.map(part=>get(part).value.trim());
    const q=query.toLocaleLowerCase('th');
    return lists.records.filter(r=>(!round||r.round===round)&&(!tambon||r.tambon===tambon)
      &&(!moo||String(r.moo)===moo)&&(!type||r[type])&&(!coordinate||coords(r).kind===coordinate)
      &&(!q||(r.point_code+' '+r.crop).toLocaleLowerCase('th').includes(q)));
  }
  function renderSummary(rows) {
    const counts=[['จุดเก็บตัวอย่าง',rows.length],...Object.entries(typeLabels).map(([key,label])=>['จุดเก็บ'+label,rows.filter(r=>r[key]).length])];
    get('kpis').innerHTML=counts.map(([name,count])=>'<div>'+name+'<strong>'+number.format(count)+'</strong></div>').join('');
    const villages=group(rows,r=>r.tambon+'|'+r.moo).size;
    get('coverage').textContent='แสดง '+number.format(rows.length)+' จุด · '+number.format(villages)+' หมู่บ้าน';
    const distance=rows.filter(r=>present(r.distance_m));
    const water=Array.from(group(rows,r=>r.water_source||'ไม่ระบุ')).sort((a,b)=>b[1]-a[1]);
    const graphs=[
      ['จุดเก็บตามตำบล',Array.from(group(rows,r=>'ต.'+r.tambon))],
      ['ระยะจากแม่น้ำกกตามที่บันทึก',[
        ['ไม่เกิน 200 ม.',distance.filter(r=>r.distance_m<=200).length],
        ['มากกว่า 200–350 ม.',distance.filter(r=>r.distance_m>200&&r.distance_m<=350).length],
        ['มากกว่า 350 ม.',distance.filter(r=>r.distance_m>350).length],
        ['ไม่ระบุระยะ',rows.length-distance.length],
      ]],
      ['แหล่งน้ำใช้ในแปลง',[...water.slice(0,4),...(water.length>4?[['แหล่งอื่น',water.slice(4).reduce((sum,row)=>sum+row[1],0)]]:[])]]
    ];
    get('summary').innerHTML=graphs.map(([title,items])=>'<article><h4>'+title+'</h4>'+items.map(([label,count])=>
      '<div class="sampling-bar"><span>'+esc(label)+'</span><meter aria-label="'+esc(label)+'" max="'+Math.max(rows.length,1)+'" value="'+count+'"></meter><strong>'+count+'</strong></div>'
    ).join('')+'</article>').join('');
  }
  function renderList(rows) {
    get('rows').innerHTML=rows.map(r=>{
      const code=esc(r.point_code),id=esc(r.id),geo=coords(r);
      return '<tr><td>'+(geo.location?'<button class="sampling-code" type="button" data-locate="'+id+'">'+code+'</button>':code)+
        '</td><td>ม.'+r.moo+' ต.'+esc(r.tambon)+'</td><td>'+badges(r)+'</td><td>'+esc(r.crop||'—')+'</td><td>'+
        (present(r.distance_m)?formatted(r.distance_m)+' ม.':'—')+'</td><td>'+dateText(r.sample_date)+'</td><td><span class="sampling-badge '+geo.kind+'">'+
        coordinateLabels[geo.kind]+'</span></td><td><button type="button" class="btn btn-outline btn-sm" data-edit="'+id+'">แก้ไข</button></td></tr>';
    }).join('')||'<tr><td colspan="8">ไม่พบรายการในตัวกรองนี้</td></tr>';
  }
  function popup(r) {
    const c=coords(r);
    const details=[
      ['รอบเก็บ',r.round],['พื้นที่','ม.'+r.moo+' ต.'+r.tambon],
      ['ชื่อ–สกุลผู้ให้ข้อมูล',r.owner_name],['พืชในแปลง',r.crop],
      ['พื้นที่แปลง',present(r.area_rai)?formatted(r.area_rai)+' ไร่':''],
      ['แหล่งน้ำในแปลง',r.water_source],
      ['ระยะห่างจากแม่น้ำกก',present(r.distance_m)?formatted(r.distance_m)+' ม.':''],
      ['ระดับความสูง',present(r.elevation_m)?formatted(r.elevation_m)+' ม.':''],
      ['วันที่และเวลาเก็บ',dateText(r.sample_date)+(r.sample_time?' '+r.sample_time+' น.':'')],
      ['ประวัติน้ำท่วม',r.flood_history],['พิกัดแสดงบนแผนที่',c.location.map(n=>n.toFixed(6)).join(', ')],
      ['ที่มาพิกัด',coordinateLabels[c.kind]],['หมายเหตุ',r.notes],
    ];
    if(c.kind==='review')details.push(['พิกัดที่แปลงจาก X/Y',c.alternate.map(n=>n.toFixed(6)).join(', ')+' · ห่าง '+formatted(c.gap)+' ม.']);
    return '<div class="sampling-popup"><h4>'+esc(r.point_code)+'</h4><p>'+badges(r)+'</p>'+
      '<p>'+wellGoogleMapsLink(...c.location)+'</p><dl>'+
      details.filter(([,value])=>value).map(([label,value])=>'<dt>'+label+'</dt><dd>'+esc(value)+'</dd>').join('')+'</dl></div>';
  }
  function setupMap() {
    if(map||typeof L==='undefined')return;
    map=L.map(get('map')).setView([20.056,99.415],12);
    const topo=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles © Esri'});
    const sat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles © Esri, Maxar, Earthstar Geographics'});
    topo.addTo(map);
    L.control.layers({'ภูมิประเทศ':topo,'ดาวเทียม':sat}).addTo(map);
    L.control.scale({imperial:false}).addTo(map);
    layer=L.layerGroup().addTo(map);
  }
  function fitMap() {
    if(!map||!pins.size)return;
    const bounds=L.latLngBounds(Array.from(pins.values(),marker=>marker.getLatLng()));
    map.fitBounds(bounds,{padding:[34,34],maxZoom:16});
  }
  function renderMap(rows,fit) {
    if(!map){
      get('map').hidden=true;
      get('fit').disabled=true;
      note('map-info','แผนที่ยังไม่พร้อม ข้อมูลพิกัดเปิดดูได้จากทะเบียน');
      return;
    }
    get('map').hidden=false;
    map.closePopup();layer.clearLayers();pins.clear();
    const clusters=groupRowsByCoordinate(rows);
    for(const cluster of clusters.values()){
      const [r]=cluster,geo=coords(r),review=cluster.some(item=>coords(item).kind==='review');
      const color=review?'#a65f15':r.tambon==='ท่าตอน'?'#167866':r.tambon==='แม่นาวาง'?'#246fa3':'#6e6694';
      const marker=L.circleMarker(geo.location,{radius:cluster.length>1?9:7,color:'#fff',weight:2,fillColor:color,fillOpacity:.92}).addTo(layer);
      for(const item of cluster)pins.set(item.id,marker);
      marker.bindTooltip(esc(cluster.map(item=>item.point_code).join(', ')));
      const content=()=>cluster.length===1?popup(r):cluster.map((item,i)=>
        '<div class="sampling-popup"><details'+(i===0?' open':'')+'><summary>'+esc(item.point_code)+'</summary>'+popup(item)+'</details></div>').join('');
      marker.bindPopup(content,{maxHeight:330});
    }
    get('fit').disabled=!pins.size;
    const missing=rows.length-pins.size,review=rows.filter(r=>coords(r).kind==='review').length;
    note('map-info','เขียว: ท่าตอน · ฟ้า: แม่นาวาง · ม่วง: ตำบลอื่น · ส้ม: รอตรวจพิกัด '+review+' จุด · ไม่มีพิกัด '+missing+' จุด');
    if(fit){map.invalidateSize({pan:false});fitMap();}
  }
  function groupRowsByCoordinate(rows) {
    const clusters=new Map();
    for(const row of rows){
      const location=coords(row).location;
      if(!location)continue;
      const key=location.map(n=>n.toFixed(5)).join(',');
      if(!clusters.has(key))clusters.set(key,[]);
      clusters.get(key).push(row);
    }
    return clusters;
  }
  function render(fit=true) {
    lists.visible=filtered();
    renderSummary(lists.visible);
    renderList(lists.visible);
    renderMap(lists.visible,fit);
  }
  function lockControls() {
    for(const part of ['add','refresh','file','save','close','commit'])get(part).disabled=busy||loading;
  }
  async function load() {
    if(!ready()||loading||busy)return;
    const epoch=state.sessionEpoch;
    loading=true;lockControls();note('status','กำลังโหลดทะเบียนจุดเก็บตัวอย่าง…');
    try {
      const result=await cloudRequest({action:'samplingList'});
      if(epoch!==state.sessionEpoch)return;
      lists.records=result.records;
      loaded=true;updateFilters();render();
      note('status',lists.records.length?'':'ยังไม่มีรายการในทะเบียนนี้ เริ่มจากเพิ่มจุดหรือเลือกไฟล์นำเข้าได้ค่ะ');
    } catch(error) {
      if(epoch===state.sessionEpoch)note('status',requestError(error),true);
    } finally {
      if(epoch===state.sessionEpoch){loading=false;lockControls();}
    }
  }

  function formInput([name,label,kind,required]) {
    const mark=required?' *':'';
    if(kind==='checkbox')return '<label class="sample-check"><input type="checkbox" name="'+name+'"> '+label+'</label>';
    if(kind==='textarea')return '<label class="wide">'+label+'<textarea name="'+name+'" rows="2" maxlength="2000"></textarea></label>';
    const type=kind==='integer'?'number':kind;
    const step=kind==='integer'?' step="1"':kind==='number'?' step="any"':'';
    return '<label>'+label+mark+'<input name="'+name+'" type="'+type+'"'+step+(required?' required':'')+(kind==='text'?' maxlength="200"':'')+'></label>';
  }
  function openEditor(record) {
    if(!ready()||busy||loading)return;
    const form=get('form');
    form.reset();
    const id=record?.id||globalThis.crypto.randomUUID();
    activeEdit={id,rev:record?record._rev:0};
    for(const [field,,kind] of SamplingModel.fields){
      const input=form.elements.namedItem(field);
      if(kind==='checkbox')input.checked=Boolean(record?.[field]);
      else input.value=record?.[field]??(field==='round'?get('round').value:field==='sample_date'?bangkokToday():'');
    }
    get('editor-title').textContent=record?'แก้ไขจุด '+record.point_code:'เพิ่มจุดเก็บตัวอย่าง';
    note('form-info','');
    get('editor').showModal();
  }
  async function save(event) {
    event.preventDefault();
    if(!ready()||busy||!activeEdit)return;
    const form=get('form');
    const inputs=Object.fromEntries(SamplingModel.fields.map(([field,,kind])=>{
      const input=form.elements.namedItem(field);
      return [field,kind==='checkbox'?input.checked:input.value];
    }));
    let record;
    try{record=SamplingModel.normalize(inputs);}
    catch(error){note('form-info',error.message,true);return;}
    const epoch=state.sessionEpoch;
    busy=true;lockControls();note('form-info','กำลังบันทึก…');
    try {
      const result=await cloudRequest({action:'samplingSave',record:{...record,id:activeEdit.id},expected_revision:activeEdit.rev});
      if(epoch!==state.sessionEpoch)return;
      replaceRecords([result.record]);
      get('editor').close();
      updateFilters(record.round);render();
      note('status','บันทึกจุด '+record.point_code+' ลง Google Sheets แล้ว');
    } catch(error) {
      if(epoch===state.sessionEpoch)note('form-info',requestError(error),true);
    } finally {
      if(epoch===state.sessionEpoch){busy=false;lockControls();}
    }
  }
  function replaceRecords(saved) {
    const updates=new Map(lists.records.map(r=>[r.id,r]));
    saved.forEach(row=>updates.set(row.id,row));
    lists.records=Array.from(updates.values()).sort((a,b)=>b.sample_date.localeCompare(a.sample_date)||a.point_code.localeCompare(b.point_code,'en',{numeric:true}));
  }

  function clearImport() {
    lists.pending=[];get('preview').innerHTML='';get('commit').hidden=true;
  }
  async function previewImport(event) {
    const version=++fileVersion,epoch=state.sessionEpoch,file=event.target.files[0];
    clearImport();note('import-info','');
    if(!ready()||!file)return;
    if(file.size>1024*1024){note('import-info','รองรับไฟล์ CSV ขนาดไม่เกิน 1 MB',true);return;}
    try {
      const text=await file.text();
      if(version!==fileVersion||epoch!==state.sessionEpoch)return;
      const [header,...rows]=parseCsvRows(text);
      const keys=(header||[]).map(value=>value.trim());
      if(keys.length!==SamplingModel.headers.length||new Set(keys).size!==keys.length||keys.some(key=>!SamplingModel.headers.includes(key))){
        throw Error('หัวคอลัมน์ไม่ตรงกับเทมเพลต CSV');
      }
      if(!rows.length||rows.length>200)throw Error('ไฟล์ต้องมี 1–200 รายการ');
      const normalized=[],errors=[],seen=new Set();
      const known=new Map(lists.records.map(r=>[SamplingModel.keyOf(r),r]));
      let repeats=0;
      for(let i=0;i<rows.length;i++){
        try{
          if(rows[i].length!==keys.length)throw Error('จำนวนคอลัมน์ไม่ถูกต้อง');
          const row=SamplingModel.normalize(Object.fromEntries(keys.map((key,j)=>[key,rows[i][j]])));
          const key=SamplingModel.keyOf(row);
          if(seen.has(key))throw Error('รหัสจุดซ้ำในรอบเดียวกัน');
          seen.add(key);
          const old=known.get(key);
          if(old&&!SamplingModel.same(old,row))throw Error('รหัส '+row.point_code+' มีข้อมูลต่างจากทะเบียน');
          if(old)repeats++;
          normalized.push(row);
        }catch(error){errors.push('รายการที่ '+(i+1)+' '+error.message);}
      }
      if(errors.length){
        note('import-info','พบรายการที่ต้องแก้ '+errors.length+' รายการ กรุณาตรวจไฟล์ก่อนนำเข้า',true);
        get('preview').innerHTML='<ul>'+errors.slice(0,15).map(error=>'<li>'+esc(error)+'</li>').join('')+'</ul>';
        return;
      }
      lists.pending=normalized;
      const countReview=normalized.filter(row=>coords(row).kind==='review').length;
      note('import-info','ตรวจได้ '+normalized.length+' รายการ · ใหม่ '+(normalized.length-repeats)+' · ตรงกับทะเบียน '+repeats+' · พิกัดรอตรวจ '+countReview);
      get('preview').innerHTML='<div class="table-responsive"><table class="data-table"><thead><tr><th>รหัสจุด</th><th>รอบเก็บ</th><th>พื้นที่</th><th>วันที่เก็บ</th><th>พิกัด</th></tr></thead><tbody>'+
        normalized.map(r=>'<tr><td>'+esc(r.point_code)+'</td><td>'+esc(r.round)+'</td><td>ม.'+r.moo+' ต.'+esc(r.tambon)+'</td><td>'+dateText(r.sample_date)+
          '</td><td>'+coordinateLabels[coords(r).kind]+'</td></tr>').join('')+'</tbody></table></div>';
      get('commit').hidden=false;
    } catch(error) {
      if(version===fileVersion&&epoch===state.sessionEpoch)note('import-info',error.message,true);
    }
  }
  async function commitImport() {
    if(!ready()||busy||!lists.pending.length)return;
    const epoch=state.sessionEpoch;
    busy=true;lockControls();
    note('import-info','กำลังตรวจและบันทึกข้อมูลเข้า Google Sheets…');
    try {
      const result=await cloudRequest({action:'samplingImport',records:lists.pending});
      if(epoch!==state.sessionEpoch)return;
      replaceRecords(result.records);
      const latest=result.records[0]?.round||get('round').value;
      updateFilters(latest);render();
      clearImport();get('file').value='';
      note('import-info','นำเข้าแล้ว '+result.added+' รายการ · ข้ามรายการที่ตรงกับทะเบียน '+result.skipped+' รายการ');
      note('status',result.added?'บันทึกชุดนำเข้าแล้ว':'ข้อมูลในไฟล์ตรงกับทะเบียน');
    } catch(error) {
      if(epoch===state.sessionEpoch)note('import-info',requestError(error),true);
    } finally {
      if(epoch===state.sessionEpoch){busy=false;lockControls();}
    }
  }

  get('fields').innerHTML=SamplingModel.fields.map(formInput).join('');
  get('guide').innerHTML=SamplingModel.fields.map(([key,label,,required])=>'<p><code>'+key+'</code> '+label+(required?' (ต้องกรอก)':'')+'</p>').join('')+
    '<p>ชนิดตัวอย่างใช้ 1 หรือ 0 วันที่ใช้ ค.ศ. YYYY-MM-DD หรือ วว/ดด/ปปปป เวลาใช้ HH:MM</p>';
  filters.forEach(part=>get(part).addEventListener('input',()=>{
    if(part==='round'||part==='tambon')updateFilters();
    render();
  }));
  get('reset').addEventListener('click',()=>{filters.forEach(part=>get(part).value='');updateFilters();render();});
  get('refresh').addEventListener('click',load);
  get('add').addEventListener('click',()=>openEditor());
  get('fit').addEventListener('click',fitMap);
  get('close').addEventListener('click',()=>get('editor').close());
  get('editor').addEventListener('cancel',event=>{if(busy)event.preventDefault();});
  get('editor').addEventListener('close',()=>{activeEdit=null;get('form').reset();note('form-info','');});
  get('form').addEventListener('submit',save);
  get('file').addEventListener('change',previewImport);
  get('commit').addEventListener('click',commitImport);
  get('rows').addEventListener('click',event=>{
    if(!ready())return;
    const edit=event.target.closest('[data-edit]'),locate=event.target.closest('[data-locate]');
    const record=lists.records.find(r=>r.id===(edit?.dataset.edit||locate?.dataset.locate));
    if(!record)return;
    if(edit){openEditor(record);return;}
    const p=coords(record);
    const marker=pins.get(record.id);
    if(marker){
      map.setView(p.location,Math.max(map.getZoom(),15));
      const detail=L.popup({maxHeight:330}).setLatLng(p.location).setContent(popup(record));
      detail.openOn(map);
      get('map-title').scrollIntoView({behavior:'smooth',block:'start'});
    }else if(p.location){
      const n=p.location.map(value=>value.toFixed(6)).join(', ');
      note('map-info',record.point_code+' · '+n+' · '+coordinateLabels[p.kind]);
    }
  });
  window.samplingOpen=()=>{
    if(!ready())return;
    setupMap();
    if(loaded){render();return;}
    load();
  };
  window.samplingClearSession=()=>{
    fileVersion++;
    loaded=loading=busy=false;activeEdit=null;
    lists.records=[];lists.visible=[];
    clearImport();
    if(get('editor').open)get('editor').close();
    get('form').reset();get('file').value='';
    filters.forEach(part=>get(part).value='');
    updateFilters();renderSummary([]);renderList([]);
    map?.closePopup();layer?.clearLayers();pins.clear();
    for(const part of ['status','import-info','map-info','form-info'])note(part,'');
    lockControls();
  };
})();
