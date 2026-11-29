/* Filled previews use the signed-in application's in-memory records only. */
const screeningPrintTitles = {
  'as01-guide': 'Env-As-01 · ต้นฉบับจากคู่มือ',
  'as01-mae-ai': 'Env-As-01 · ฉบับ สสอ.แม่อาย',
  'as02-guide': 'Env-As-02 · ต้นฉบับจากคู่มือ',
  'as03': 'Env-As-03 · แบบสอบสวนโรค',
};

const screeningPrintLabels = {
  full_name: 'ชื่อ–นามสกุล', age: 'อายุ (ปี)', gender: 'เพศ', cid: 'เลขประจำตัวประชาชน',
  code: 'รหัสแบบคัดกรอง / Lab Code', form_no: 'เลขที่แบบฟอร์ม Env-As-02', phone: 'โทรศัพท์',
  no_cid: 'สถานะเลขประจำตัวประชาชน', house_no: 'บ้านเลขที่', moo: 'หมู่ที่', tambon: 'ตำบล',
  amphoe: 'อำเภอ', province: 'จังหวัด', marital_status: 'สถานภาพสมรส', education: 'การศึกษาสูงสุด',
  years_in_area: 'ระยะเวลาอาศัย (ปี)', exposure_years: 'ระยะเวลาสัมผัส (ปี)',
  exposure_status: 'สถานะการสัมผัส', water_source_types: 'ประเภทแหล่งน้ำ',
  water_source_name: 'ชื่อหรือรหัสแหล่งน้ำที่ทราบ', water_source_other: 'แหล่งน้ำอื่น ๆ',
  water_bore_lat: 'ละติจูดบ่อบาดาล', water_bore_lng: 'ลองจิจูดบ่อบาดาล',
  water_shallow_lat: 'ละติจูดบ่อน้ำตื้น', water_shallow_lng: 'ลองจิจูดบ่อน้ำตื้น',
  water_mountain_lat: 'ละติจูดประปาภูเขา', water_mountain_lng: 'ลองจิจูดประปาภูเขา',
  water_other_lat: 'ละติจูดแหล่งน้ำอื่น', water_other_lng: 'ลองจิจูดแหล่งน้ำอื่น',
  latitude: 'ละติจูดที่พักอาศัย', longitude: 'ลองจิจูดที่พักอาศัย', well_id: 'รหัสทะเบียนแหล่งน้ำ',
  health_center: 'รพ.สต.ที่รับผิดชอบ', target_group: 'กลุ่มเป้าหมาย', cut_point: 'เกณฑ์คัดเลือก / หมายเหตุ',
  risk_job_flag: 'ทำงานที่เสี่ยงสัมผัสสารหนู', risk_job_type: 'ประเภทงาน', job_detail: 'ลักษณะการทำงาน',
  job_duration: 'ระยะเวลาทำงาน', job_hours: 'ชั่วโมงทำงานต่อวัน',
  disease_flag: 'โรคประจำตัว', diseases: 'รายการโรคประจำตัว', symptom_flag: 'มีอาการ', symptoms: 'รายการอาการ',
  swim_duration: 'ระยะเวลาว่ายน้ำหรือสัมผัสน้ำ', swim_hours: 'ชั่วโมงสัมผัสน้ำ',
  weight_kg: 'น้ำหนัก (กก.)', height_cm: 'ส่วนสูง (ซม.)', hours_at_home: 'ชั่วโมงอยู่บ้านต่อวัน',
  work_out_district: 'ออกไปทำงาน/ธุระต่างอำเภอ', work_out_days: 'จำนวนวันต่อสัปดาห์',
  within_1km_river: 'ที่พักอยู่ในรัศมี 1 กม.จากแม่น้ำ', herb_usage: 'การกินยาสมุนไพร',
  herb_name: 'ชื่อยาสมุนไพร', smoking_status: 'การสูบบุหรี่', smoking_detail: 'รายละเอียดการสูบบุหรี่',
  alcohol_status: 'การดื่มสุรา', seafood_freq: 'ความถี่การกินอาหารทะเล',
  seafood_3days: 'กินอาหารทะเลในช่วง 3 วันที่ผ่านมา',
  drink_source_details: 'แหล่งน้ำดื่มเพิ่มเติม', use_source_details: 'แหล่งน้ำใช้เพิ่มเติม',
  drink_years: 'ระยะเวลารวมของแหล่งน้ำดื่ม (ปี)', use_years: 'ระยะเวลารวมของแหล่งน้ำใช้ (ปี)',
  food_rice: 'แหล่งข้าว / ข้าวเหนียว', food_veg: 'แหล่งพืชผัก', food_fish: 'แหล่งสัตว์น้ำจืด',
  food_snail: 'แหล่งหอยขม / หอยโข่ง / ปูนา', home_grown_veg: 'พืชผักที่ปลูกเอง',
  home_grown_water: 'แหล่งน้ำที่ใช้รดพืชผัก', eat_river_veg_weekly: 'กินพืชผักริมแม่น้ำอย่างน้อยสัปดาห์ละครั้ง',
  flood_5years: 'น้ำจากแม่น้ำหลากเข้าที่พักในช่วง 5 ปี', survey_date: 'วันที่ประเมิน', interview_date: 'วันที่ซักประวัติ',
  interviewer_name: 'ผู้สัมภาษณ์', interviewer_role: 'ตำแหน่งผู้สัมภาษณ์',
  total_score: 'คะแนนรวมที่บันทึกไว้', risk_level: 'ระดับความเสี่ยงที่บันทึกไว้',
  q2_1: '2Q ข้อ 1 หดหู่ เศร้า หรือท้อแท้', q2_2: '2Q ข้อ 2 เบื่อหรือไม่เพลิดเพลิน',
  q2plus_life: '2Q Plus ข้อเพิ่มเติมเรื่องความรู้สึกไม่อยากมีชีวิตอยู่', status_2q: 'ผลคัดกรอง 2Q ที่บันทึกไว้',
  date_2q: 'วันที่คัดกรอง 2Q', assessor_2q: 'ผู้ประเมิน 2Q', note_2q: 'หมายเหตุ 2Q',
  notes: 'หมายเหตุ',
};

