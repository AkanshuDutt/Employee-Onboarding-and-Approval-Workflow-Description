/**
 * 1) sendToApproversOnFormSubmit
 *    - Jab form submit hoga to 3 approvers ko mail jayega (short info only).
 */
function sendToApproversOnFormSubmit(e) {
  var named = e.namedValues || {};
  var employeeName = named['Employee Name'] ? named['Employee Name'][0] : '';
  var reportingHead = named['Reporting Head'] ? named['Reporting Head'][0] : '';

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Form Responses 1');
  var rowNum = sheet.getLastRow();
  var link = ss.getUrl() + '#gid=' + sheet.getSheetId() + '&range=' + rowNum + ':' + rowNum;

  var approvers = [
    'hr@dreamskyairways.com',
    'hr.ravi@dreamskyairways.com',
    'dreamskyairways@gmail.com'
  ];

  var subject = 'New Leave Request: ' + (employeeName || "Unknown Employee");

  var htmlBody = `
    <p><b>Employee:</b> ${employeeName || "N/A"}</p>
    <p><b>Reporting Head:</b> ${reportingHead || "N/A"}</p>
    <p style="color:#555;">This employee has applied for leave and is waiting for your approval.</p>
    <p><a href="${link}" style="background:#007bff;color:#fff;padding:8px 12px;
       text-decoration:none;border-radius:4px;">📄 View Leave Request</a></p>
    <br>
    <p style="font-size:12px;color:#999;">This is an automated notification from HR System.</p>
  `;

  MailApp.sendEmail({
    to: approvers.join(','),
    subject: subject,
    htmlBody: htmlBody
  });
}


/**
 * 2) onEditApproval
 *    - Jab "Manager Approval" cell change hoga to Employee + Reporting Head ko mail jayega.
 */
function onEditApproval(e) {
  var sh = e.range.getSheet();
  if (!sh || sh.getName() !== 'Form Responses 1') return;

  var row = e.range.getRow();
  if (row === 1) return; // skip header

  // Column numbers (based on your header order)
  var empName = sh.getRange(row, 2).getValue();
  var empEmail = sh.getRange(row, 3).getValue();
  var reportingHead = sh.getRange(row, 4).getValue();
  var reportingHeadEmail = sh.getRange(row, 5).getValue();
  var approvalCol = 11; 
  var statusCol = 12;   

  if (e.range.getColumn() !== approvalCol) return;

  var approvalValue = sh.getRange(row, approvalCol).getValue().toString().trim().toLowerCase();
  if (approvalValue !== 'approved' && approvalValue !== 'rejected') return;

  var already = sh.getRange(row, statusCol).getValue().toString().trim().toLowerCase();
  if (already === 'yes') return;

  var subject = 'Leave Request ' + (approvalValue === 'approved' ? 'APPROVED ✅' : 'REJECTED ❌');

  var htmlBody = `
    <p>Hi <b>${empName}</b>,</p>
    <p>Your leave request has been 
       <span style="color:${approvalValue === 'approved' ? 'green' : 'red'};font-weight:bold;">
       ${approvalValue.toUpperCase()}</span>.</p>
    <p><b>Reporting Head:</b> ${reportingHead || "N/A"}</p>
    <br>
    <p style="font-size:12px;color:#999;">Regards,<br>HR Department</p>
  `;

  var recipients = [];
  if (empEmail) recipients.push(empEmail);
  if (reportingHeadEmail) recipients.push(reportingHeadEmail);

  if (recipients.length) {
    MailApp.sendEmail({
      to: recipients.join(','),
      subject: subject,
      htmlBody: htmlBody
    });
    sh.getRange(row, statusCol).setValue('Yes');
  }
}
