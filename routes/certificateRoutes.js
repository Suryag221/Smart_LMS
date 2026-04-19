const express = require('express');
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

router.post('/generate-certificate', async (req, res) => {
  try {
    const { name, course, date } = req.body;

    const filePath = path.join(__dirname, '../public/certificateTemplate.html');
    let template = fs.readFileSync(filePath, 'utf8');

    // Replace placeholders
    template = template.replace('[Name]', name)
                       .replace('[Course Name]', course)
                       .replace('[Date]', date);

    const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();

    // Set viewport for landscape
    await page.setViewport({ width: 1200, height: 850, deviceScaleFactor: 2 });

    await page.setContent(template, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      landscape: true,
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });

    await browser.close();

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${name}_${course}_certificate.pdf"`,
    });
    res.send(pdfBuffer);
  } catch (error) {
    console.error(error);
    res.status(500).send('Certificate generation failed');
  }
});

module.exports = router;
