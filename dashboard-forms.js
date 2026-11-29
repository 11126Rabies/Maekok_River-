/* Fiscal-year counts and the corresponding 2Q+ risk lists. */
const formSummaryAreas = [
  ['ท่าตอน', 'ต.ท่าตอน'],
  ['แม่นาวาง', 'ต.แม่นาวาง'],
  ['', 'ทุกพื้นที่'],
];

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

function renderScreeningFormSummary(investigations = investigationDashboardSnapshot()) {
  const loaded = state.dataLoaded;
  const a = yearRows(state.respondents);
  const b = yearRows(state.envAs02, 2);
  const screenings = screening2QSummaryEntries();
  const countInArea = (items, area, getTambon) => area ? items.filter(item => getTambon(item) === area).length : items.length;
  const tambon = record => canonicalTambon(record.tambon, record.moo);
  const row = (label, count, risk) => `<tr${risk ? ' class="form-summary-risk-row"' : ''}>
    <th scope="row">${esc(label)}</th>${formSummaryAreas.map(([area, areaLabel], index) => {
      const value = loaded ? count(area) : '—';
      const content = risk && value > 0 ? `<button type="button" class="form-risk-count"
        data-risk-kind="${risk}" data-risk-area="${index}"
        aria-label="ดูรายชื่อ ${esc(label)} ${areaLabel} ${value} รายการ">${value}</button>` : value;
      return `<td class="text-center">${content}</td>`;
    }).join('')}</tr>`;
  const summary = [
    row('Env-As-03 · สอบสวนโรค', area => investigationCount(investigations,
      area ? investigations.rows.filter(record => record.tambon === area) : investigations.rows)),
    row('2Q+ · มีคำตอบหรือผลคัดกรอง', area => countInArea(screenings, area, entry => entry.tambon)),
    ...Object.entries(formSummaryRiskLabels).map(([kind, label]) =>
      row(label, area => countInArea(screenings.filter(entry => entry[kind]), area, entry => entry.tambon), kind)),
  ].join('');
  const registryCounts = (as01Label, as02Label) =>
    row(as01Label, area => countInArea(a, area, tambon)) +
    row(as02Label, area => countInArea(b, area, tambon));
  setHtml('dashboard-form-summary-body', registryCounts(
    'Env-As-01 · คัดกรองความเสี่ยง', 'Env-As-02 · ซักประวัติและเก็บตัวอย่าง'
  ) + summary);
  setHtml('pivot-summary-body', registryCounts(
    `ประเมินแม่อาย ${state.fiscalYear} (AS-01)`, `เก็บแม่อาย ${state.fiscalYear} (AS-02)`
  ) + summary);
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
  const area = formSummaryAreas[Number(trigger.dataset.riskArea)];
  if (!Object.hasOwn(formSummaryRiskLabels, kind) || !area) return;
  const rows = screening2QSummaryEntries().filter(entry => entry[kind] && (!area[0] || entry.tambon === area[0]));
  show2QRiskList(rows, kind, area[1]);
}

function show2QRiskList(rows, kind, areaLabel) {
  if (!state.dataLoaded || !state.currentUser || !state.cloudToken) return;
  const dialog = document.getElementById('form-risk-dialog');
  setText('form-risk-title', formSummaryRiskLabels[kind]);
  setText('form-risk-context', `${areaLabel} · ปีงบประมาณ ${state.fiscalYear} · ${rows.length} รายการ`);
  setHtml('form-risk-body', rows.map(({ record, stage, tambon }) => `<tr>
    <td>${esc(record.full_name || 'ไม่ระบุชื่อ')}</td>
    <td>${esc((stage === 2 ? record.form_no || record.code : record.code) || 'ไม่ระบุรหัส')}</td>
    <td>Env-As-0${stage}</td><td>${esc(tambon || 'ไม่ระบุ')}${record.moo ? ' / ม.' + esc(record.moo) : ''}</td>
    <td>${esc(record.date_2q || 'ไม่ระบุ')}</td></tr>`).join('') ||
    '<tr><td colspan="5">ไม่มีรายการในกลุ่มนี้</td></tr>');
  if (!dialog.open) dialog.showModal();
}

function clearFormSummaryRisk() {
  document.getElementById('form-risk-dialog')?.close();
  setHtml('form-risk-body', '');
  setText('form-risk-context', '');
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('button[data-risk-kind][data-risk-area]');
  if (trigger) showFormSummaryRisk(trigger);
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
    const renderCells = (rows, band, label, emphasize = false) => formSummaryAreas.map(([area, areaLabel], index) => {
      const count = area ? rows.filter(row => row.tambon === area).length : rows.length;
      if (!state.dataLoaded) return '<td class="text-center">—</td>';
      return `<td class="text-center">${count ? `<button type="button" class="dashboard-followup-count${emphasize ? ' dashboard-risk-high' : ''}"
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
  const area = formSummaryAreas[Number(button.dataset.dashArea)];
  if (!Object.hasOwn(twoQFollowupForms, kind) || !area || ![-1, 0, 1, 2, 3].includes(band)) return;
  const form = twoQFollowupForms[kind];
  const rows = dashboardFollowupEntries(kind)
    .filter(row => (band === -1 || row.band === band) && (!area[0] || row.tambon === area[0]))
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
