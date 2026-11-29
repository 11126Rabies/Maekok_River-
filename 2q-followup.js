/* Follow-up instruments transcribed from the attached 8Q/9Q form. */
const twoQFollowupForms = {
  '8Q': {
    field: 'followup_8q',
    title: 'แบบประเมินการฆ่าตัวตาย 8 คำถาม (8Q)',
    prompt: 'ข้อ 1–7 ในช่วง 1 เดือนที่ผ่านมา รวมวันนี้',
    questions: [
      'คิดอยากตาย หรือคิดว่าตายไปจะดีกว่า',
      'อยากทำร้ายตัวเอง หรือทำให้ตัวเองบาดเจ็บ',
      'คิดเกี่ยวกับการฆ่าตัวตาย',
      'มีแผนการที่จะฆ่าตัวตาย',
      'ได้เตรียมการที่จะทำร้ายตนเองหรือเตรียมการจะฆ่าตัวตาย โดยตั้งใจว่าจะให้ตายจริง ๆ',
      'ได้ทำให้ตนเองบาดเจ็บแต่ไม่ตั้งใจที่จะทำให้เสียชีวิต',
      'ได้พยายามฆ่าตัวตายโดยคาดหวัง/ตั้งใจที่จะให้ตาย',
      'ตลอดชีวิตที่ผ่านมา ท่านเคยพยายามฆ่าตัวตาย',
    ],
    weights: [1, 2, 6, 8, 9, 4, 10, 4],
    bands: [
      [0, 'ไม่มีแนวโน้มฆ่าตัวตายในปัจจุบัน'],
      [8, 'มีแนวโน้มที่จะฆ่าตัวตายในปัจจุบัน ระดับน้อย'],
      [16, 'มีแนวโน้มที่จะฆ่าตัวตายในปัจจุบัน ระดับปานกลาง'],
      [52, 'มีแนวโน้มที่จะฆ่าตัวตายในปัจจุบัน ระดับรุนแรง'],
    ],
  },
  '9Q': {
    field: 'followup_9q',
    title: 'แบบประเมินโรคซึมเศร้า 9 คำถาม (9Q)',
    prompt: 'ในช่วง 2 สัปดาห์ที่ผ่านมา รวมทั้งวันนี้ ท่านมีอาการเหล่านี้บ่อยแค่ไหน',
    questions: [
      'เบื่อ ไม่สนใจอยากทำอะไร',
      'ไม่สบายใจ ซึมเศร้า ท้อแท้',
      'หลับยากหรือหลับ ๆ ตื่น ๆ หรือหลับมากไป',
      'เหนื่อยง่ายหรือไม่ค่อยมีแรง',
      'เบื่ออาหารหรือกินมากเกินไป',
      'รู้สึกไม่ดีกับตัวเอง คิดว่าตัวเองล้มเหลวหรือครอบครัวผิดหวัง',
      'สมาธิไม่ดี เวลาทำอะไร เช่น ดูโทรทัศน์ ฟังวิทยุ หรือทำงานที่ต้องใช้ความตั้งใจ',
      'พูดช้า ทำอะไรช้าลงจนคนอื่นสังเกตเห็นได้ หรือกระสับกระส่ายไม่สามารถอยู่นิ่งได้เหมือนที่เคยเป็น',
      'คิดทำร้ายตนเอง หรือคิดว่าถ้าตายไปคงจะดี',
    ],
    options: ['ไม่มีเลย · 0', 'เป็นบางวัน (1–7 วัน) · 1', 'เป็นบ่อย (> 7 วัน) · 2', 'เป็นทุกวัน · 3'],
    bands: [
      [6, 'ไม่มีอาการของโรคซึมเศร้าหรือมีอาการของโรคซึมเศร้าระดับน้อยมาก'],
      [12, 'มีอาการของโรคซึมเศร้า ระดับน้อย'],
      [18, 'มีอาการของโรคซึมเศร้า ระดับปานกลาง'],
      [27, 'มีอาการของโรคซึมเศร้า ระดับรุนแรง'],
    ],
  },
};

const twoQFollowupById = id => document.getElementById(id);
const twoQFollowupDialog = twoQFollowupById('two-q-followup-dialog');
const twoQFollowupForm = twoQFollowupById('two-q-followup-form');
const twoQFollowupQuestions = twoQFollowupById('two-q-followup-questions');
const twoQFollowupStatus = twoQFollowupById('two-q-followup-status');
const twoQFollowupSave = twoQFollowupById('two-q-followup-save');
let twoQFollowupSelection = null;

function has2QFollowupRisk(record) {
  const status = String(record.status_2q || '').trim();
  return [record.q2_1, record.q2_2, record.q2plus_life].includes('ใช่') ||
    /Positive/i.test(status) || status === '2Q+' || status.startsWith('เสี่ยงภาวะซึมเศร้า');
}

