'use strict';

const formCatalog = [
  { id: 'as01', title: 'Env-As-01', description: 'แบบประเมินความเสี่ยงระดับบุคคล', file: 'Env-As-01-original.pdf', pages: 3 },
  { id: 'as02', title: 'Env-As-02', description: 'แบบซักประวัติก่อนเก็บตัวอย่างทางชีวภาพ', file: 'Env-As-02-original.pdf', pages: 3 },
  { id: 'as03', title: 'Env-As-03', description: 'แบบสอบสวนโรคพร้อมหน้าแผนที่บ้านพัก', file: 'Env-As-03-original.pdf', pages: 5 },
  { id: '2qplus', title: '2Q Plus', description: 'แบบคัดกรองสุขภาพจิต 3 คำถาม', file: '2Q-Plus-mae-ai.pdf', pages: 1 },
];

const query = new URLSearchParams(location.search);
const activeForm = formCatalog.find(form => form.id === query.get('form'));

function formAction(label, href, download = false) {
  const link = document.createElement('a');
  link.textContent = label;
  link.href = href;
  if (download) link.download = '';
  return link;
}

function showCatalog() {
  const catalog = document.getElementById('forms-catalog');
  for (const form of formCatalog) {
    const card = document.createElement('article');
    const title = document.createElement('h2');
    const description = document.createElement('p');
    const actions = document.createElement('div');
    title.textContent = form.title;
    description.textContent = `${form.description} · ${form.pages} หน้า`;
    actions.className = 'forms-actions';
    const preview = `?form=${form.id}`;
    actions.append(
      formAction('ดูตัวอย่าง', preview),
      formAction('ดาวน์โหลด PDF', `docs/${form.file}`, true),
      formAction('พิมพ์', preview + '&print=1'),
    );
    card.append(title, description, actions);
    catalog.append(card);
  }
}

async function showFormPreview(form) {
  document.title = form.title + ' | แบบฟอร์มเปล่า';
  document.getElementById('forms-title').textContent = form.title + ' · ' + form.description;
  document.getElementById('forms-back').hidden = false;
  document.getElementById('forms-catalog').hidden = true;
  document.getElementById('form-preview').hidden = false;
  document.getElementById('form-download').href = 'docs/' + form.file;
  document.getElementById('forms-page-count').textContent = form.pages + ' หน้า';
  const print = document.getElementById('form-print');
  const paper = document.getElementById('form-paper');
  const message = document.getElementById('forms-message');
  message.textContent = 'กำลังโหลดตัวอย่าง…';
  print.addEventListener('click', () => window.print());

  const pages = Array.from({ length: form.pages }, (_, index) => {
    const image = document.createElement('img');
    image.className = 'form-sheet';
    image.alt = `${form.title} หน้า ${index + 1} จาก ${form.pages}`;
    image.src = `docs/form-pages/${form.id}-${index + 1}.webp`;
    paper.append(image);
    return image.decode();
  });
  try {
    await Promise.all(pages);
    print.disabled = false;
    message.textContent = '';
    if (query.get('print') === '1') requestAnimationFrame(() => window.print());
  } catch {
    message.textContent = 'โหลดตัวอย่างไม่ครบ กรุณาดาวน์โหลด PDF เพื่อเปิดหรือพิมพ์';
  }
}

if (activeForm) showFormPreview(activeForm);
else showCatalog();
