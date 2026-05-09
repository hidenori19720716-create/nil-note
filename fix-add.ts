import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

const startRegex = /return \(\s*<div className="max-w\-2xl mx\-auto w\-full space\-y\-8 animate\-in/g;
const match = startRegex.exec(content);
if (!match) {
    console.error("Could not find AddWord return");
    process.exit(1);
}

const beforeReturn = content.substring(0, match.index);
const afterReturnSearch = content.substring(match.index);

const endStr = `\n// ----------------------\n// Global Feed Component`;
const endIdx = afterReturnSearch.indexOf(endStr);
if (endIdx === -1) {
    console.error("Could not find end of AddWord");
    process.exit(1);
}

const restOfFile = afterReturnSearch.substring(endIdx);

const newReturn = `  return (
    <div className="max-w-xl mx-auto w-full pt-4 sm:pt-6 animate-in fade-in zoom-in-98 duration-500 font-sans px-2 sm:px-0">
      <div className="text-center mb-6 hidden sm:block">
        <h2 className="text-3xl font-bold tracking-tight text-black dark:text-white">New Entry</h2>
        <p className="opacity-40 font-semibold text-[10px] tracking-widest uppercase mt-2">// EXPAND_KNOWLEDGE</p>
      </div>

      <div className="apple-glass rounded-t-[32px] rounded-b-[40px] sm:rounded-[32px] p-4 sm:p-6 shadow-2xl relative overflow-visible border border-black/5 dark:border-white/5 pb-8 sm:pb-6">
        
        {/* Search Bar equivalent */}
        <div className="bg-black/5 dark:bg-white/10 rounded-[28px] p-1.5 flex items-center relative shadow-inner">
           <input
             type="text"
             placeholder="Type a word or phrase..."
             value={word}
             onChange={(e) => setWord(e.target.value)}
             onKeyDown={(e) => { if (e.key === 'Enter') handleGenerate(); }}
             className="flex-1 bg-transparent px-5 py-4 outline-none text-xl sm:text-2xl font-bold placeholder-black/20 dark:placeholder-white/20 text-black dark:text-white"
           />
           <button 
             onClick={handleGenerate}
             disabled={!word || isGenerating}
             className="bg-[#007aff] hover:bg-[#0071e3] text-white p-4 rounded-[24px] transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-30 disabled:scale-100 flex items-center justify-center shadow-lg"
           >
             {isGenerating ? <RefreshCw strokeWidth={2.5} className="w-6 h-6 animate-spin" /> : <Sparkles strokeWidth={2.5} className="w-6 h-6" />}
           </button>
        </div>

        {globalLookHit && (
           <div className="mt-4 px-4 text-center text-[#007aff] font-bold text-xs flex items-center justify-center gap-1.5">
              <Globe strokeWidth={2} className="w-4 h-4" />
              Identified by {globalLookHit}
           </div>
        )}

        {/* Results Area */}
        {generatedExamples && (
          <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
            
            <div className="bg-black/5 dark:bg-white/10 rounded-3xl p-5 sm:p-6 mb-4">
              <label className="block text-[10px] text-black/40 dark:text-white/40 font-bold tracking-widest uppercase mb-3">Translation / Meaning</label>
              <textarea
                 value={meaning}
                 onChange={e => setMeaning(e.target.value)}
                 className="w-full bg-transparent outline-none text-xl sm:text-2xl font-bold resize-none leading-snug text-black dark:text-white"
                 rows={2}
                 placeholder="Enter meaning..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="apple-glass rounded-3xl p-5 shadow-sm border border-black/5 dark:border-white/5 flex flex-col justify-center">
                <label className="block text-[10px] text-black/40 dark:text-white/40 font-bold tracking-widest uppercase mb-2">Level</label>
                <div className="text-3xl font-bold text-black dark:text-white">{generatedExamples.difficulty}</div>
              </div>

              <div className="apple-glass rounded-3xl p-5 shadow-sm border border-black/5 dark:border-white/5 flex flex-col justify-center">
                <label className="block text-[10px] text-black/40 dark:text-white/40 font-bold tracking-widest uppercase mb-2">Source Data</label>
                <div className="relative">
                  <select 
                    value={selectedDefinitionSource}
                    onChange={(e) => setSelectedDefinitionSource(e.target.value as any)}
                    className="w-full bg-black/5 dark:bg-white/10 rounded-xl p-3 outline-none text-sm font-semibold text-black dark:text-white appearance-none cursor-pointer pr-8"
                  >
                    <option className="text-black" value="cambridge" disabled={!generatedExamples.definitions.cambridge}>Cambridge</option>
                    <option className="text-black" value="oxford" disabled={!generatedExamples.definitions.oxford}>Oxford</option>
                    <option className="text-black" value="merriamWebster" disabled={!generatedExamples.definitions.merriamWebster}>Merriam-Webster</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">▼</div>
                </div>
              </div>
            </div>

            {/* Dictionary Source Preview */}
            <div className="apple-glass rounded-3xl p-6 italic text-sm font-medium border border-black/5 dark:border-white/5 relative shadow-sm text-black/80 dark:text-white/80">
              <div className="absolute -top-3 left-6 bg-[#1d1d1f] dark:bg-white text-white dark:text-black text-[9px] font-bold tracking-widest px-2 py-0.5 rounded shadow-sm uppercase">Definition</div>
              "{generatedExamples.definitions[selectedDefinitionSource]}"
            </div>

            {/* Example Sentences */}
            <div className="space-y-3 pt-2">
              <label className="block text-[10px] text-black/40 dark:text-white/40 font-bold tracking-widest uppercase mb-2 px-2">Example Sentences</label>
              {generatedExamples.examples.map((ex, i) => (
                <div 
                  key={i}
                  onClick={() => {
                    const newSet = new Set(selectedIndices);
                    if (newSet.has(i)) newSet.delete(i);
                    else newSet.add(i);
                    setSelectedIndices(newSet);
                  }}
                  className={cn(
                    "p-5 rounded-[28px] cursor-pointer transition-all border-2",
                    selectedIndices.has(i) 
                      ? "bg-emerald-500/10 border-emerald-500" 
                      : "apple-glass border-transparent hover:border-black/10 dark:hover:border-white/10"
                  )}
                >
                  <div className="flex items-start gap-4">
                     <div className={cn("w-6 h-6 rounded-full shrink-0 flex items-center justify-center border-2 transition-colors mt-0.5", selectedIndices.has(i) ? "border-emerald-500 bg-emerald-500 text-white" : "border-black/20 dark:border-white/20 text-transparent")}>
                        <Check strokeWidth={3} className="w-3 h-3" />
                     </div>
                     <div className="space-y-1">
                        <p className="font-bold text-[15px] leading-snug text-black dark:text-white">{ex.english}</p>
                        <p className="font-semibold text-xs opacity-60 text-black dark:text-white">{ex.japanese}</p>
                     </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Bar */}
            <div className="pt-2 sticky bottom-4 z-10 w-full animate-in slide-in-from-bottom-8">
              <button 
                onClick={handleSave}
                disabled={!meaning || selectedIndices.size === 0}
                className="w-full py-5 bg-[#007aff] hover:bg-[#0071e3] text-white rounded-[24px] font-bold text-lg shadow-[0_8px_32px_rgba(0,122,255,0.4)] hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
              >
                 <ArrowRight strokeWidth={2.5} className="w-5 h-5" />
                 Save Entry
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}`;

fs.writeFileSync('src/App.tsx', beforeReturn + newReturn + restOfFile);
console.log('Done rewriting AddWord');
