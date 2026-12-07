// ============================================================
// Tähistades Elu — Form Handler
// Paste this entire file into script.google.com → Code.gs
// ============================================================

// ── CONFIG ── replace before deploying ──────────────────────
var NOTIFICATION_EMAIL = 'info@tahistadeselu.ee';
var SHEET_NAME         = 'Päringud';               // ← sheet tab name
var ID_SEED            = 1263;                     // ← first ID will be TE-1264
var SPAM_SHEET_NAME    = 'Spam';                   // ← suspected spam lands here, no email
var MIN_FILL_MS        = 3000;                     // ← faster than this is not a person
// ────────────────────────────────────────────────────────────


/**
 * Handles POST requests from the Nuxt frontend.
 * Body: JSON string with form fields + a "type" field
 * ("broneering" | "kontakt").
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return respond({ success: false, error: 'Empty request body' });
    }

    var data = JSON.parse(e.postData.contents);

    // Honeypot: real visitors never fill the hidden "website" field.
    // Pretend success so bots don't retry, but save nothing.
    if (data.website) {
      return respond({ success: true });
    }

    // Suspected spam is kept, not dropped — in its own tab, with no email —
    // so a real person caught by mistake can still be found and answered.
    var spamReason = spamCheck(data);
    if (spamReason) {
      appendToSpamSheet(data, spamReason);
      return respond({ success: true });
    }

    var requestId = nextRequestId();

    appendToSheet(data, requestId);
    sendEmailNotification(data, requestId);

    return respond({ success: true });

  } catch (err) {
    Logger.log('doPost error: ' + err.message);
    return respond({ success: false, error: err.message });
  }
}


/**
 * Health-check — also satisfies CORS OPTIONS preflight via redirect.
 */
function doGet(e) {
  return respond({ success: true, message: 'Tähistades Elu API is running' });
}


// ── Spam ─────────────────────────────────────────────────────

/**
 * Why this looks like a bot, or '' if it looks like a person.
 *
 * The website sends "t": how many milliseconds the form was open. Bots that
 * post straight to this script's address (it is visible in the site's code)
 * send none; bots that fill the form in send it almost at once. Links are the
 * other tell: people asking about a ceremony do not paste URLs into their
 * name, and rarely more than one into a message.
 */
function spamCheck(data) {
  var t = Number(data.t);
  if (!t) return 'no fill time (posted directly)';
  if (t < MIN_FILL_MS) return 'filled in ' + t + ' ms';
  var link = /(https?:\/\/|www\.)/gi;
  if (link.test(String(data.nimi || ''))) return 'link in name';
  var message = String(data.sonum || data.lisainfo || '');
  var links = message.match(link) || [];
  if (links.length >= 2) return links.length + ' links in message';
  return '';
}

function appendToSpamSheet(data, reason) {
  var ss    = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SPAM_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SPAM_SHEET_NAME);
    sheet.appendRow(['Timestamp', 'Põhjus', 'Tüüp', 'Nimi', 'Email', 'Tel nr', 'Sõnum']);
    sheet.setFrozenRows(1);
  }
  sheet.appendRow([
    Utilities.formatDate(new Date(), 'Europe/Tallinn', 'dd.MM.yyyy HH:mm:ss'),
    reason,
    typeLabel(data.type),
    asText(String(data.nimi || '').slice(0, 200)),
    asText(String(data.epost || '').slice(0, 200)),
    asText(String(data.telefon || '').slice(0, 50)),
    asText(String(data.sonum || data.lisainfo || '').slice(0, 2000))
  ]);
}


// ── Request ID ───────────────────────────────────────────────

/**
 * Sequential enquiry number (TE-1264, TE-1265, ...), persisted in
 * Script Properties. Lock prevents duplicates on simultaneous posts.
 */
function nextRequestId() {
  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    var props = PropertiesService.getScriptProperties();
    var next  = parseInt(props.getProperty('REQUEST_COUNTER') || String(ID_SEED), 10) + 1;
    props.setProperty('REQUEST_COUNTER', String(next));
    return 'TE-' + next;
  } finally {
    lock.releaseLock();
  }
}


// ── Sheet ────────────────────────────────────────────────────

/**
 * Values starting with + = or @ are parsed by Sheets as formulas
 * (e.g. phone numbers like +372...). A leading apostrophe forces
 * plain text and stays invisible in the cell.
 */
function asText(value) {
  var s = String(value || '');
  return /^[+=@]/.test(s) ? "'" + s : s;
}

function appendToSheet(data, requestId) {
  var ss    = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);

  // Create the sheet tab if it doesn't exist yet. These labels are deliberately
  // the same as the ones on the live Päringud tab, so a recreated tab is not
  // subtly different from the one everyone is used to reading. Rows are written
  // by position below, never by header name — so the order here is what matters.
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow([
      'ID', 'Timestamp', 'Tüüp', 'Soov', 'Nimi', 'Email',
      'Tel nr', 'Soovitud ajavahemik', 'Sõnum'
    ]);
    // Freeze header row
    sheet.setFrozenRows(1);
  }

  var timestamp = Utilities.formatDate(
    new Date(),
    'Europe/Tallinn',
    'dd.MM.yyyy HH:mm:ss'
  );

  sheet.appendRow([
    requestId,
    timestamp,
    typeLabel(data.type),
    asText(data.tseremoonia),
    asText(data.nimi),
    asText(data.epost),
    asText(data.telefon),
    asText(data.kuupaev),
    asText(data.sonum || data.lisainfo || (data.kogus ? 'Kogus: ' + data.kogus : ''))
  ]);
}