function twoQFollowupButtons(stage, record) {
  const allowed = has2QFollowupRisk(record);
  return Object.entries(twoQFollowupForms).map(([kind, form]) => {
    const saved = record[form.field];
    if (!allowed && !saved) return '';
    const label = saved ? `ผล ${kind} · ${saved.score} คะแนน` : `ประเมิน ${kind}`;
    return `<button type="button" class="btn btn-sm btn-outline" data-followup-kind="${kind}" data-followup-stage="${stage}" data-followup-id="${esc(record.id)}">${esc(label)}</button>`;
  }).join('');
}

function clear2QFollowup() {
  twoQFollowupSelection = null;
  if (twoQFollowupDialog.open) twoQFollowupDialog.close();
  twoQFollowupForm.reset();
  twoQFollowupQuestions.replaceChildren();
  for (const id of ['two-q-followup-person', 'two-q-followup-context', 'two-q-followup-score', 'two-q-followup-note', 'two-q-followup-status']) {
    twoQFollowupById(id).textContent = '';
  }
  twoQFollowupSave.disabled = true;
  twoQFollowupById('two-q-followup-fields').disabled = false;
  twoQFollowupById('two-q-followup-close').disabled = false;
}

function twoQFollowupRows(stage) {
  return stage === 2 ? state.envAs02 : state.respondents;
}

function twoQFollowupAuthorized() {
  return Boolean(state.currentUser && state.cloudToken && state.dataLoaded);
}

function render2QFollowupQuestion(id, label, options, value, readOnly) {
  return `<div id="${id}-row" class="two-q-followup-question">
    <label for="${id}">${esc(label)}</label>
    <select id="${id}" ${readOnly ? 'disabled' : 'required'}>
      <option value="">— เลือกคำตอบ —</option>
      ${options.map((option, index) => `<option value="${index}" ${value === index ? 'selected' : ''}>${esc(option)}</option>`).join('')}
    </select>
  </div>`;
}

function open2QFollowup(stage, id, kind) {
  if (!twoQFollowupAuthorized() || ![1, 2].includes(stage) || !Object.hasOwn(twoQFollowupForms, kind)) return;
  const person = twoQFollowupRows(stage).find(row => String(row.id) === id);
  if (!person) return;
  const form = twoQFollowupForms[kind];
  const saved = person[form.field];
  const allowed = has2QFollowupRisk(person);
  if (!allowed && !saved) return;

  const supportsSave = state.cloudCapabilities?.supports_2q_followup === true;
  const readOnly = !allowed || !supportsSave;
  twoQFollowupSelection = { stage, id, kind, revision: saved?.revision || 0, readOnly, busy: false };
  twoQFollowupById('two-q-followup-title').textContent = form.title;
  twoQFollowupById('two-q-followup-person').textContent =
    `${person.full_name || 'ไม่ระบุชื่อ'} · ${person.form_no || person.code || id} · Env-As-0${stage}`;
  twoQFollowupById('two-q-followup-context').textContent = form.prompt;
  const date = twoQFollowupById('two-q-followup-date');
  date.value = saved?.assessment_date || (readOnly ? '' : bangkokToday());
  date.disabled = readOnly;
  twoQFollowupById('two-q-followup-date-row').hidden = readOnly && !saved;

  twoQFollowupQuestions.innerHTML = form.questions.map((question, index) => {
    const options = form.options || ['ไม่มี · 0', `มี · ${form.weights[index]}`];
    const questionHtml = render2QFollowupQuestion(
      'two-q-followup-item-' + index, `${index + 1}. ${question}`, options, saved?.answers?.[index], readOnly
    );
    if (kind !== '8Q' || index !== 2) return questionHtml;
    return questionHtml + render2QFollowupQuestion(
      'two-q-followup-control',
      'ถามต่อจากข้อ 3 ท่านสามารถควบคุมความอยากฆ่าตัวตายที่ท่านคิดอยู่นั้นได้หรือไม่ หรือบอกได้ไหมว่าคงจะไม่ทำตามความคิดนั้นในขณะนี้',
      ['ได้ · 0', 'ไม่ได้ · 8'], saved?.control, readOnly
    );
  }).join('');

  twoQFollowupStatus.textContent = !supportsSave
    ? 'กรุณาอัปเดต Apps Script ของฐานกลางเป็นเวอร์ชันที่รองรับ 8Q และ 9Qเพื่อบันทึกผล'
    : !allowed ? 'กำลังดูผลเดิม ผลคัดกรอง 2Q+ ปัจจุบันไม่เข้าเกณฑ์เปิดการประเมินเพิ่มเติม' : '';
  twoQFollowupSave.hidden = readOnly;
  update2QFollowupScore();
  if (!twoQFollowupDialog.open) twoQFollowupDialog.showModal();
  twoQFollowupDialog.scrollTop = 0;
}

function calculate2QFollowup(kind, answers, control) {
  const form = twoQFollowupForms[kind];
  const maxAnswer = kind === '8Q' ? 1 : 3;
  if (answers.length !== form.questions.length ||
      !answers.every(value => Number.isInteger(value) && value >= 0 && value <= maxAnswer)) return null;
  const needsControl = kind === '8Q' && answers[2] === 1;
  if (needsControl && control !== 0 && control !== 1) return null;
  const score = answers.reduce((total, answer, index) =>
    total + answer * (form.weights?.[index] || 1), needsControl ? 8 * control : 0);
  return { score, label: form.bands.find(([upper]) => score <= upper)[1] };
}

