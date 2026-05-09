import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

const loginStart = content.indexOf('<div className="max-w-md w-full apple-glass border border-white/20');
const loginEnd = content.indexOf('</div>\n        </div>\n      </div>\n    );\n  }\n', loginStart);

if (loginStart !== -1 && loginEnd !== -1) {
  const newLogin = `<div className="max-w-md w-full apple-glass border border-white/20 dark:border-white/5 rounded-[40px] p-10 text-center space-y-10 relative z-10 shadow-[0_8px_32px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.4)] animate-in fade-in slide-in-from-bottom-8 duration-300">
          <figure className="h-32 flex items-center justify-center pointer-events-none select-none" style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}>
            <img src="/logo.png" alt="nil note logo" className="h-full w-auto object-contain invert dark:invert-0 pointer-events-none select-none drop-shadow-sm" style={{ WebkitTouchCallout: 'none' }} />
          </figure>
          <div className="space-y-3">
             <h1 className="text-4xl font-bold tracking-tight lowercase">nil note</h1>
             <p className="text-[#1d1d1f]/60 dark:text-[#f5f5f7]/60 font-medium text-[15px]">Build notebook. Compete globally.</p>
          </div>
          <button
            onClick={login}
            className="w-full h-14 flex items-center justify-center gap-3 apple-glass hover:opacity-80 text-[#1d1d1f] dark:text-[#f5f5f7] font-semibold text-[17px] hover:scale-[0.98] active:scale-95 transition-all rounded-[20px] shadow-sm"
          >
            <LogIn strokeWidth={1.25} className="w-5 h-5" />
            Continue
          </button>
        </div>`;
        
  content = content.substring(0, loginStart) + newLogin + content.substring(loginEnd);
}

fs.writeFileSync('src/App.tsx', content);
