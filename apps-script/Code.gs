/**
 * Bloom volunteer quiz: server side (Google Apps Script).
 * Marks each quiz, allows 2 attempts per email/phone, saves results
 * to the "Attempts" sheet and emails the organiser.
 * Setup steps: see README.md.
 */
const OWNER_EMAIL = 'anurireigneth@gmail.com';
const SHEET_NAME = 'Attempts';
const MAX_ATTEMPTS = 2;
const PASS_MARK = 24;
// Correct option for each of the 30 questions (0 = first option in index.html).
// Kept here so volunteers can't see the answers in the web page.
const ANSWERS = [2, 0, 2, 1, 2, 1, 2, 0, 2, 1, 1, 0, 0, 2, 1, 0, 0, 1, 1, 2, 0, 1, 1, 2, 1, 2, 0, 1, 0, 1];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Time', 'Full name', 'Phone', 'Email', 'Attempt', 'Score', 'Result']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function normPhone_(p) {
  let d = String(p || '').replace(/\D/g, '');
  if (d.indexOf('234') === 0) d = '0' + d.slice(3);
  return d;
}

function status_(email, phone) {
  const rows = sheet_().getDataRange().getValues().slice(1);
  let count = 0, passed = false;
  rows.forEach(function (r) {
    if (String(r[3]).toLowerCase() === email || normPhone_(r[2]) === phone) {
      count++;
      if (r[6] === 'Passed') passed = true;
    }
  });
  return { count: count, passed: passed };
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Called before the quiz starts: how many attempts has this person used?
function doGet(e) {
  const email = String(e.parameter.email || '').trim().toLowerCase();
  const phone = normPhone_(e.parameter.phone);
  if (!email || !phone) return json_({ ok: false, error: 'missing' });
  const s = status_(email, phone);
  return json_({ ok: true, count: s.count, passed: s.passed });
}

// Called when the quiz is submitted.
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const name = String(d.name || '').trim();
    const rawPhone = String(d.phone || '').trim();
    const email = String(d.email || '').trim().toLowerCase();
    const phone = normPhone_(rawPhone);
    const answers = d.answers;
    if (!name || !email || phone.length < 10 || !Array.isArray(answers) || answers.length !== ANSWERS.length) {
      return json_({ ok: false, error: 'invalid' });
    }
    const s = status_(email, phone);
    if (s.passed) return json_({ ok: false, error: 'already_passed' });
    if (s.count >= MAX_ATTEMPTS) return json_({ ok: false, error: 'no_attempts_left' });

    const wrong = [];
    let score = 0;
    ANSWERS.forEach(function (a, i) { if (Number(answers[i]) === a) score++; else wrong.push(i); });
    const passed = score >= PASS_MARK;
    const attempt = s.count + 1;

    sheet_().appendRow([new Date(), name, "'" + rawPhone, email, attempt, score, passed ? 'Passed' : 'Not passed']);

    MailApp.sendEmail({
      to: OWNER_EMAIL,
      subject: 'Bloom volunteer quiz: ' + name + (passed ? ' PASSED ' : ' did not pass ') + '(' + score + '/' + ANSWERS.length + ')',
      body:
        'A volunteer has submitted the Bloom quiz.\n\n' +
        'Full name: ' + name + '\n' +
        'Phone: ' + rawPhone + '\n' +
        'Email: ' + email + '\n' +
        'Attempt: ' + attempt + ' of ' + MAX_ATTEMPTS + '\n' +
        'Score: ' + score + ' / ' + ANSWERS.length + '\n' +
        'Result: ' + (passed ? 'PASSED - invite them to the ID check and training' : 'Not passed') + '\n' +
        'Time: ' + new Date() + '\n\n' +
        'All results are in the "' + SHEET_NAME + '" tab of your Google Sheet.'
    });

    return json_({ ok: true, score: score, passed: passed, attempt: attempt, wrong: wrong });
  } finally {
    lock.releaseLock();
  }
}
