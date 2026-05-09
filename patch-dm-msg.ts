import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Add CheckCheck icon to imports
if (!content.includes('CheckCheck')) {
    content = content.replace('ArrowLeft,', 'ArrowLeft, CheckCheck,');
}

// 2. Fix hSend to initialize conversation document
const hSendOld = `    const convoId = [currentUser.uid, otherUserId].sort().join('_');
    
    await setDoc(doc(collection(db, 'conversations', convoId, 'messages')), {
       senderId: currentUser.uid,
       text,
       createdAt: Date.now()
    });
    
    setText('');`;
const hSendNew = `    const convoId = [currentUser.uid, otherUserId].sort().join('_');
    
    // Ensure conversation exists
    try {
      await setDoc(doc(db, 'conversations', convoId), {
         participants: [currentUser.uid, otherUserId].sort(),
         updatedAt: Date.now()
      }, { merge: true });
    } catch(e) { console.error('Convo init error', e); }

    await setDoc(doc(collection(db, 'conversations', convoId, 'messages')), {
       senderId: currentUser.uid,
       text,
       createdAt: Date.now()
    });
    
    setText('');`;

content = content.replace(hSendOld, hSendNew);

// 3. Fix image upload to also initialize conversation
const imgUploadOld = `         const convoId = [currentUser.uid, otherUserId].sort().join('_');
         await setDoc(doc(collection(db, 'conversations', convoId, 'messages')), {
            senderId: currentUser.uid,
            imageUrl: dataUrl,
            createdAt: Date.now()
         });`;
const imgUploadNew = `         const convoId = [currentUser.uid, otherUserId].sort().join('_');
         try {
           await setDoc(doc(db, 'conversations', convoId), {
              participants: [currentUser.uid, otherUserId].sort(),
              updatedAt: Date.now()
           }, { merge: true });
         } catch(e) { console.error('Convo init error', e); }
         await setDoc(doc(collection(db, 'conversations', convoId, 'messages')), {
            senderId: currentUser.uid,
            imageUrl: dataUrl,
            createdAt: Date.now()
         });`;

content = content.replace(imgUploadOld, imgUploadNew);

// 4. Add CheckCheck to messages
const msgRenderOld = `              <div key={m.id} className={cn("max-w-[75%] rounded-[24px] p-3 px-4 text-[15px] font-medium shadow-sm leading-relaxed", isMe ? "bg-[#007aff] text-white self-end rounded-br-md" : "bg-black/5 dark:bg-white/10 text-[#1d1d1f] dark:text-[#f5f5f7] self-start rounded-bl-md")}>
                 {m.imageUrl ? (
                    <img src={m.imageUrl} alt="attachment" className="rounded-xl w-full h-auto" />
                 ) : (
                    <div className="break-words">{m.text}</div>
                 )}
                 {isLast && <div ref={bottomRef} />}
              </div>`;
const msgRenderNew = `              <div key={m.id} className={cn("max-w-[75%] rounded-[24px] p-3 px-4 text-[15px] font-medium shadow-sm leading-relaxed", isMe ? "bg-[#007aff] text-white self-end rounded-br-md" : "bg-black/5 dark:bg-white/10 text-[#1d1d1f] dark:text-[#f5f5f7] self-start rounded-bl-md")}>
                 {m.imageUrl ? (
                    <img src={m.imageUrl} alt="attachment" className="rounded-xl w-full h-auto" />
                 ) : (
                    <div className="break-words flex items-end gap-1">
                      <span>{m.text}</span>
                      {isMe && <CheckCheck className="w-3 h-3 text-white/70 mb-0.5 shrink-0" />}
                    </div>
                 )}
                 {isLast && <div ref={bottomRef} />}
              </div>`;

content = content.replace(msgRenderOld, msgRenderNew);

// 5. WhatsApp & Line URL fallback for "Share App"
const shareOld = `                   <button 
                     onClick={() => {
                        setShowMenu(false);
                        const link = "https://ais-pre-d44gybgksgdz4p7h6uegqr-386528757659.asia-east1.run.app";
                        navigator.clipboard.writeText(link).then(() => alert('Link copied to clipboard!'));
                     }}
                     className="flex items-center gap-3 px-3 py-3 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors text-left w-full"
                   >
                     <Share2 strokeWidth={1.5} className="w-5 h-5 opacity-70" />
                     <span className="font-bold tracking-tight text-sm">Share App</span>
                   </button>`;

const shareNew = `                   <button 
                     onClick={() => {
                        setShowMenu(false);
                        const link = "https://ais-pre-d44gybgksgdz4p7h6uegqr-386528757659.asia-east1.run.app";
                        if (navigator.share) {
                          navigator.share({ title: 'Vocab App', text: '一緒に英語の勉強しよう！', url: link }).catch(() => {});
                        } else {
                          // Fallback to explicit choices if web share not available (though less common on modern mobile)
                          const msg = encodeURIComponent("一緒に英語の勉強しよう！ " + link);
                          const wnd = window.open('about:blank', '_blank');
                          if (wnd) {
                             wnd.document.write(\`<div style="font-family:sans-serif;padding:20px;">
                               <h2>Share App via:</h2>
                               <a href="https://line.me/R/msg/text/?\${msg}" style="display:block;padding:10px;background:#06C755;color:white;text-decoration:none;border-radius:8px;margin-bottom:10px;">LINE</a>
                               <a href="https://wa.me/?text=\${msg}" style="display:block;padding:10px;background:#25D366;color:white;text-decoration:none;border-radius:8px;margin-bottom:10px;">WhatsApp</a>
                               <button onclick="navigator.clipboard.writeText('\${link}');alert('Copied!')" style="display:block;padding:10px;width:100%;text-align:left;background:#eee;border:none;border-radius:8px;">Copy Link</button>
                             </div>\`);
                          }
                        }
                     }}
                     className="flex items-center gap-3 px-3 py-3 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors text-left w-full"
                   >
                     <Share2 strokeWidth={1.5} className="w-5 h-5 opacity-70" />
                     <span className="font-bold tracking-tight text-sm">Share App</span>
                   </button>`;

content = content.replace(shareOld, shareNew);

fs.writeFileSync('src/App.tsx', content);