const screeningPrintDialog = document.getElementById('screening-record-dialog');
const screeningPrintPreview = document.getElementById('screening-record-preview');
const screeningPrintRoot = document.getElementById('screening-record-print-root');
const screeningPrintButton = document.getElementById('screening-record-print-button');
const screeningPrintVersion = document.getElementById('screening-record-version');
const screeningPrintStatus = document.getElementById('screening-record-status');
const screeningPrintTitle = document.getElementById('screening-record-title');
let screeningPrintSelection = null;
let screeningPrintGeneration = 0;

function recordPrintButton(stage, record) {
  return `<button type="button" class="btn btn-sm btn-outline" data-print-record-stage="${stage}" data-print-record-id="${esc(record.id)}">ดูตัวอย่าง / พิมพ์</button>`;
}

function recordPrintAuthorized() {
  return Boolean(state.currentUser && state.cloudToken && state.dataLoaded);
}

function recordPrintText(value) {
  const text = String(value ?? '').trim();
  return ['—', '-', 'ไม่ระบุ', 'ยังไม่ระบุ', 'ยังไม่คัดกรอง'].includes(text) ? '' : text;
}

function recordPrintOption(value) {
  return recordPrintText(value).replace(/^\d+(?:\.\d+)?[.)]\s*/, '')
    .normalize('NFC').replace(/[\s.()–\-]+/g, '').toLowerCase();
}

function recordPrintBinary(value) {
  const option = recordPrintOption(value);
  if (['ใช่','มี','เคย','1','true','yes','y'].includes(option)) return '@yes';
  if (['ไม่ใช่','ไม่มี','ไม่เคย','0','false','no','n'].includes(option)) return '@no';
  return '';
}

