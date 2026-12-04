/* Shared by the sampling tab and the Apps Script sampling endpoint. */
const SamplingModel = (() => {
  const fields = [
    ['round', 'รอบเก็บตัวอย่าง', 'text', true],
    ['point_code', 'รหัสจุด', 'text', true],
    ['seq', 'ลำดับที่', 'integer'],
    ['plant', 'เก็บตัวอย่างพืช/ข้าว', 'checkbox'],
    ['soil', 'เก็บตัวอย่างดิน', 'checkbox'],
    ['water', 'เก็บตัวอย่างน้ำ', 'checkbox'],
    ['owner_name', 'ชื่อ–สกุลผู้ให้ข้อมูล', 'text'],
    ['crop', 'ชนิดพืชในแปลง', 'text'],
    ['area_rai', 'พื้นที่แปลง (ไร่)', 'number'],
    ['water_source', 'แหล่งน้ำใช้ในแปลง', 'text'],
    ['distance_m', 'ระยะห่างจากแม่น้ำกก (เมตร)', 'number'],
    ['elevation_m', 'ความสูงจากระดับน้ำทะเล (เมตร)', 'number'],
    ['latitude', 'ละติจูด (Lat)', 'number'],
    ['longitude', 'ลองจิจูด (Long)', 'number'],
    ['utm_x', 'UTM เขต 47N · X (เมตร)', 'number'],
    ['utm_y', 'UTM เขต 47N · Y (เมตร)', 'number'],
    ['moo', 'หมู่ที่', 'integer', true],
    ['tambon', 'ตำบล', 'text', true],
    ['flood_history', 'ประวัติน้ำท่วมแปลงและปี', 'text'],
    ['sample_date', 'วันที่เก็บ', 'date', true],
    ['sample_time', 'เวลาเก็บ', 'time'],
    ['notes', 'หมายเหตุ / รหัสตัวอย่างเพิ่มเติม', 'textarea']
  ];
  const headers=fields.map(([key])=>key);
  const cleanText=value=>String(value??'').normalize('NFC').trim();
  const limits={
    seq:[1,100000],moo:[1,999],area_rai:[0,1000000],distance_m:[0,1000000],
    elevation_m:[-500,10000],latitude:[-85,85],longitude:[-180,180],
    utm_x:[100000,900000],utm_y:[0,9400000]
  };
  function normalize(raw) {
    if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('รูปแบบรายการไม่ถูกต้อง');
    const result={};
    for(const [key,label,type,required] of fields) {
      const value=cleanText(raw[key]);
      if(required&&!value)throw Error('กรุณาระบุ'+label);
      if(type==='checkbox'){
        const mark=value.toUpperCase();
        const symbol={soil:'S',plant:'P',water:'W'}[key];
        if(['1','TRUE','ใช่',symbol].includes(mark))result[key]=true;
        else if(['0','FALSE','ไม่ใช่','-',''].includes(mark))result[key]=false;
        else throw Error(label+' ใช้ 1 หรือ 0');
        continue;
      }
      if(type==='number'||type==='integer'){
        const [min,max]=limits[key];
        if(!value){result[key]=null;continue;}
        const n=Number(value);
        if(!/^-?\d+(\.\d+)?$/.test(value)||!Number.isFinite(n)||n<min||n>max||(type==='integer'&&!Number.isInteger(n))) {
          throw Error(label+' อยู่นอกช่วงหรือรูปแบบไม่ถูกต้อง');
        }
        result[key]=n;continue;
      }
      if(type==='date'){
        const iso=value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        const local=value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        if(!iso&&!local)throw Error('วันที่เก็บใช้ YYYY-MM-DD หรือ วว/ดด/ปปปป');
        const [year,month,day]=(iso?iso.slice(1):[local[3],local[2],local[1]]).map(Number);
        const ad=year>=2400?year-543:year;
        if(ad<1900||ad>2200||month<1||month>12||day<1||day>new Date(Date.UTC(ad,month,0)).getUTCDate())throw Error('วันที่เก็บไม่ถูกต้อง');
        result[key]=[ad,String(month).padStart(2,'0'),String(day).padStart(2,'0')].join('-');continue;
      }
      if(type==='time'&&value&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))throw Error('เวลาเก็บใช้ HH:MM');
      if(value.length>(key==='notes'?2000:200))throw Error(label+' ยาวเกินกำหนด');
      result[key]=value;
    }
    if(!/^[A-Za-z0-9][A-Za-z0-9._/-]{0,39}$/.test(result.point_code))throw Error('รหัสจุดใช้ตัวอักษรอังกฤษ ตัวเลข จุด ขีด หรือ / ความยาวไม่เกิน 40 ตัว');
    if(!result.plant&&!result.soil&&!result.water)throw Error('เลือกชนิดตัวอย่างที่เก็บอย่างน้อย 1 ชนิด');
    for(const [a,b] of [['latitude','longitude'],['utm_x','utm_y']]){
      if((result[a]===null)!==(result[b]===null))throw Error('กรอกพิกัดให้ครบทั้งสองค่าในระบบที่เลือก');
    }
    if(result.tambon==='แม่นางวาง')result.tambon='แม่นาวาง';
    return result;
  }
  const keyOf=row=>JSON.stringify([cleanText(row.round).toLowerCase(),cleanText(row.point_code).toUpperCase()]);
  const same=(a,b)=>keyOf(a)===keyOf(b)&&headers.every(key=>key==='point_code'||key==='round'||Object.is(a[key],b[key]));
  return {fields,headers,normalize,keyOf,same};
})();
