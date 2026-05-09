import { execSync } from 'child_process';
import fs from 'fs';

try {
    const original = execSync('git show HEAD:src/App.tsx').toString();
    fs.writeFileSync('origin_app.tsx', original);
} catch (e) {
    console.error(e);
}
