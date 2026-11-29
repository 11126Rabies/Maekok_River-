/* Fiscal-year counts and the corresponding screening lists. */
const formSummaryAreas = [
  ['ท่าตอน', 'ต.ท่าตอน', 'tambon', 'tambon-tha-ton'],
  ['แม่นาวาง', 'ต.แม่นาวาง', 'tambon', 'tambon-mae-na-wang'],
  ['', 'ทุกพื้นที่', '', 'all-areas'],
];
const formSummaryDetailedAreas = [
  ['รพ.สต.บ้านท่าตอน', 'รพ.สต.ท่าตอน', 'health_center', 'hc-tha-ton'],
  ['รพ.สต.บ้านท่ามะแกง', 'รพ.สต.ท่ามะแกง', 'health_center', 'hc-tha-ma-kaeng'],
  ['รพ.สต.บ้านเมืองงาม', 'รพ.สต.บ้านเมืองงาม', 'health_center', 'hc-ban-mueang-ngam'],
  ['รพ.สต.บ้านแม่เมืองน้อย', 'รพ.สต.แม่เมืองน้อย', 'health_center', 'hc-mae-mueang-noi'],
  ...formSummaryAreas,
];

function rowsInFormSummaryArea(rows, [value, , field]) {
  if (!field) return rows;
  return rows.filter(row => {
    const record = row.record ?? row;
    const area = field === 'health_center' ? canonicalHealthCenter(record.health_center) :
      canonicalTambon(record.tambon, record.moo);
    return area === value;
  });
}

function as03FiscalYear(record) {
  const explicit = Number(record.fiscal_year);
  if (Number.isInteger(explicit) && explicit >= 2500 && explicit < 2700) return explicit;
  const saved = record.created_at || record.updated_at;
  if (typeof saved === 'string' && saved.includes('T')) {
    const date = new Date(saved);
    if (Number.isFinite(date.getTime())) {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit',
      }).formatToParts(date);
      const part = type => parts.find(p => p.type === type).value;
      return fiscalYearFromDate(`${part('year')}-${part('month')}-${part('day')}`);
    }
  }
  return fiscalYearFromDate(saved);
}

function dashboardMooKey(value) {
  const rawMoo = String(value ?? '').trim()
    .replace(/^(?:หมู่(?:ที่)?|ม\.)\s*/, '')
    .replace(/[๐-๙]/g, digit => String(digit.charCodeAt(0) - '๐'.charCodeAt(0)));
  return /^\d+$/.test(rawMoo) ? String(Number(rawMoo)) : rawMoo;
}

function investigationLocation(record) {
  const moo = dashboardMooKey(record.responses?.as03_006 || record.moo);
  const area = String(record.responses?.as03_007 || record.tambon || '')
    .trim().replace(/^(?:ตำบล|ต\.)\s*/, '');
  return { tambon: canonicalTambon(area, moo), moo };
}

function investigatedHealthCenter(value) {
  const center = canonicalHealthCenter(value);
  return historyValuePresent(center) && !/^[-–—]+$/.test(center) ? center : '';
}

function investigationDashboardSnapshot() {
  const snapshot = window.as03SummarySnapshot?.() || { status: 'idle', records: [] };
  const status = state.dataLoaded ? snapshot.status : 'idle';
  if (status !== 'ready') return { status, rows: [] };

  const locations = new Map();
  for (const registered of [...state.respondents, ...state.envAs02]) {
    const { tambon, moo } = investigationLocation(registered);
    const center = investigatedHealthCenter(registered.health_center);
    if (!historyValuePresent(tambon) || !/^\d+$/.test(moo) || !center) continue;
    const key = JSON.stringify([tambon, moo]);
    if (!locations.has(key)) locations.set(key, new Set());
    locations.get(key).add(center);
  }
  const rows = snapshot.records.filter(record => as03FiscalYear(record) === Number(state.fiscalYear)).map(record => {
    const { tambon, moo } = investigationLocation(record);
    const stated = investigatedHealthCenter(record.health_center);
    const centers = locations.get(JSON.stringify([tambon, moo]));
    const health_center = stated || (centers?.size === 1 ? [...centers][0] : '');
    return {
      id: record.id, full_name: record.full_name, code: record.code,
      date: record.created_at || record.updated_at,
      tambon, moo, health_center,
      inferredHealthCenter: !stated && Boolean(health_center),
    };
  });
  return { status, rows };
}

