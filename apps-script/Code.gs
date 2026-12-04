/**
 * 11C Testes — recebe os resultados dos testes e grava-os nesta Google Sheet.
 * Instalar: Extensões → Apps Script → colar este código → Implementar → Nova implementação
 * → Tipo: Aplicação Web → Executar como: Eu → Quem tem acesso: Qualquer pessoa.
 */
const SHEET_NAME = 'Resultados';
const HEADERS = ['Data', 'Disciplina', 'Teste', 'Unidades', 'Pontos', 'Máximo', '%',
  'Certas', 'Perguntas', 'Tempo', 'Erros', 'Perguntas erradas', 'ID'];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME, 0);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#2b4f96').setFontColor('#ffffff');
    sh.setColumnWidth(12, 500);
    sh.hideColumns(HEADERS.length); // ID (para evitar duplicados)
  }
  return sh;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d || typeof d.score !== 'number' || !d.test) return out_({ ok: false, error: 'bad payload' });
    const sh = getSheet_();
    const last = sh.getLastRow();
    if (d.id && last > 1) {
      const ids = sh.getRange(2, HEADERS.length, last - 1, 1).getValues().flat();
      if (ids.indexOf(d.id) !== -1) return out_({ ok: true, duplicate: true });
    }
    const wrong = Array.isArray(d.wrong) ? d.wrong : [];
    sh.appendRow([
      String(d.date || new Date()), d.subject || '', d.test, String(d.units || ''),
      d.score, d.max, (d.pct || 0) / 100, d.correct, d.total, d.time || '',
      wrong.length, wrong.join('\n'), d.id || ''
    ]);
    sh.getRange(sh.getLastRow(), 7).setNumberFormat('0%');
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return out_({ ok: true, service: '11C Testes' });
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
