const { execSync } = require('child_process');
const path = '<REPO_ROOT>\\research\\review\\_gate3_verify.js';
const output = execSync(`node "${path}"`, { encoding: 'utf8' });
console.log(output);
const reportPath = '<REPO_ROOT>\\research\\review\\_gate3_verify_report.txt';
require('fs').writeFileSync(reportPath, output);
console.log('Report saved to', reportPath);