const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src', 'pages');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  content = content.replace(/layoutId\s*=\s*['"]sidebar['"]/g, '');
  content = content.replace(/layoutId\s*=\s*['"]title['"]/g, '');
  content = content.replace(/layoutId\s*=\s*['"]navbar['"]/g, '');
  fs.writeFileSync(filePath, content);
});

console.log('Fixed layoutId in all pages');
