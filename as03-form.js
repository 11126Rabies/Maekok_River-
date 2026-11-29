/* Env-As-03 — แบบฟอร์ม อ้างอิงคู่มือ 58 หน้า หน้า 45–49 (เลขหน้าในเอกสาร) */
function renderAs03Form(host = document.getElementById('as03-form-fields'), attachDrawing = true) {
 if(!host||host.dataset.ready)return;
 host.dataset.ready='1';
 const inp=(label,type='text')=>`<label class="draft-input">${label}<input type="${type}" autocomplete="off" placeholder=""></label>`;
 const select=(title,opts)=>`<div class="draft-question"><strong>${title}</strong><select aria-label="${title}"><option value="">— ยังไม่ระบุ —</option>${opts.map(x=>`<option>${x}</option>`).join('')}</select></div>`;
 const section=(title,body)=>`<section class="content-card draft-section"><h3>${title}</h3>${body}</section>`;
 const yn=['ไม่มี','มี'];
 const days=['มากที่สุด = สัปดาห์ละ 4–5 ครั้ง หรือมากกว่า','มาก = สัปดาห์ละ 2–3 ครั้ง','ปานกลาง = สัปดาห์ละ 1 ครั้ง','น้อย = เดือนละ 1–2 ครั้ง','ไม่ได้กิน'];
 const production=['ผลิตลูกปืน หรือผลิตแผ่นตะกั่วของหม้อแบตเตอรี่','ผลิตเครื่องปั้นดินเผา','ผลิตภัณฑ์ไม้ที่ต้องมีการรักษาเนื้อไม้','ผลิตแก้ว / เป่าแก้ว','ผลิตสารกำจัดศัตรูพืช','ทาสีเรือ','การย้อมในโรงงานทอผ้าหรือกลุ่มทอผ้า','ฟอกหนัง','เหมืองแร่'];
 const sources=['บ่อน้ำตื้น','บ่อน้ำตื้นที่ใช้เครื่องสูบน้ำหรือใช้มือโยก','บ่อบาดาล','น้ำผิวดิน (เช่น น้ำคลอง น้ำห้วย ลำธาร)','ประปาหมู่บ้าน','ประปาภูเขา','น้ำฝน','น้ำบรรจุขวด/ถัง (ผลิตในพื้นที่)','น้ำบรรจุขวด/ถัง (ผลิตนอกพื้นที่)','น้ำจากแม่น้ำ'];
 const symptoms=['เท้าขาดเลือด มีสีดำ','ผิวหนังหนา','ผิวหนังขรุขระที่ฝ่ามือ ฝ่าเท้า','มีจุดดำที่มือ หรือตามผิวหนัง','เล็บมีจุดขีดขาว'];
 const list=(items,detail='ระบุรายละเอียด',duration='ระยะเวลา (ปี)')=>items.map(x=>`<div class="draft-option"><label><input type="checkbox"> ${x}</label>${detail?inp(detail):''}${duration?inp(duration,'number'):''}</div>`).join('');
 let body=`<h2>แบบฟอร์ม Env-As-03</h2><h3>แบบสอบสวนโรคผู้ที่สงสัยหรือเป็นโรคพิษสารหนูจากสิ่งแวดล้อม</h3><p>อ้างอิง: คู่มือแนวทางการเฝ้าระวังฯ แบบ Env-As-03 หน้า 45–49</p>`;
 let general=inp('เลขที่แบบคัดกรอง')+`<div class="draft-question"><strong>1. เลขที่บัตรประชาชน และปัจจุบันอายุ</strong><div class="draft-fields">${inp('เลขที่บัตรประชาชน')}${inp('อายุ (ปี)','number')}</div></div>`+
 select('2. เพศ',['หญิง','ชาย'])+
 `<div class="draft-question"><strong>3. ที่อยู่ปัจจุบัน และระยะเวลาที่อาศัยในที่อยู่ปัจจุบัน</strong><div class="draft-fields">${['บ้านเลขที่','หมู่','ตำบล','อำเภอ','จังหวัด','ระยะเวลาที่อาศัย (ปี)','ละติจูด','ลองจิจูด'].map(x=>inp(x)).join('')}</div></div>`+
 select('4. ลักษณะระยะเวลาการอาศัยในที่อยู่ปัจจุบันของท่าน ตลอด 1 ปีที่ผ่านมานี้',['อยู่ตลอด 12 เดือน','อยู่ติดต่อกันน้อยกว่า 6 เดือน','อยู่ติดต่อกันมากกว่า 6 เดือน'])+
 select('5. ก่อนที่ท่านอาศัยในที่อยู่ปัจจุบัน ท่านเคยอาศัยที่ใดมาก่อนหรือไม่ นานกี่ปี',['อยู่หมู่บ้านนี้มาตลอด','เคยอาศัยที่อื่น'])+`<div class="draft-fields">${['หมู่เดิม','ตำบลเดิม','อำเภอเดิม','จังหวัดเดิม','ระยะเวลา (ปี)'].map(x=>inp(x)).join('')}</div>`+
 select('6. การศึกษาสูงสุด หรือกำลังเรียน ในระดับใด',['ประถมศึกษา','มัธยมศึกษา','อนุปริญญาหรือเทียบเท่า','ปริญญาตรี','สูงกว่าปริญญาตรี','ไม่ได้เรียน'])+
 `<div class="draft-question"><strong>7. ปัจจุบันท่านมีรายได้ในแต่ละปีจากการประกอบอาชีพอะไรบ้าง (ตอบได้หลายข้อ)</strong>${list(['ไม่ได้ทำงาน','ทำงานบ้าน (พ่อบ้าน/แม่บ้าน)','ทำนาข้าว','ทำไร่','ทำสวนผัก','ทำสวนผลไม้','รับจ้างทำงานเกษตรกรรม: ทำนาข้าว','รับจ้างทำงานเกษตรกรรม: ทำไร่','รับจ้างทำงานเกษตรกรรม: ทำสวนผัก','รับจ้างทำงานเกษตรกรรม: ทำสวนผลไม้','รับจ้างทั่วไป (ไม่ใช่งานเกษตรกรรม)','ลูกจ้างโรงงาน/บริษัท/ร้านค้า','ค้าขาย/ธุรกิจส่วนตัว','รับราชการ/รัฐวิสาหกิจ','กำลังเรียน'],'ระบุชนิดงาน/ระดับชั้น')}</div>`+
 select('8. ในการประกอบอาชีพเกษตรกรรม ทั้งเป็นเจ้าของเอง หรือรับจ้างทำงานเกษตรกรรม ท่านต้องใช้สารกำจัดศัตรูพืชหรือไม่',['ไม่ได้ใช้เลย (ต้นฉบับระบุให้ข้ามไปข้อ 13)','ใช้'])+
 select('9. ท่านเป็นผู้ใช้สารกำจัดศัตรูพืชเอง หรือจ้างผู้อื่น หรือเป็นผู้รับจ้าง',['ทำเอง','จ้างผู้อื่น','เป็นผู้รับจ้าง'])+
 `<div class="draft-question"><strong>10. ท่านใช้สารกำจัดศัตรูพืชใดต่อไปนี้บ้าง ตอบได้มากกว่า 1 ข้อ พร้อมระบุชื่อสามัญ/ยี่ห้อ และปริมาณที่ใช้ในแต่ละปี</strong>${['ยาฆ่าแมลง','ยาฆ่าไร','ยาฆ่าหนู','ยาฆ่าหอยและหอยทาก','ยาฆ่าไส้เดือนฝอย','ยาฆ่าหญ้า/วัชพืช','อื่น ๆ'].map(x=>`<div class="draft-option"><label><input type="checkbox"> ${x}</label>${inp('ชื่อสามัญ/ยี่ห้อ หรือระบุอื่น ๆ')}${inp('ปริมาณต่อปี','number')}<label class="draft-input">หน่วย<select><option value="">— เลือก —</option><option>ลิตร</option><option>กิโลกรัม</option></select></label></div>`).join('')}</div>`+
 `<div class="draft-question"><strong>11. งานที่ท่านทำ เกี่ยวข้องกับการผลิตต่อไปนี้หรือไม่ (ตอบได้หลายข้อ)</strong>${list([...production,'ไม่ใช่ ระบุ'])}</div>`+
 `<div class="draft-question"><strong>12. บ้านของท่านอยู่ใกล้แหล่งผลิตต่อไปนี้หรือไม่ (ตอบได้หลายข้อ)</strong>${list(production,'','ระยะเวลาที่อยู่อาศัย (ปี)')}<label><input type="checkbox"> ไม่มีแหล่งผลิตดังกล่าว</label></div>`;
 body+=section('ส่วนที่ 1 ข้อมูลทั่วไป (ข้อ 1–12)',general);
 let health=select('13. ปัจจุบันท่านสูบบุหรี่ มียี่ห้อ หรือไม่',['ไม่สูบ','สูบ'])+`<div class="draft-fields">${inp('สูบวันละ (มวน)','number')}${inp('สูบมานาน (ปี)','number')}</div><small>ต้นฉบับระบุ หากสูบให้ข้ามไปข้อ 17</small>`+
 select('14. กรณีที่ปัจจุบันท่านไม่สูบบุหรี่มียี่ห้อ ในอดีตเคยสูบบุหรี่มียี่ห้อหรือไม่',['ไม่เคย','เคย'])+`<div class="draft-fields">${inp('เลิกมานาน (ปี)','number')}${inp('ก่อนเลิก สูบวันละ (มวน)','number')}</div>`+
 select('15. ปัจจุบันท่านสูบยาเส้นมวนเอง หรือไม่',['ไม่สูบ','สูบ'])+`<div class="draft-fields">${inp('สูบวันละ (มวน)','number')}${inp('สูบมานาน (ปี)','number')}</div><small>ต้นฉบับระบุ หากสูบให้ข้ามไปข้อ 19</small>`+
 select('16. กรณีที่ปัจจุบันท่านไม่สูบบุหรี่ยาเส้นมวนเอง ในอดีตท่านเคยสูบบุหรี่ยาเส้นมวนเอง หรือไม่',['ไม่เคย','เคย'])+`<div class="draft-fields">${inp('เลิกมานาน (ปี)','number')}${inp('ก่อนเลิก สูบวันละ (มวน)','number')}</div>`+
 select('17. ท่านดื่มสุรา หรือเครื่องดื่มผสมแอลกอฮอล์ หรือไม่',['ไม่ดื่ม','ดื่มประจำทุกวัน','ดื่มเป็นบางครั้ง ไม่ได้ดื่มประจำ','อื่น ๆ'])+inp('อื่น ๆ ระบุ')+
 select('18. ในระยะเวลา 1 เดือน ท่านกินอาหารทะเลสด หรืออาหารทะเลแห้ง (ได้แก่ กะปิ น้ำปลา กุ้งแห้ง ปลาแห้ง ปลาหมึกแห้ง เป็นต้น) มากน้อยเพียงใด',days)+
 select('19. ภายใน 3 เดือนที่ผ่านมา ท่านกินยาสมุนไพร/ยาลูกกลอน หรือไม่ และกินมากน้อยเพียงใด',days)+
 `<div class="draft-question"><strong>20. ท่านดื่มน้ำจากแหล่งใดเป็นประจำ และดื่มมานานเพียงใด กรณีเป็นนักเรียนให้ระบุแหล่งน้ำที่ดื่มขณะอยู่โรงเรียนด้วย (ตอบได้มากกว่า 1 ข้อ)</strong>${list(sources,'ชื่อแม่น้ำ/รายละเอียด','เป็นเวลา (ปี)')}<small>ข้อแหล่งน้ำจากแม่น้ำในต้นฉบับระบุการนำน้ำมาประกอบอาหาร</small></div>`+
 `<div class="draft-question"><strong>21. แหล่งน้ำใช้ที่ท่านใช้ภายในครอบครัว (ใช้อาบน้ำ ทำความสะอาด รดต้นไม้) มาจากแหล่งใดบ้าง (ตอบได้มากกว่า 1 ข้อ)</strong>${list(sources,'ชื่อแม่น้ำ/รายละเอียด','เป็นเวลา (ปี)')}</div>`+
 `<div class="draft-question"><strong>22. ท่านรับประทานอาหารที่ปลูก/หาจากในพื้นที่ หรือใช้น้ำแม่กก/แม่น้ำสาย/แม่น้ำรวก ในการรดน้ำ หรือไม่</strong>${['ข้าว/ข้าวเหนียว','พืช/ผัก','สัตว์น้ำจืดอื่น ๆ','หอยโข่ง/ขม/ปูนา'].map(x=>select(x,['ไม่ใช่','ใช่'])).join('')}</div>`+
 select('23. ท่านมีโรคประจำตัวหรือไม่ (ที่เคยไปรับการรักษาและแพทย์ลงความเห็น)',yn)+inp('ระบุโรคประจำตัว')+
 select('24. ในเวลา 3 เดือนที่ผ่านมา ท่านกินยาที่แพทย์ให้ หรือยาสมุนไพร เป็นประจำเพื่อรักษาโรคหรือไม่',['ไม่ได้กินประจำ','กินประจำ'])+inp('กินประจำเพื่อรักษาโรค')+
 `<div class="draft-question"><strong>24. ปัจจุบันท่านมีอาการต่าง ๆ ดังต่อไปนี้หรือไม่</strong>${symptoms.map((x,i)=>select(`24.${i+1} ${x}`,yn)).join('')}</div>`+
 `<div class="draft-question"><strong>25. ปัจจุบันคนในครอบครัวของท่านมีอาการต่าง ๆ ดังต่อไปนี้หรือไม่ หากมีให้ระบุผู้มีอาการด้วย</strong>${symptoms.map((x,i)=>select(`25.${i+1} ${x}`,yn)+inp('ระบุผู้มีอาการ')).join('')}</div>`+
 `<div class="draft-fields">${['ผู้สัมภาษณ์','ตำแหน่ง','หน่วยงาน'].map(x=>inp(x)).join('')}</div><small>หมายเหตุ: ต้นฉบับใช้เลขข้อ 24 ซ้ำกันสองข้อ จึงคงตามต้นฉบับไว้</small>`;
 body+=section('ส่วนที่ 2 ข้อมูลสุขภาพและการสัมผัสสารหนู (ข้อ 13–25)',health);
 body+=section('แผนที่บริเวณบ้านพักอาศัยโดยสังเขป',`<p>โปรดระบุรายละเอียด เช่น แหล่งน้ำ บ่อน้ำ แปลงผัก ฯลฯ</p><label class="draft-input">รายละเอียด<textarea rows="3"></textarea></label><canvas id="as03-draft-map" width="700" height="250" style="width:100%;height:250px;border:1px solid #94a3b8;background:white;touch-action:none"></canvas><button type="button" class="btn btn-outline" id="as03-clear-map">ล้างภาพร่าง</button><div class="draft-fields">${['ชื่อ–นามสกุล ผู้จัดทำแผนที่','ตำแหน่ง','หน่วยงาน'].map(x=>inp(x)).join('')}</div>`);
  host.innerHTML=body;
 if (!attachDrawing) return;
 const canvas=host.querySelector('#as03-draft-map'),ctx=canvas?.getContext('2d');
 if(ctx){let drawing=false;const point=e=>{const rect=canvas.getBoundingClientRect();return [(e.clientX-rect.left)*canvas.width/rect.width,(e.clientY-rect.top)*canvas.height/rect.height]};canvas.addEventListener('pointerdown',e=>{drawing=true;canvas.setPointerCapture(e.pointerId);const [x,y]=point(e);ctx.beginPath();ctx.moveTo(x,y)});canvas.addEventListener('pointermove',e=>{if(!drawing)return;const [x,y]=point(e);ctx.lineTo(x,y);ctx.stroke()});canvas.addEventListener('pointerup',()=>drawing=false);canvas.addEventListener('pointercancel',()=>drawing=false);host.querySelector('#as03-clear-map')?.addEventListener('click',()=>ctx.clearRect(0,0,canvas.width,canvas.height));}
}
