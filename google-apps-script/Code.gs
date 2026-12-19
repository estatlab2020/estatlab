const SPREADSHEET_ID = '1QE_mL-X7vWK5G6E671XxbCF7DIV-5PZLe3EGcklqRck';
const SHEET_NAME = 'Registrations';

function doPost(e) {
  const params = e && e.parameter ? e.parameter : {};
  const requestId = String(params.requestId || '');

  try {
    if (!/^[a-f0-9-]{36}$/i.test(requestId)) {
      throw new Error('Invalid registration request.');
    }

    const name = String(params.name || '').trim();
    const phone = String(params.phone || '').replace(/\D/g, '');
    const city = String(params.city || '').trim();
    const role = String(params.role || '').trim();
    const plan = String(params.plan || '');

    if (!name || phone.length !== 10 || !['masterclass', 'course'].includes(plan)) {
      throw new Error('Please check the name, phone number, and selected program.');
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
      const sheet = spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
      if (sheet.getLastRow() === 0) {
        sheet.appendRow(['Submitted at', 'Name', 'WhatsApp number', 'City', 'Role', 'Program', 'Price']);
      }

      sheet.appendRow([
        new Date(),
        safeSheetText(name),
        phone,
        safeSheetText(city),
        safeSheetText(role),
        plan === 'masterclass' ? 'Sunday Masterclass' : '15-day Sales Mastery',
        plan === 'masterclass' ? 'Free' : '₹4,999',
      ]);
    } finally {
      lock.releaseLock();
    }

    return responsePage({
      type: 'estatlab-registration-result',
      requestId: requestId,
      ok: true,
    });
  } catch (error) {
    console.error(error);
    return responsePage({
      type: 'estatlab-registration-result',
      requestId: requestId,
      ok: false,
      message: error.message || 'Could not save registration. Please try again.',
    });
  }
}

function safeSheetText(value) {
  const text = String(value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function responsePage(result) {
  const payload = JSON.stringify(result).replace(/</g, '\\u003c');
  return HtmlService.createHtmlOutput(
    '<!doctype html><html><body><script>' +
      'window.top.postMessage(' + payload + ', "*");' +
      '</script></body></html>'
  ).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