function recordPrintMatch(value, labels, allowDescription = false) {
  const option = recordPrintOption(value);
  if (!option) return -1;
  return labels.findIndex(label => label[0] === '@' ? recordPrintBinary(value) === label :
    label.split('|').some(alias => {
      const expected = recordPrintOption(alias);
      if (option === expected) return true;
      return allowDescription && recordPrintText(value).replace(/^\d+[.)]\s*/, '')
        .split(/\s*[=(]/, 1).some(text => recordPrintOption(text) === expected);
    }));
}

function recordPrintDate(value) {
  const date = /^([12]\d{3})-(\d\d)-(\d\d)(?:$|T)/.exec(recordPrintText(value));
  return date ? `${date[3]}/${date[2]}/${Number(date[1]) + (Number(date[1]) < 2400 ? 543 : 0)}` : recordPrintText(value);
}

function prepareScreeningPrintData(record, stage) {
  const data = { ...record };
  const fullName = recordPrintText(record.full_name);
  const name = /^(.*\S)\s+(\S+)$/.exec(fullName);
  data.givenName = name?.[1] || fullName;
  data.surname = name?.[2] || '';
  data.formNo = stage === 2 ? recordPrintText(record.form_no) : recordPrintText(record.code);
  data.survey_date = recordPrintDate(record.survey_date);
  data.interview_date = recordPrintDate(record.interview_date);
  data.date_2q = recordPrintDate(record.date_2q);
  if (record.no_cid === true || record.no_cid === 'true' || /^ไม่มีเลข/.test(recordPrintText(record.cid))) {
    data.no_cid = 'ไม่มีเลขประจำตัวประชาชน 13 หลัก';
    data.cid = '';
  } else {
    data.no_cid = '';
  }

  const duration = /^(?:(\d+(?:\.\d+)?)\s*ปี)?\s*(?:(\d+(?:\.\d+)?)\s*เดือน)?$/.exec(recordPrintText(record.job_duration));
  if (duration) {
    data.jobYears = duration[1] || '';
    data.jobMonths = duration[2] || '';
  }
  const disease = recordPrintText(record.diseases);
  data.cancerDetail = /(?:โรคมะเร็ง)(?:\s*ระบุตำแหน่ง)?\s*[(:：]\s*([^,;\n)]+)/.exec(disease)?.[1] || '';
  data.otherDiseaseDetail = /(?:โรคอื่น\s*ๆ?)(?:\s*\(ระบุ\))?\s*[:：]\s*([^,;\n]+)/.exec(disease)?.[1] || '';
  if (!recordPrintText(data.disease_flag) && recordPrintBinary(disease) === '@no') data.disease_flag = disease;
  else if (!recordPrintText(data.disease_flag) && disease.split(/[,;\n]/).some(value => recordPrintMatch(value, recordPrintDiseases, true) >= 0)) data.disease_flag = 'มี';
  if (stage === 2) {
    data.waters = {
      drink: parseWaterSourceHistory(record, 'drink'),
      use: parseWaterSourceHistory(record, 'use'),
    };
  }
  return data;
}

function recordPrintLoadImage(src, alt = '') {
  const image = new Image();
  image.alt = alt;
  image.src = src;
  return image.decode().then(() => image);
}