function read2QFollowupAnswers(kind) {
  const read = id => {
    const field = twoQFollowupById(id);
    return field && field.value !== '' ? Number(field.value) : null;
  };
  const answers = twoQFollowupForms[kind].questions.map((_, index) => read('two-q-followup-item-' + index));
  const control = kind === '8Q' && answers[2] === 1 ? read('two-q-followup-control') : null;
  return { answers, control };
}

function update2QFollowupScore() {
  const selection = twoQFollowupSelection;
  if (!selection) return;
  const { answers, control } = read2QFollowupAnswers(selection.kind);
  if (selection.kind === '8Q') {
    const needsControl = answers[2] === 1;
    const field = twoQFollowupById('two-q-followup-control');
    twoQFollowupById('two-q-followup-control-row').hidden = !needsControl;
    field.disabled = !needsControl || selection.readOnly;
    field.required = needsControl && !selection.readOnly;
    if (!needsControl) field.value = '';
  }
  const result = calculate2QFollowup(selection.kind, answers, control);
  twoQFollowupById('two-q-followup-fields').disabled = selection.busy;
  twoQFollowupById('two-q-followup-close').disabled = selection.busy;
  twoQFollowupSave.disabled = selection.busy || selection.readOnly || !result || !twoQFollowupById('two-q-followup-date').value;
  twoQFollowupById('two-q-followup-score').textContent = result
    ? `รวม ${result.score} คะแนน · ${result.label}` : 'คะแนนรวมจะแสดงเมื่อตอบครบ';
  const note = !result ? '' : selection.kind === '9Q' && result.score >= 7
    ? 'ตามแบบประเมิน คะแนน 9Q ตั้งแต่ 7 ให้ประเมินต่อด้วย 8Q' : selection.kind === '8Q' && result.score >= 17
      ? 'ตามแบบประเมิน คะแนน 8Q ตั้งแต่ 17 ให้ส่งต่อโรงพยาบาลที่มีจิตแพทย์ด่วน' : '';
  twoQFollowupById('two-q-followup-note').textContent = note;
}

async function save2QFollowup(event) {
  event.preventDefault();
  const selection = twoQFollowupSelection;
  if (!selection || selection.busy || selection.readOnly || !twoQFollowupAuthorized()) return;
  const { kind, stage, id } = selection;
  const { answers, control } = read2QFollowupAnswers(kind);
  const date = twoQFollowupById('two-q-followup-date').value;
  if (!date || !calculate2QFollowup(kind, answers, control)) return;

  selection.busy = true;
  update2QFollowupScore();
  twoQFollowupStatus.textContent = 'กำลังบันทึกผล…';
  try {
    const { assessment } = await cloudRequest({
      action: 'save2QFollowup',
      kind,
      record_stage: stage,
      id,
      assessment_date: date,
      expected_revision: selection.revision,
      answers,
      control,
    });
    if (twoQFollowupSelection !== selection || !twoQFollowupAuthorized()) return;
    const person = twoQFollowupRows(stage).find(row => String(row.id) === id);
    if (person) person[twoQFollowupForms[kind].field] = assessment;
    selection.revision = assessment.revision;
    renderScreening2QTable();
    renderFiscalYearSelect();
    renderDashboardFollowups();
    twoQFollowupStatus.textContent = 'บันทึกผลในทะเบียนแล้ว';
  } catch (error) {
    if (twoQFollowupSelection !== selection) return;
    if (error.code === 'AUTH_REQUIRED') {
      expireCentralSession(error);
      return;
    }
    twoQFollowupStatus.textContent = error.code === 'UNKNOWN_ACTION'
      ? 'กรุณาอัปเดต Apps Script ของฐานกลางเป็นเวอร์ชันที่รองรับ 8Q และ 9Q' : 'ยังไม่ยืนยันการบันทึก · ' + error.message;
  } finally {
    if (twoQFollowupSelection === selection) {
      selection.busy = false;
      update2QFollowupScore();
    }
  }
}

document.getElementById('scr-2q-tbody').addEventListener('click', event => {
  const button = event.target.closest('button[data-followup-kind]');
  if (button) open2QFollowup(Number(button.dataset.followupStage), button.dataset.followupId, button.dataset.followupKind);
});
twoQFollowupDialog.addEventListener('close', () => { if (!twoQFollowupDialog.open) clear2QFollowup(); });
twoQFollowupDialog.addEventListener('cancel', event => { if (twoQFollowupSelection?.busy) event.preventDefault(); });
twoQFollowupById('two-q-followup-close').addEventListener('click', () => { if (!twoQFollowupSelection?.busy) clear2QFollowup(); });
twoQFollowupForm.addEventListener('input', update2QFollowupScore);
twoQFollowupForm.addEventListener('submit', save2QFollowup);