function investigationCount(snapshot, rows) {
  if (snapshot.status === 'ready') return rows.length;
  return snapshot.status === 'loading' ? '…' : '—';
}

function renderDashboardAS03Updates() {
  const investigations = investigationDashboardSnapshot();
  renderScreeningFormSummary(investigations);
  renderDashboardExposureBreakdowns(investigations);
}

function screening2QSummaryEntries() {
  return [state.respondents, state.envAs02].flatMap((rows, index) => {
    const stage = index + 1;
    return rows.flatMap(record => {
      const year = fiscalYearFromDate(record.date_2q) || recordFiscalYear(record, stage);
      if (year !== Number(state.fiscalYear)) return [];
      const depression = is2QPositive(record);
      const life = record.q2plus_life === 'ใช่';
      const hasAnswer = [record.q2_1, record.q2_2, record.q2plus_life].some(
        answer => answer === 'ใช่' || answer === 'ไม่ใช่'
      );
      const hasNegativeResult = /^(ปกติ|ไม่พบความเสี่ยง|2Q Negative)/i.test(String(record.status_2q || '').trim());
      if (!hasAnswer && !depression && !hasNegativeResult) return [];
      return [{ record, stage, depression, life, tambon: canonicalTambon(record.tambon, record.moo) }];
    });
  });
}

const formSummaryRiskLabels = {
  depression: '2Q เป็นบวก',
  life: 'ตอบใช่ในข้อไม่อยากมีชีวิตอยู่',
};
const formSummaryScreeningForms = {
  1: { label: 'Env-As-01 · คัดกรองความเสี่ยง', dateField: 'survey_date', dateLabel: 'วันที่คัดกรอง' },
  2: { label: 'Env-As-02 · ซักประวัติและเก็บตัวอย่าง', dateField: 'interview_date', dateLabel: 'วันที่ซักประวัติ' },
  3: { label: 'Env-As-03 · สอบสวนโรค', dateField: 'date', dateLabel: 'วันที่บันทึก' },
};
const formSummaryRiskLevels = [['ต่ำ', 'low'], ['ปานกลาง', 'medium'], ['มาก', 'high']];

function formSummaryScreeningRows(stage, investigations) {
  if (stage === 3) return (investigations ?? investigationDashboardSnapshot()).rows;
  return yearRows(stage === 2 ? state.envAs02 : state.respondents, stage);
}

function formSummaryScreeningCount(count, stage, areaIndex, areaLabel, level = '') {
  if (count <= 0 || typeof count !== 'number') return count;
  const label = `ดูรายชื่อ Env-As-0${stage} ${areaLabel} ${level ? 'ความเสี่ยง' + level : 'รวม'} ${count} รายการ`;
  return `<button type="button" class="form-risk-count form-screening-count" data-form-stage="${stage}"
    data-form-area="${areaIndex}" data-form-level="${esc(level)}" aria-label="${esc(label)}">${count}</button>`;
}

