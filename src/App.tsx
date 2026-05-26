// @ts-nocheck
import React, { useState, useEffect } from 'react';

// --- Khởi tạo Tailwind trực tiếp qua CDN ---
const injectTailwind = () => {
  if (!document.getElementById('tailwind-cdn')) {
    const script = document.createElement('script');
    script.id = 'tailwind-cdn';
    script.src = 'https://cdn.tailwindcss.com';
    document.head.appendChild(script);
  }
};

// --- Dữ liệu Từ vựng & Hình ảnh (SVGs) ---
const VOCABULARY = [
  {
    id: 'knight',
    word: 'Knight',
    meaning: 'Hiệp sĩ',
    color: 'bg-slate-200 border-slate-400',
    icon: (
      <img 
        src="https://images.unsplash.com/photo-1599839619722-39751411ea63?auto=format&fit=crop&w=250&q=80" 
        alt="" 
        className="w-full h-full object-cover rounded-2xl shadow-sm border-2 border-slate-200"
        onError={(e) => { e.target.src = 'https://placehold.co/200x200/e2e8f0/475569?text=Knight' }}
      />
    )
  },
  {
    id: 'horse',
    word: 'Horse',
    meaning: 'Con ngựa',
    color: 'bg-amber-100 border-amber-400',
    icon: (
      <img 
        src="https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=250&q=80" 
        alt="" 
        className="w-full h-full object-cover rounded-2xl shadow-sm border-2 border-amber-200"
        onError={(e) => { e.target.src = 'https://placehold.co/200x200/fef3c7/b45309?text=Horse' }}
      />
    )
  },
  {
    id: 'castle',
    word: 'Castle',
    meaning: 'Lâu đài',
    color: 'bg-sky-100 border-sky-400',
    icon: (
      <img 
        src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=250&q=80" 
        alt="" 
        className="w-full h-full object-cover rounded-2xl shadow-sm border-2 border-sky-200"
        onError={(e) => { e.target.src = 'https://placehold.co/200x200/e0f2fe/0369a1?text=Castle' }}
      />
    )
  },
  {
    id: 'cup',
    word: 'Cup',
    meaning: 'Cúp vàng',
    color: 'bg-yellow-100 border-yellow-400',
    icon: (
      <img 
        src="https://images.unsplash.com/photo-1578269174936-2709b6aeb913?auto=format&fit=crop&w=250&q=80" 
        alt="" 
        className="w-full h-full object-cover rounded-2xl shadow-sm border-2 border-yellow-200"
        onError={(e) => { e.target.src = 'https://placehold.co/200x200/fef9c3/a16207?text=Cup' }}
      />
    )
  },
  {
    id: 'tent',
    word: 'Tent',
    meaning: 'Cái lều',
    color: 'bg-rose-100 border-rose-400',
    icon: (
      <img 
        src="https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=250&q=80" 
        alt="" 
        className="w-full h-full object-cover rounded-2xl shadow-sm border-2 border-rose-200"
        onError={(e) => { e.target.src = 'https://placehold.co/200x200/ffe4e6/be123c?text=Tent' }}
      />
    )
  }
];

