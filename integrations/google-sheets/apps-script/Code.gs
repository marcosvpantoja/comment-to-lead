/**
 * Recebe os leads do comment-to-lead e mantém uma linha por pessoa na aba "Leads".
 * O sistema envia o mesmo lead duas vezes: ao entrar pela automação (fase
 * "Automação") e ao concluir o formulário (fase "Formulário"). A chave é o
 * `lead_id`: a segunda chamada atualiza a linha em vez de criar outra, e campos
 * vazios nunca apagam o que já está preenchido.
 *
 * Instalação: veja integrations/google-sheets/README.md
 */

var SHEET_NAME = "Leads";
// Versão do script. O npm run check mostra a publicada; mude ao alterar o código.
var VERSION = "1.0.1";

// Coluna da planilha -> campo enviado pelo sistema. A ordem define as colunas.
var COLUMNS = [
  ["lead_id", "lead_id"],
  ["Data", "data"],
  ["Fase", "fase"],
  ["Nome", "nome"],
  ["Empresa", "empresa"],
  ["Faturamento", "faturamento"],
  ["E-mail", "email"],
  ["IA", "ia"],
  ["WhatsApp", "whatsapp"],
  ["Instagram", "instagram"],
  ["Agendamento", "agendamento"],
  ["Origem", "origem"],
];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var payload = JSON.parse(e.postData.contents);
    var sheet = getSheet_();
    upsertLead_(sheet, payload);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Teste rápido: abrir a URL do web app no navegador deve mostrar {"ok":true,...}.
function doGet() {
  return json_({ ok: true, service: "comment-to-lead", version: VERSION, sheet: SHEET_NAME });
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function upsertLead_(sheet, payload) {
  if (!payload || !payload.lead_id) throw new Error("lead_id ausente");
  var width = COLUMNS.length;

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, width).setValues([COLUMNS.map(function (c) { return c[0]; })]);
  }
  // Texto puro nestas colunas: sem isso o Sheets converte IDs longos em notação
  // científica (e o upsert por lead_id deixa de casar) e tira o "+" do WhatsApp.
  ["lead_id", "WhatsApp", "Instagram"].forEach(function (name) {
    var col = COLUMNS.map(function (c) { return c[0]; }).indexOf(name) + 1;
    sheet.getRange(1, col, Math.max(sheet.getMaxRows(), 2), 1).setNumberFormat("@");
  });

  var last = sheet.getLastRow();
  var ids = last > 1 ? sheet.getRange(2, 1, last - 1, 1).getValues() : [];
  var rowIndex = -1;
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(payload.lead_id)) { rowIndex = i + 2; break; }
  }

  var existing = rowIndex > 0 ? sheet.getRange(rowIndex, 1, 1, width).getValues()[0] : [];
  var row = COLUMNS.map(function (c, idx) {
    var incoming = payload[c[1]];
    var has = incoming !== undefined && incoming !== null && String(incoming) !== "";
    if (has) return incoming;
    return existing[idx] !== undefined ? existing[idx] : "";
  });

  if (rowIndex > 0) {
    sheet.getRange(rowIndex, 1, 1, width).setValues([row]);
  } else {
    sheet.appendRow(row);
  }
}