function renderScreeningFormSummary(investigations = investigationDashboardSnapshot()) {
  const loaded = state.dataLoaded;
  const a = formSummaryScreeningRows(1);
  const b = formSummaryScreeningRows(2);
  const screenings = screening2QSummaryEntries();
  const renderTable = (areas, as01Label, as02Label, showScreeningLists = false) => {
    const row = (label, rows, { risk, stage } = {}) => {
      const cells = areas.map(area => {
        const [, areaLabel, field, areaKey] = area;
        const areaIndex = formSummaryDetailedAreas.indexOf(area);
        const areaAttribute = showScreeningLists ? ` data-summary-area="${areaKey}"` : '';
        const matches = rowsInFormSummaryArea(rows, area);
        const total = stage === 3 ? investigationCount(investigations, matches) : matches.length;
        const value = loaded ? total : '—';
        let content = value;
        if (risk && value > 0) {
          content = `<button type="button" class="form-risk-count" data-risk-kind="${risk}" data-risk-area="${areaIndex}"
            aria-label="ดูรายชื่อ ${esc(label)} ${esc(areaLabel)} ${value} รายการ">${value}</button>`;
        } else if (stage && showScreeningLists) {
          content = formSummaryScreeningCount(value, stage, areaIndex, areaLabel);
        }
        const totalCell = `<td class="text-center"${areaAttribute}>${content}</td>`;
        if (field !== 'health_center') return totalCell;
        const levels = loaded && (stage === 1 || stage === 2) ? dashboardRiskCounts(matches) : ['—', '—', '—'];
        return totalCell + levels.map((count, index) => {
          const [level, key] = formSummaryRiskLevels[index];
          const levelCount = showScreeningLists && stage ?
            formSummaryScreeningCount(count, stage, areaIndex, areaLabel, level) : count;
          return `<td class="text-center"${areaAttribute} data-summary-level="${key}">${levelCount}</td>`;
        }).join('');
      }).join('');
      return `<tr${risk ? ' class="form-summary-risk-row"' : ''}><th scope="row">${esc(label)}</th>${cells}</tr>`;
    };
    return [
      row(as01Label, a, { stage: 1 }),
      row(as02Label, b, { stage: 2 }),
      row(formSummaryScreeningForms[3].label, formSummaryScreeningRows(3, investigations), { stage: 3 }),
      row('2Q+ · มีคำตอบหรือผลคัดกรอง', screenings),
      ...Object.entries(formSummaryRiskLabels).map(([risk, label]) =>
        row(label, screenings.filter(entry => entry[risk]), { risk })),
    ].join('');
  };
  setHtml('dashboard-form-summary-body', renderTable(formSummaryAreas,
    formSummaryScreeningForms[1].label, formSummaryScreeningForms[2].label
  ));
  setHtml('pivot-summary-body', renderTable(formSummaryDetailedAreas,
    `ประเมินแม่อาย ${state.fiscalYear} (AS-01)`, `เก็บแม่อาย ${state.fiscalYear} (AS-02)`, true
  ));
  for (const id of ['dashboard-as03-summary-status', 'pivot-as03-summary-status', 'dashboard-as03-area-status']) {
    const status = document.getElementById(id);
    if (!status) continue;
    status.hidden = !loaded || investigations.status === 'ready';
    status.textContent = investigations.status === 'error' ? 'โหลดจำนวน Env-As-03 ไม่สำเร็จ ' : 'กำลังโหลดจำนวน Env-As-03…';
    if (investigations.status === 'error') {
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'btn btn-sm btn-outline';
      retry.textContent = 'ลองโหลดอีกครั้ง';
      retry.addEventListener('click', () => window.loadAs03Summary?.());
      status.append(retry);
    }
  }
}

function showFormSummaryRisk(trigger) {
  if (!state.dataLoaded || !state.currentUser || !state.cloudToken) return;
  const kind = trigger.dataset.riskKind;
  const area = formSummaryDetailedAreas[Number(trigger.dataset.riskArea)];
  if (!Object.hasOwn(formSummaryRiskLabels, kind) || !area) return;
  const rows = rowsInFormSummaryArea(screening2QSummaryEntries().filter(entry => entry[kind]), area);
  show2QRiskList(rows, kind, area[1]);
}

function show2QRiskList(rows, kind, areaLabel) {
  showFormSummaryList(rows, { title: formSummaryRiskLabels[kind], areaLabel,
    dateLabel: 'วันที่คัดกรอง', dateField: 'date_2q' });
}

function showFormSummaryScreeningList(trigger) {
  if (!state.dataLoaded || !state.currentUser || !state.cloudToken) return;
  const stage = Number(trigger.dataset.formStage);
  const area = formSummaryDetailedAreas[Number(trigger.dataset.formArea)];
  const level = trigger.dataset.formLevel;
  const form = formSummaryScreeningForms[stage];
  if (!form || !area) return;
  if (level !== '' && (stage === 3 || area[2] !== 'health_center' || !formSummaryRiskLevels.some(([label]) => label === level))) return;
  const matches = rowsInFormSummaryArea(formSummaryScreeningRows(stage), area);
  const rows = (level ? matches.filter(row => row.risk_level === level) : matches)
    .map(record => ({ record, stage, tambon: canonicalTambon(record.tambon, record.moo) }));
  const grouping = level ? ` · ความเสี่ยง${level}` : '';
  showFormSummaryList(rows, { title: form.label, areaLabel: area[1] + grouping,
    dateLabel: form.dateLabel, dateField: form.dateField, showScreeningDetails: true });
}