// --- Component Chính ---
export default function App() {
  const [isTailwindLoaded, setIsTailwindLoaded] = useState(false);
  const [items, setItems] = useState([]);
  const [shuffledWords, setShuffledWords] = useState([]);
  const [draggedWordId, setDraggedWordId] = useState(null);
  const [selectedWordId, setSelectedWordId] = useState(null);
  const [errorZoneId, setErrorZoneId] = useState(null);
  const [isGameOver, setIsGameOver] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [availableVoices, setAvailableVoices] = useState([]);

  useEffect(() => {
    // Gọi Tailwind CDN
    injectTailwind();
    const timer = setTimeout(() => setIsTailwindLoaded(true), 200);

    initGame();
    
    // Tải danh sách giọng đọc của hệ thống thiết bị để chọn giọng Nữ
    const loadVoices = () => {
      if (window.speechSynthesis) {
        setAvailableVoices(window.speechSynthesis.getVoices());
      }
    };
    loadVoices();
    // Bắt sự kiện khi danh sách giọng đọc được tải xong
    if (window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => clearTimeout(timer);
  }, []);

  const initGame = () => {
    const initialItems = VOCABULARY.map(item => ({ ...item, matched: false }));
    setItems(initialItems);
    const words = [...VOCABULARY].sort(() => Math.random() - 0.5);
    setShuffledWords(words);
    setIsGameOver(false);
    setSelectedWordId(null);
    setDraggedWordId(null);
  };

  // --- Chức năng TTS ---
  const playWordAudio = (text) => {
    if (!window.speechSynthesis) {
      showToast("Trình duyệt không hỗ trợ phát âm.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1.0; 

    const femaleVoice = availableVoices.find(v => 
      v.lang.startsWith('en') && 
      (/female/i.test(v.name) || /samantha/i.test(v.name) || /zira/i.test(v.name) || /victoria/i.test(v.name) || /karen/i.test(v.name) || /Google US English/i.test(v.name))
    );

    if (femaleVoice) {
        utterance.voice = femaleVoice;
    }

    window.speechSynthesis.speak(utterance);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  // --- Logic Xử Lý Ghép Nối ---
  const handleMatchAttempt = (targetId, wordId) => {
    if (targetId === wordId) {
      setItems(prev => prev.map(item => item.id === targetId ? { ...item, matched: true } : item));
      setSelectedWordId(null);
      setDraggedWordId(null);
      playWordAudio(VOCABULARY.find(v => v.id === wordId).word);
      
      setTimeout(() => {
        setItems(currentItems => {
          if (currentItems.every(item => item.matched)) {
            setIsGameOver(true);
            playWordAudio("Amazing job! You matched all the words!");
          }
          return currentItems;
        });
      }, 500);

    } else {
      setErrorZoneId(targetId);
      setTimeout(() => setErrorZoneId(null), 500);
      setSelectedWordId(null);
    }
  };

  const onDragStart = (e, id) => {
    setDraggedWordId(id);
    setSelectedWordId(id); 
    e.dataTransfer.setData("wordId", id);
    e.target.style.opacity = "0.5";
  };

  const onDragEnd = (e) => {
    e.target.style.opacity = "1";
    setDraggedWordId(null);
  };

  const onDragOver = (e) => {
    e.preventDefault(); 
  };

  const onDrop = (e, targetId) => {
    e.preventDefault();
    const wordId = e.dataTransfer.getData("wordId");
    if (wordId) {
      handleMatchAttempt(targetId, wordId);
    }
  };

  const handleWordClick = (id) => {
    if (items.find(i => i.id === id)?.matched) return;
    
    if (selectedWordId === id) {
      setSelectedWordId(null); 
    } else {
      setSelectedWordId(id); 
      playWordAudio(VOCABULARY.find(v => v.id === id).word); 
    }
  };

  const handleZoneClick = (targetId) => {
    if (selectedWordId && !items.find(i => i.id === targetId).matched) {
      handleMatchAttempt(targetId, selectedWordId);
    }
  };

  if (!isTailwindLoaded) {
    return <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>Đang tải giao diện...</div>;
  }

  return (
    <div className="min-h-screen bg-sky-50 p-4 md:p-8 font-sans flex flex-col items-center pb-32 md:pb-8">
      
      {toastMessage && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-slate-800 text-white px-4 py-2 rounded-full text-sm shadow-xl transition-opacity">
          {toastMessage}
        </div>
      )}

      {/* Tiêu đề */}
      <div className="w-full max-w-5xl flex justify-between items-center mb-6 md:mb-8 bg-white p-4 rounded-2xl shadow-sm border-2 border-sky-100">
        <div>
          <h1 className="text-xl md:text-3xl font-bold text-sky-800 tracking-tight">Kéo & Ghép Từ</h1>
          <p className="text-sm md:text-base text-sky-600 font-medium">Kéo thả (hoặc chạm) từ tiếng Anh vào đúng hình ảnh & nghĩa!</p>
        </div>
        <div className="text-right">
          <div className="text-xs md:text-sm text-slate-500 font-bold uppercase tracking-wider">Tiến trình</div>
          <div className="text-xl md:text-2xl font-black text-green-500">
            {items.filter(i => i.matched).length} / {items.length}
          </div>
        </div>
      </div>

      {isGameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-sm animate-in fade-in duration-500">
          <div className="text-center p-8 bg-white rounded-3xl shadow-2xl border-4 border-yellow-400 transform transition-all scale-100 bounce-in">
            <div className="text-6xl mb-4">🏆</div>
            <h2 className="text-4xl font-black text-yellow-500 mb-2">Tuyệt Vời!</h2>
            <p className="text-xl text-slate-600 mb-8 font-medium">Bé đã hoàn thành xuất sắc!</p>
            <button 
              onClick={initGame}
              className="px-8 py-4 bg-green-500 hover:bg-green-400 text-white text-xl font-bold rounded-2xl shadow-[0_6px_0_#16a34a] hover:shadow-[0_4px_0_#16a34a] hover:translate-y-[2px] transition-all"
            >
              Chơi lại ngay 🔄
            </button>
          </div>
        </div>
      )}

      {/* BỐ CỤC 2 CỘT */}
      <div className="w-full max-w-5xl flex flex-col md:flex-row gap-6 md:gap-8">
        
        {/* CỘT 1: Vùng Hình ảnh & Nghĩa (Drop Zones) */}
        <div className="flex-1 flex flex-col gap-4 z-10">
          {items.map((item) => (
            <div 
              key={`zone-${item.id}`}
              onClick={() => handleZoneClick(item.id)}
              onDragOver={onDragOver}
              onDrop={(e) => onDrop(e, item.id)}
              className={`
                flex items-center p-3 md:p-5 gap-3 md:gap-4 rounded-2xl md:rounded-3xl border-4 transition-all duration-300
                ${item.matched ? 'bg-green-50 border-green-400 shadow-md' : 'bg-white border-slate-200 border-dashed hover:border-sky-400'}
                ${errorZoneId === item.id ? 'animate-[shake_0.5s_ease-in-out] border-red-400 bg-red-50' : ''}
                ${selectedWordId && !item.matched ? 'cursor-pointer hover:bg-sky-50 shadow-[0_0_15px_rgba(56,189,248,0.3)]' : ''}
              `}
            >
              {/* Hình ảnh (Icon 3D style) */}
              <div className={`w-20 h-20 md:w-28 md:h-28 flex-shrink-0 transition-transform ${item.matched ? 'scale-110 drop-shadow-xl' : 'drop-shadow-md'}`}>
                {item.icon}
              </div>
              
              {/* Nghĩa Tiếng Việt */}
              <div className="flex-1">
                <div className={`font-bold text-lg md:text-2xl ${item.matched ? 'text-green-700' : 'text-slate-700'}`}>
                  {item.meaning}
                </div>
              </div>
              
              {/* Vị trí đặt chữ Tiếng Anh (Slot) */}
              <div className={`
                w-28 h-12 md:w-40 md:h-16 rounded-xl md:rounded-2xl flex items-center justify-center overflow-hidden flex-shrink-0 border-2
                ${item.matched ? 'bg-green-500 border-green-500' : 'bg-slate-100 border-slate-200 border-dashed'}
              `}>
                {item.matched ? (
                  <div className="w-full h-full text-white font-black text-xl md:text-2xl flex items-center justify-center shadow-inner animate-[pop_0.3s_ease-out]">
                    {item.word}
                  </div>
                ) : (
                  <span className="text-slate-400 font-medium text-xs md:text-sm text-center px-1">
                    {selectedWordId ? 'Chạm để thả' : 'Kéo chữ vào đây'}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* CỘT 2: Kho Từ Vựng (Draggable Items) */}
        <div className="w-full md:w-[350px] flex-shrink-0 z-30 fixed bottom-0 left-0 right-0 md:relative md:bottom-auto">
          <div className="bg-white/95 backdrop-blur-md md:bg-white p-4 md:p-6 shadow-[0_-10px_30px_rgba(0,0,0,0.1)] md:shadow-sm border-t-2 md:border-2 border-slate-200 md:rounded-3xl md:sticky md:top-8">
            <h3 className="hidden md:block text-center font-bold text-slate-400 mb-6 uppercase tracking-widest text-sm">Kho Từ Vựng (Tiếng Anh)</h3>
            
            {/* Thanh cuộn ngang cho Mobile, Cột dọc cho PC */}
            <div className="flex md:flex-col overflow-x-auto md:overflow-visible gap-3 md:gap-4 pb-2 md:pb-0 px-2 md:px-0 snap-x">
              {shuffledWords.map((vocab) => {
                const isMatched = items.find(i => i.id === vocab.id)?.matched;
                const isSelected = selectedWordId === vocab.id;

                if (isMatched) {
                  return (
                    <div key={`word-${vocab.id}`} className="flex-shrink-0 w-[140px] md:w-full px-4 py-3 md:py-4 bg-slate-50 border-2 border-slate-200 text-slate-300 rounded-xl font-bold text-lg md:text-xl opacity-50 cursor-not-allowed text-center snap-center">
                      {vocab.word}
                    </div>
                  );
                }

                return (
                  <div
                    key={`word-${vocab.id}`}
                    draggable={true}
                    onDragStart={(e) => onDragStart(e, vocab.id)}
                    onDragEnd={onDragEnd}
                    onClick={() => handleWordClick(vocab.id)}
                    className={`
                      flex-shrink-0 w-[140px] md:w-full px-4 py-3 md:py-4 rounded-xl font-bold text-lg md:text-xl cursor-grab active:cursor-grabbing transition-all select-none text-center snap-center
                      ${vocab.color} border-b-4
                      ${isSelected 
                        ? 'ring-4 ring-sky-400 ring-offset-2 scale-105 shadow-xl -translate-y-1 md:-translate-y-2' 
                        : 'hover:-translate-y-1 hover:shadow-md'}
                    `}
                  >
                    {vocab.word}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px) rotate(-2deg); }
          50% { transform: translateX(8px) rotate(2deg); }
          75% { transform: translateX(-8px) rotate(-2deg); }
        }
        @keyframes pop {
          0% { transform: scale(0.5); opacity: 0; }
          70% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
        .bounce-in {
          animation: pop 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
        }
        ::-webkit-scrollbar {
          height: 6px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background-color: rgba(203, 213, 225, 0.5);
          border-radius: 10px;
        }
      `}} />
    </div>
  );
}