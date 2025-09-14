
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { spawn } = require('child_process');

const app = express();
app.use(cors());
const upload = multer(); // Store files in memory

app.post('/analyze', upload.array('photos'), (req, res) => {
  // Convert uploaded files to base64 and send to Python via stdin
  const images = req.files.map(f => f.buffer.toString('base64'));
  const python = spawn('python', ['app.py'], { stdio: ['pipe', 'pipe', 'pipe'] });

  python.stdin.write(JSON.stringify(images));
  python.stdin.end();

  let output = '';
  python.stdout.on('data', (data) => { output += data.toString(); });
  python.stderr.on('data', (data) => { console.error(data.toString()); });

  python.on('close', (code) => {
    // Берём последнюю непустую строку из вывода
    const lines = output.trim().split('\n').filter(l => l.trim());
    const condition = lines.length ? lines[lines.length - 1] : '';
    res.json({ condition });
  });
});

app.listen(3001, () => console.log('Node.js backend started on port 3001'));