function showFormSummaryList(rows, { title, areaLabel, dateLabel, dateField, showScreeningDetails = false }) {
  if (!state.dataLoaded || !state.currentUser || !state.cloudToken) return;
  const dialog = document.getElementById('form-risk-dialog');
  if (!dialog) return;
  setText('form-risk-title', title);
  setText('form-risk-context', `${areaLabel} · ปีงบประมาณ ${state.fiscalYear} · ${rows.length} รายการ`);
  setText('form-risk-date-label', dateLabel);
  setHtml('form-risk-body', rows.map(({ record, stage, tambon }) => `<tr>
    <td>${esc(record.full_name || 'ไม่ระบุชื่อ')}</td>
    <td>${esc((stage === 2 ? record.form_no || record.code : record.code) || 'ไม่ระบุรหัส')}</td>
    <td>Env-As-0${stage}${showScreeningDetails && stage !== 3 ? `<br>ความเสี่ยง${esc(record.risk_level || 'ไม่ระบุ')}` : ''}</td>
    <td>${esc(tambon || 'ไม่ระบุ')}${record.moo ? ' / ม.' + esc(record.moo) : ''}${showScreeningDetails ? `<br>${esc(record.health_center || 'ไม่ระบุ รพ.สต.')}` : ''}</td>
    <td>${esc(showScreeningDetails ? formatSampleDate(record[dateField]) : record[dateField] || 'ไม่ระบุ')}</td></tr>`).join('') ||
    '<tr><td colspan="5">ไม่มีรายการในกลุ่มนี้</td></tr>');
  if (!dialog.open) dialog.showModal();
}

function clearFormSummaryRisk() {
  document.getElementById('form-risk-dialog')?.close();
  setHtml('form-risk-body', '');
  setText('form-risk-context', '');
}

document.addEventListener('click', event => {
  const riskTrigger = event.target.closest('button[data-risk-kind][data-risk-area]');
  if (riskTrigger) return showFormSummaryRisk(riskTrigger);
  const screeningTrigger = event.target.closest('button[data-form-stage][data-form-area][data-form-level]');
  if (screeningTrigger) showFormSummaryScreeningList(screeningTrigger);
});
document.getElementById('form-risk-dialog')?.addEventListener('close', event => {
  if (!event.currentTarget.open) clearFormSummaryRisk();
});

/* Results use the most recent saved assessment per form and registry record. */
function dashboardFollowupEntries(kind, year = Number(state.fiscalYear)) {
  const form = twoQFollowupForms[kind];
  if (!form || !state.dataLoaded) return [];
  return [state.respondents, state.envAs02].flatMap((records, index) => records.flatMap(record => {
    const result = record[form.field];
    const score = result?.score;
    if (!Number.isInteger(score) || score < 0) return [];
    const band = form.bands.findIndex(([upper]) => score <= upper);
    if (band < 0) return [];
    const assessmentYear = fiscalYearFromDate(result.assessment_date);
    if (!assessmentYear || (year !== null && assessmentYear !== year)) return [];
    return [{
      record, stage: index + 1, score, band, date: result.assessment_date, assessmentYear,
      tambon: canonicalTambon(record.tambon, record.moo),
    }];
  }));
}

function dashboardFollowupYears() {
  return ['8Q', '9Q'].flatMap(kind => dashboardFollowupEntries(kind, null).map(entry => entry.assessmentYear));
}