function drawScreeningPrintPage(background, page, data, used, waterSupplement) {
  const canvas = document.createElement('canvas');
  const guide = background.naturalHeight > background.naturalWidth * 1.4;
  canvas.width = background.naturalWidth;
  canvas.height = background.naturalHeight;
  const context = canvas.getContext('2d');
  context.scale(canvas.width / (guide ? 595.276 : 612), canvas.height / (guide ? 841.89 : 792));
  context.fillStyle = '#0e3150';
  context.strokeStyle = '#0e3150';

  function text(key, x, y, maxWidth, size = 10, align = 'left', content = data[key]) {
    const value = recordPrintText(content);
    if (!value || /[\n\r]/.test(value)) return false;
    context.textAlign = align;
    const font = points => `600 ${points}px "Sarabun", "Noto Sans Thai", Tahoma, sans-serif`;
    context.font = font(size);
    const width = context.measureText(value).width;
    if (width > maxWidth - 1) {
      const fit = size * (maxWidth - 1) / width;
      if (fit < 7) return false;
      context.font = font(fit);
    }
    context.fillText(value, x, y);
    if (key) used.add(key);
    return true;
  }

  function mark(x, y, scale = 1) {
    context.lineWidth = 1.25 * scale;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();
    context.moveTo(x - 3.3 * scale, y + .1 * scale);
    context.lineTo(x - 1.2 * scale, y + 2.8 * scale);
    context.lineTo(x + 3.2 * scale, y - 3.2 * scale);
    context.stroke();
  }

  for (const field of page.text || []) text(...field);
  if (page.cid && /^\d(?:[\s-]*\d){12}$/.test(recordPrintText(data.cid))) {
    const digits = recordPrintText(data.cid).replace(/\D/g, '');
    page.cid[1].forEach((x, index) => text(null, x, page.cid[0], 12, 13, 'center', digits[index]));
    used.add('cid');
  }

  for (const [key, labels, points, multiple, allowDescription] of page.marks || []) {
    const answer = recordPrintText(data[key]);
    const values = multiple ? answer.split(/[,;\n]/).map(value => value.trim()).filter(Boolean) : [answer];
    const indices = values.map(value => recordPrintMatch(value, labels, allowDescription));
    for (const index of new Set(indices)) if (index >= 0) mark(...points[index]);
    const detailsRemain = multiple && allowDescription && values.some(value => recordPrintMatch(value, labels) < 0);
    if (!detailsRemain && indices.length && indices.every(index => index >= 0)) used.add(key);
  }

  for (const [key, other] of [['education', page.educationOther], ['home_grown_water', page.otherWater]]) {
    if (!other || used.has(key) || !recordPrintText(data[key])) continue;
    const [markX, markY, x, y, width] = other;
    mark(markX, markY);
    text(key, x, y, width);
  }
  if (page.alcoholOther && !used.has('alcohol_status') && recordPrintText(data.alcohol_status)) {
    mark(...page.alcoholOther);
    text('alcohol_status', 488, 253, 42);
  }

  if (page.risk) {
    const { x, y, total } = page.risk;
    y.forEach((point, index) => {
      const key = 'q' + (index + 1);
      const answer = recordPrintBinary(data[key]);
      if (!answer) return;
      const yes = answer === '@yes';
      mark(x[yes ? 0 : 1], point + 1);
      text(null, x[2], point + 4, 27, 11, 'center', yes ? ENV_WEIGHTS[key] : 0);
      used.add(key);
    });
    text('total_score', ...total, 40, 13, 'center');
  }

  const levels = page.levels || page.risk?.levels;
  const riskIndex = ['มาก', 'ปานกลาง', 'ต่ำ'].indexOf(recordPrintText(data.risk_level));
  if (levels && riskIndex >= 0) {
    mark(...levels[riskIndex]);
    used.add('risk_level');
  }

  for (const [kind, rows] of Object.entries(page.waters || {})) {
    const { years, extra } = data.waters[kind];
    const remaining = extra ? [extra] : [];
    for (const [id, x, y, textX, width] of rows) {
      if (!Object.hasOwn(years, id)) continue;
      mark(x, y - 6);
      const value = recordPrintText(years[id]);
      if (value && (!textX || !text(null, textX, y - 3, width, 9, 'left', value))) {
        remaining.push(`${waterSourceLabel(id, kind)} (${value} ปี)`);
      }
    }
    waterSupplement[kind + '_source_details'] = remaining.join(', ');
  }
  return canvas;
}