// ── Email ────────────────────────────────────────────────────

var TYPE_LABELS = {
  'broneering':       'Broneering',
  'kontakt':          'Kontaktvorm',
  'paeviku-tellimus': 'Päeviku tellimus'
};

var TYPE_SUBJECTS = {
  'broneering':       'Uus broneering',
  'kontakt':          'Uus sõnum',
  'paeviku-tellimus': 'Uus päeviku tellimus'
};

function typeLabel(type) {
  return TYPE_LABELS[type] || 'Päring';
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sendEmailNotification(data, requestId) {
  var label   = typeLabel(data.type);
  var name    = data.nimi || 'Nimetu';
  var subject = (TYPE_SUBJECTS[data.type] || 'Uus päring') + ' — ' + name + ' [' + requestId + ']';

  var timestamp = Utilities.formatDate(new Date(), 'Europe/Tallinn', 'dd.MM.yyyy HH:mm');

  // Only fields that have a value
  var fields = [
    ['Päringu nr',          requestId],
    ['Soov',                data.tseremoonia],
    ['Nimi',                data.nimi],
    ['E-post',              data.epost],
    ['Telefon',             data.telefon],
    ['Sobiv aeg kohtumiseks', data.kuupaev],
    ['Kogus',               data.kogus],
    ['Sõnum / lisainfo',    data.sonum || data.lisainfo]
  ].filter(function (pair) { return pair[1]; });

  // Plain-text fallback for clients that don't render HTML
  var plain = [label + ' veebilehelt tahistadeselu.ee', ''].concat(
    fields.map(function (pair) { return pair[0] + ': ' + pair[1]; })
  ).join('\n');

  // Pre-filled reply: subject with the enquiry number, greeting on top,
  // and the customer's original enquiry quoted below the reply.
  var replySubject = 'Tähistades Elu — vastus Teie päringule (' + requestId + ')';
  var replyBody =
    'Tere, ' + name + '!\n\n' +
    'Täname, et võtsite meiega ühendust.\n\n\n\n' +
    '------------------------------------------\n' +
    'Teie päring ' + requestId + ' (' + timestamp + '):\n\n' +
    fields
      .filter(function (pair) { return pair[0] !== 'Päringu nr'; })
      .map(function (pair) { return pair[0] + ': ' + pair[1]; })
      .join('\n') +
    '\n';

  var rowsHtml = fields.map(function (pair) {
    return '<tr>' +
      '<td style="padding:12px 24px 12px 0;border-bottom:1px solid #e7e5e4;color:#a8a29e;' +
        'font-size:11px;letter-spacing:1.5px;text-transform:uppercase;vertical-align:top;white-space:nowrap;">' +
        escapeHtml(pair[0]) + '</td>' +
      '<td style="padding:12px 0;border-bottom:1px solid #e7e5e4;color:#292524;font-size:14px;line-height:1.6;">' +
        escapeHtml(pair[1]) + '</td>' +
    '</tr>';
  }).join('');

  // The address part of a mailto: link must keep @ literal — only strip
  // characters that could break out of the URL or the href attribute.
  var replyAddress = String(data.epost || '').trim().replace(/[\s<>"',;?&#]/g, '');

  var replyButton = replyAddress
    ? '<a href="mailto:' + replyAddress +
      '?subject=' + encodeURIComponent(replySubject) +
      '&body=' + encodeURIComponent(replyBody) + '" ' +
      'style="display:inline-block;margin-top:28px;background:#1c1917;color:#ffffff;text-decoration:none;' +
      'font-size:11px;letter-spacing:2px;text-transform:uppercase;padding:13px 28px;">Vasta kliendile</a>'
    : '';

  var sheetUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl();

  var html =
    '<div style="background:#f5f5f4;padding:32px 12px;font-family:Helvetica,Arial,sans-serif;">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;">' +
        '<tr><td style="background:#1c1917;padding:28px 32px;">' +
          '<p style="margin:0;color:#ffffff;font-size:15px;letter-spacing:4px;text-transform:uppercase;">Tähistades Elu</p>' +
          '<p style="margin:10px 0 0;color:#a8a29e;font-size:11px;letter-spacing:2px;text-transform:uppercase;">' +
            escapeHtml(label) + '</p>' +
        '</td></tr>' +
        '<tr><td style="background:#ffffff;padding:28px 32px 32px;">' +
          '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' + rowsHtml + '</table>' +
          replyButton +
        '</td></tr>' +
        '<tr><td style="padding:18px 32px;color:#a8a29e;font-size:12px;">' +
          escapeHtml(timestamp) +
          ' &nbsp;·&nbsp; <a href="' + sheetUrl + '" style="color:#78716c;">Ava päringute tabel</a>' +
        '</td></tr>' +
      '</table>' +
    '</div>';

  var options = {
    htmlBody: html,
    name: 'Tähistades Elu veebileht'
  };
  // Reply in Gmail goes straight to the customer
  if (data.epost) options.replyTo = data.epost;

  GmailApp.sendEmail(NOTIFICATION_EMAIL, subject, plain, options);
}


// ── Helper ───────────────────────────────────────────────────

function respond(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