function renderDashboardFollowups() {
  for (const kind of ['8Q', '9Q']) {
    const entries = dashboardFollowupEntries(kind);
    const bands = twoQFollowupForms[kind].bands;
    const renderCells = (rows, band, label, emphasize = false) => formSummaryDetailedAreas.map((area, index) => {
      const [, areaLabel, , areaKey] = area;
      const count = rowsInFormSummaryArea(rows, area).length;
      const cell = `<td class="text-center" data-summary-area="${areaKey}">`;
      if (!state.dataLoaded) return `${cell}—</td>`;
      return `${cell}${count ? `<button type="button" class="dashboard-followup-count${emphasize ? ' dashboard-risk-high' : ''}"
        data-dash-followup="${kind}" data-dash-band="${band}" data-dash-area="${index}"
        aria-label="${esc(`ดูรายชื่อ ${kind} ${label} ${areaLabel} ${count} รายการ`)}">${count}</button>` : '0'}</td>`;
    }).join('');
    const body = bands.map(([upper, label], band) => {
      const lower = band ? bands[band - 1][0] + 1 : 0;
      const range = band === bands.length - 1 ? `ตั้งแต่ ${lower}` : lower === upper ? `${upper}` : `${lower}–${upper}`;
      return `<tr><th scope="row">${range} คะแนน <small>${esc(label)}</small></th>${
        renderCells(entries.filter(row => row.band === band), band, `${range} คะแนน`, band === bands.length - 1)}</tr>`;
    });
    setHtml(`dashboard-${kind.toLowerCase()}-body`, body.join(''));
    setHtml(`dashboard-${kind.toLowerCase()}-foot`,
      `<tr class="dashboard-total-row"><th scope="row">รวมที่ประเมินแล้ว</th>${renderCells(entries, -1, 'ทุกช่วงคะแนน')}</tr>`);
  }
}

function showDashboardFollowupList(button) {
  if (!state.dataLoaded || !state.currentUser || !state.cloudToken) return;
  const kind = button.dataset.dashFollowup;
  const band = Number(button.dataset.dashBand);
  const area = formSummaryDetailedAreas[Number(button.dataset.dashArea)];
  if (!Object.hasOwn(twoQFollowupForms, kind) || !area || ![-1, 0, 1, 2, 3].includes(band)) return;
  const form = twoQFollowupForms[kind];
  const rows = rowsInFormSummaryArea(dashboardFollowupEntries(kind), area)
    .filter(row => band === -1 || row.band === band)
    .sort((a, b) => b.score - a.score || b.date.localeCompare(a.date) ||
      String(a.record.full_name || '').localeCompare(String(b.record.full_name || ''), 'th'));
  setText('dashboard-followup-title', `รายชื่อผู้รับการประเมิน ${kind}`);
  const group = band === -1 ? 'ทุกช่วงคะแนน' : form.bands[band][1];
  setText('dashboard-followup-context', `${area[1]} · ปีงบประมาณ ${state.fiscalYear} · ${group} · ${rows.length} รายการ`);
  setHtml('dashboard-followup-list', rows.map(({ record, stage, tambon, score, band, date }) => {
    const code = stage === 2 ? record.form_no || record.code : record.code;
    return `<tr><td>${esc(record.full_name || 'ไม่ระบุชื่อ')}</td><td>${esc(code || 'ไม่ระบุรหัส')}</td>
      <td>Env-As-0${stage}</td><td>${esc(tambon || 'ไม่ระบุ')}${record.moo ? ' / ม.' + esc(record.moo) : ''}</td>
      <td>${esc(formatSampleDate(date))}</td><td class="text-center${band === form.bands.length - 1 ? ' dashboard-risk-high' : ''}">${score}</td>
      <td>${esc(form.bands[band][1])}</td></tr>`;
  }).join('') || '<tr><td colspan="7">ไม่มีรายการในกลุ่มนี้</td></tr>');
  const dialog = document.getElementById('dashboard-followup-dialog');
  if (dialog && !dialog.open) dialog.showModal();
}

function clearDashboardFollowupList() {
  const dialog = document.getElementById('dashboard-followup-dialog');
  if (dialog?.open) dialog.close();
  setHtml('dashboard-followup-list', '');
  setText('dashboard-followup-context', '');
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-dash-followup]');
  if (button) showDashboardFollowupList(button);
});
document.getElementById('dashboard-followup-dialog')?.addEventListener('close', event => {
  if (!event.currentTarget.open) clearDashboardFollowupList();
});