function screeningPrintElement(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function screeningPrintSupplement(data, used, water, stage) {
  if (used.has('givenName') && (!data.surname || used.has('surname'))) used.add('full_name');
  if (used.has('formNo')) used.add('form_no');
  if ((data.jobYears || data.jobMonths) && (!data.jobYears || used.has('jobYears')) && (!data.jobMonths || used.has('jobMonths'))) used.add('job_duration');

  const values = { ...data, ...water };
  const labels = { ...screeningPrintLabels };
  if (stage === 1) for (let index = 1; index <= 11; index++) labels['q' + index] = 'การประเมินความเสี่ยง ข้อ ' + index;
  const extras = Object.entries(labels).flatMap(([key, label]) => {
    let value = recordPrintText(values[key]);
    if (used.has(key) || !value) return [];
    if (/^q\d+$/.test(key)) value = ({ '@no': 'ไม่ใช่', '@yes': 'ใช่' })[recordPrintBinary(value)] || value;
    return [[label, value]];
  });
  if (!extras.length) return null;

  const section = screeningPrintElement('section', 'screening-print-supplement');
  section.append(
    screeningPrintElement('h3', '', 'ข้อมูลที่บันทึกเพิ่มเติม'),
    screeningPrintElement('p', 'screening-print-reference', `Env-As-0${stage} · ${data.formNo || data.code || '—'} · ${data.full_name || '—'}`),
  );
  const list = screeningPrintElement('dl', 'screening-print-extras');
  for (const [label, value] of extras) {
    const item = screeningPrintElement('div', '');
    item.append(screeningPrintElement('dt', '', label), screeningPrintElement('dd', '', value));
    list.append(item);
  }
  section.append(list);
  return section;
}

async function renderScreeningPrintBackgrounds(record, stage, version, generation) {
  const layout = recordPrintLayouts[version];
  const data = prepareScreeningPrintData(record, stage);
  const used = new Set();
  const water = {};
  const pages = document.createDocumentFragment();
  for (const [index, page] of layout.pages.entries()) {
    const background = await recordPrintLoadImage(`docs/record-pages/${layout.asset}-${index + 1}.webp`);
    if (generation !== screeningPrintGeneration || !recordPrintAuthorized()) return null;
    const rendered = drawScreeningPrintPage(background, page, data, used, water);
    const ink = await recordPrintLoadImage(rendered.toDataURL('image/png'));
    background.alt = `${screeningPrintTitles[version]} หน้า ${index + 1}`;
    ink.className = 'screening-print-ink';
    const sheet = screeningPrintElement('div', 'screening-print-sheet');
    sheet.append(background, ink);
    pages.append(sheet);
  }
  const extra = screeningPrintSupplement(data, used, water, stage);
  if (extra) pages.append(extra);
  return pages;
}

function drawScreeningPrintMap(canvas, strokes) {
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#172a3a';
  context.lineWidth = 1.2;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  for (const stroke of Array.isArray(strokes) ? strokes : []) {
    if (!Array.isArray(stroke)) continue;
    const points = stroke.filter(point => Array.isArray(point) && point.length === 2 && point.every(Number.isFinite));
    if (!points.length) continue;
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
    if (points.length === 1) context.lineTo(points[0][0] + .5, points[0][1] + .5);
    context.stroke();
  }
}

async function renderAS03ScreeningPrint(record) {
  const host = screeningPrintElement('div', 'screening-print-investigation');
  renderAs03Form(host, false);
  const responseFields = [...host.querySelectorAll('input,select,textarea')];
  for (const [index, field] of responseFields.entries()) {
    const key = 'as03_' + String(index + 1).padStart(3, '0');
    const value = record.responses?.[key];
    const checkbox = field.type === 'checkbox';
    const checked = checkbox && (value === '1' || value === 1 || value === true);
    const answer = screeningPrintElement('span', checkbox ? 'screening-print-check' : 'screening-print-answer',
      checkbox ? (checked ? '☑' : '☐') : recordPrintText(value) || '……………………');
    field.replaceWith(answer);
  }
  const meta = screeningPrintElement('p', 'screening-print-reference',
    `รหัสรายการ ${record.code || '—'} · ชื่อ–นามสกุล ${record.full_name || '—'}`);
  host.querySelector('h2').after(meta);
  const map = host.querySelector('canvas');
  if (!map) return host;
  drawScreeningPrintMap(map, record.map_strokes);
  const image = await recordPrintLoadImage(map.toDataURL('image/png'), 'แผนที่บ้านพักอาศัยตามที่บันทึกไว้');
  image.className = 'screening-print-map';
  map.replaceWith(image);
  return host;
}

async function refreshScreeningRecordPreview() {
  const selection = screeningPrintSelection;
  if (!selection || !recordPrintAuthorized()) return;
  const version = selection.stage === 1 ? screeningPrintVersion.value : selection.stage === 2 ? 'as02-guide' : 'as03';
  const generation = ++screeningPrintGeneration;
  clearScreeningRecordPrintJob();
  screeningPrintTitle.textContent = screeningPrintTitles[version];
  screeningPrintButton.disabled = true;
  screeningPrintPreview.replaceChildren();
  screeningPrintStatus.textContent = 'กำลังจัดหน้าแบบฟอร์ม…';
  try {
    const content = selection.stage === 3 ? await renderAS03ScreeningPrint(selection.record) :
      await renderScreeningPrintBackgrounds(selection.record, selection.stage, version, generation);
    if (!content || generation !== screeningPrintGeneration || !recordPrintAuthorized()) return;
    screeningPrintPreview.append(content);
    screeningPrintStatus.textContent = '';
    screeningPrintButton.disabled = false;
  } catch (error) {
    if (generation !== screeningPrintGeneration) return;
    screeningPrintStatus.textContent = 'เปิดตัวอย่างแบบฟอร์มไม่สำเร็จ กรุณาปิดแล้วเปิดรายการอีกครั้ง';
    console.error('Screening print preview could not load', error.name);
  }
}

function openScreeningRecordPreview(stage, id) {
  if (!recordPrintAuthorized() || ![1, 2, 3].includes(stage)) return;
  const record = stage === 3 ? window.as03RecordForPrint?.(id) :
    (stage === 2 ? state.envAs02 : state.respondents).find(row => String(row.id) === id);
  if (!record) return;
  screeningPrintSelection = { stage, record };
  screeningPrintVersion.parentElement.hidden = stage !== 1;
  screeningPrintVersion.value = 'as01-mae-ai';
  if (!screeningPrintDialog.open) screeningPrintDialog.showModal();
  return refreshScreeningRecordPreview();
}

function clearScreeningRecordPrintJob() {
  document.body.classList.remove('screening-record-printing');
  screeningPrintRoot.replaceChildren();
}

function clearScreeningRecordPreview() {
  screeningPrintGeneration++;
  screeningPrintSelection = null;
  if (screeningPrintDialog.open) screeningPrintDialog.close();
  screeningPrintPreview.replaceChildren();
  screeningPrintButton.disabled = true;
  screeningPrintStatus.textContent = '';
  clearScreeningRecordPrintJob();
}

async function printScreeningRecord() {
  if (!recordPrintAuthorized() || !screeningPrintSelection || screeningPrintButton.disabled) return;
  const generation = screeningPrintGeneration;
  screeningPrintButton.disabled = true;
  screeningPrintRoot.replaceChildren(...[...screeningPrintPreview.children].map(page => page.cloneNode(true)));
  try {
    await Promise.all([...screeningPrintRoot.querySelectorAll('img')].map(image => image.decode()));
    if (generation !== screeningPrintGeneration || !recordPrintAuthorized()) return;
    document.body.classList.add('screening-record-printing');
    window.print();
  } catch {
    clearScreeningRecordPrintJob();
    if (generation === screeningPrintGeneration) screeningPrintStatus.textContent = 'พิมพ์ไม่สำเร็จ กรุณาลองอีกครั้ง';
  } finally {
    if (generation === screeningPrintGeneration) screeningPrintButton.disabled = false;
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-print-record-stage]');
  if (button) openScreeningRecordPreview(Number(button.dataset.printRecordStage), button.dataset.printRecordId);
});
screeningPrintVersion.addEventListener('change', refreshScreeningRecordPreview);
screeningPrintButton.addEventListener('click', printScreeningRecord);
screeningPrintDialog.addEventListener('close', () => {
  if (!screeningPrintDialog.open) clearScreeningRecordPreview();
});
window.addEventListener('afterprint', clearScreeningRecordPrintJob);
