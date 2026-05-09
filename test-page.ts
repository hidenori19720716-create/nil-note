import puppeteer, { Browser } from 'puppeteer';

(async () => {
    let browser: Browser | null = null;
    try {
        browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
        const page = await browser.newPage();
        
        page.on('console', msg => console.log('PAGE LOG:', msg.text()));
        page.on('pageerror', err => console.log('PAGE ERROR:', err.toString()));
        
        console.log('Navigating...');
        await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
        
        // Wait a few seconds
        await new Promise(r => setTimeout(r, 5000));
        
        console.log('Done.');
    } catch (e) {
        console.error(e);
    } finally {
        if (browser) await browser.close();
    }
})();
