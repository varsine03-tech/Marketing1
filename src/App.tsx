import { useState, useEffect, useRef } from 'react';
import { 
  SLIDES, LESSONS, QUIZ_QUESTIONS, COURSE_TITLE 
} from './data/courseData';
import { 
  DemandSupplySandbox, 
  MoneyCompareWidget, 
  EntrepreneurshipMatrix, 
  StrategyStrategicSandbox, 
  TaxCalculatorWidget, 
  FinanceRiskSimulator 
} from './components/InteractiveWidgets';
import { 
  BookOpen, ChevronLeft, ChevronRight, Play, Pause, 
  Search, Bookmark, BookmarkCheck, Printer, HelpCircle, 
  Menu, X, Sparkles, AlertCircle, Share2, GraduationCap, 
  CheckCircle2, Table, LayoutList, Eye, ArrowRight, Award,
  Volume2, Download, Cloud, FileText
} from 'lucide-react';

export function resolveAssetPath(path: string | undefined): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  const cleanPath = path.startsWith('/') ? path.substring(1) : path;
  const base = import.meta.env.BASE_URL || '/';
  return base.endsWith('/') ? `${base}${cleanPath}` : `${base}/${cleanPath}`;
}

export default function App() {
  // Navigation & View mode states
  const [currentView, setCurrentView] = useState<'slides' | 'document' | 'quiz'>('slides');
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  
  // Autoplay states
  const [isAutoplayActive, setIsAutoplayActive] = useState<boolean>(false);
  const autoplayTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [autoplayProgress, setAutoplayProgress] = useState<number>(0);

  // UI state
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [selectedSearchCategory, setSelectedSearchCategory] = useState<string>('all');
  const [shareFeedback, setShareFeedback] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);

  // Quiz states
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [activeQuizIndex, setActiveQuizIndex] = useState<number>(0);

  // Text Selection & Audio Read Aloud
  const [currentSpeech, setCurrentSpeech] = useState<SpeechSynthesisUtterance | null>(null);
  const [isPlayingSpeech, setIsPlayingSpeech] = useState<boolean>(false);

  const currentSlide = SLIDES[currentSlideIndex];

  // Load bookmarks from local storage on startup
  useEffect(() => {
    const saved = localStorage.getItem('econ_slides_bookmarks');
    if (saved) {
      try {
        setBookmarks(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Sync bookmarks
  const toggleBookmark = (slideId: string) => {
    let updated: string[];
    if (bookmarks.includes(slideId)) {
      updated = bookmarks.filter(id => id !== slideId);
    } else {
      updated = [...bookmarks, slideId];
    }
    setBookmarks(updated);
    localStorage.setItem('econ_slides_bookmarks', JSON.stringify(updated));
  };

  // Autoplay Timer Logic
  useEffect(() => {
    if (isAutoplayActive) {
      setAutoplayProgress(0);
      const intervalMs = 100;
      const durationMs = 8000;
      let elapsed = 0;

      autoplayTimerRef.current = setInterval(() => {
        elapsed += intervalMs;
        setAutoplayProgress(Math.min(100, (elapsed / durationMs) * 100));

        if (elapsed >= durationMs) {
          elapsed = 0;
          setCurrentSlideIndex((prev) => (prev + 1) % SLIDES.length);
        }
      }, intervalMs);
    } else {
      if (autoplayTimerRef.current) {
        clearInterval(autoplayTimerRef.current);
      }
      setAutoplayProgress(0);
    }

    return () => {
      if (autoplayTimerRef.current) {
        clearInterval(autoplayTimerRef.current);
      }
    };
  }, [isAutoplayActive, currentSlideIndex]);

  // Handle Search filtering
  const filteredSlides = SLIDES.filter(slide => {
    const textCombo = (slide.slideTitle + ' ' + slide.sectionSubtitle + ' ' + slide.exactText.join(' ')).toLowerCase();
    const matchesSearch = textCombo.includes(searchQuery.toLowerCase());
    
    if (selectedSearchCategory === 'all') return matchesSearch;
    if (selectedSearchCategory === 'bookmarks') return matchesSearch && bookmarks.includes(slide.id);
    return matchesSearch && slide.lessonId === selectedSearchCategory;
  });

  // Handle slide click in search/index list
  const selectSlide = (index: number) => {
    // find correct index in absolute SLIDES array
    const realIndex = SLIDES.findIndex(s => s.id === filteredSlides[index].id);
    if (realIndex !== -1) {
      setCurrentSlideIndex(realIndex);
      setCurrentView('slides');
      setIsAutoplayActive(false);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (currentView !== 'slides') return;
      if (e.key === 'ArrowLeft') {
        setCurrentSlideIndex((prev) => (prev > 0 ? prev - 1 : SLIDES.length - 1));
        setIsAutoplayActive(false);
      } else if (e.key === 'ArrowRight') {
        setCurrentSlideIndex((prev) => (prev < SLIDES.length - 1 ? prev + 1 : 0));
        setIsAutoplayActive(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentView]);

  // Read Aloud Speech Synthesis
  const handleReadAloud = (textArray: string[]) => {
    if ('speechSynthesis' in window) {
      if (isPlayingSpeech) {
        window.speechSynthesis.cancel();
        setIsPlayingSpeech(false);
        return;
      }

      const fullText = textArray.join(' ');
      const utterance = new SpeechSynthesisUtterance(fullText);
      
      // Attempt to identify Armenian lang support or fallback
      utterance.lang = 'hy-AM'; 
      utterance.rate = 0.95;

      utterance.onend = () => {
        setIsPlayingSpeech(false);
      };
      
      utterance.onerror = () => {
        setIsPlayingSpeech(false);
      };

      setCurrentSpeech(utterance);
      setIsPlayingSpeech(true);
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Ձեր բրաուզերը չի աջակցում տեքստի ընթերցումը ձայնով։");
    }
  };

  const handleStopSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlayingSpeech(false);
    }
  };

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Print function
  const handlePrint = () => {
    window.print();
  };

  // Quiz submission
  const handleQuizSubmit = () => {
    let score = 0;
    QUIZ_QUESTIONS.forEach(q => {
      if (userAnswers[q.id] === q.correctIndex) {
        score += 10; // 10 points per correct answer up to 100
      }
    });
    setQuizScore(score);
    setQuizSubmitted(true);
  };

  const resetQuiz = () => {
    setUserAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
    setActiveQuizIndex(0);
  };

  // Quick share link trigger
  const triggerShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShareFeedback(true);
    setTimeout(() => setShareFeedback(false), 2000);
  };

  // Standalone HTML slides download
  const downloadStandaloneSlides = () => {
    const escapedCourseTitle = COURSE_TITLE.replace(/"/g, '&quot;');
    const htmlContent = `<!DOCTYPE html>
<html lang="hy">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapedCourseTitle}</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Armenian:wght@300;400;500;600;700&family=Noto+Serif+Armenian:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --color-parchment-50: #fafaf7;
      --color-emerald-slate-800: #1a2f2b;
      --color-emerald-slate-900: #0f1c1a;
    }
    body {
      font-family: "Noto Sans Armenian", -apple-system, sans-serif;
      background-color: var(--color-parchment-50);
      margin: 0;
      padding: 0;
      color: #1c2421;
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    header {
      background-color: white;
      border-bottom: 1px solid #e2e8f0;
      padding: 16px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .container {
      max-width: 1000px;
      margin: 40px auto;
      padding: 0 20px;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .slide-card {
      background-color: white;
      border: 1px solid #e2e8f0;
      border-radius: 20px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      min-height: 460px;
    }
    .card-header {
      background-color: #f8fafc;
      border-bottom: 1px solid #f1f5f9;
      padding: 16px 24px;
    }
    .card-meta {
      font-size: 11px;
      font-weight: 700;
      color: #b45309;
      text-transform: uppercase;
    }
    .card-title {
      font-family: "Noto Serif Armenian", Georgia, serif;
      font-size: 15px;
      margin: 4px 0 0 0;
    }
    .card-body {
      padding: 24px;
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
      flex: 1;
    }
    @media (min-width: 768px) {
      .card-body {
        grid-template-columns: 7fr 5fr;
      }
    }
    .slide-content h3 {
      font-family: "Noto Serif Armenian", Georgia, serif;
      font-size: 22px;
      font-weight: 900;
      margin-top: 0;
      border-bottom: 2px solid #fef3c7;
      padding-bottom: 8px;
    }
    .subtitle {
      display: inline-block;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      color: #1a2f2b;
      background-color: #f0fdf4;
      padding: 2px 6px;
      border-radius: 4px;
      margin-bottom: 12px;
    }
    .paragraphs {
      font-size: 14px;
      line-height: 1.6;
      color: #334155;
    }
    .paragraphs p {
      margin: 0 0 12px 0;
    }
    .card-footer {
      background-color: #f8fafc;
      border-top: 1px solid #f1f5f9;
      padding: 16px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .btn {
      background-color: white;
      border: 1px solid #cbd5e1;
      padding: 8px 16px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn:hover {
      background-color: #f1f5f9;
    }
    .btn-primary {
      background-color: var(--color-emerald-slate-800);
      color: white;
      border: none;
    }
    .btn-primary:hover {
      background-color: var(--color-emerald-slate-900);
    }
    .right-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .img-box {
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 12px;
      width: 100%;
      height: 200px;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .img-box img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }
    .info-badge {
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      font-size: 11px;
      color: #64748b;
      padding: 10px;
      border-radius: 10px;
      text-align: center;
      width: 100%;
      box-sizing: border-box;
    }
    .formula-box {
      background-color: var(--color-emerald-slate-900);
      color: white;
      border-radius: 10px;
      padding: 10px;
      text-align: center;
      font-family: monospace;
      font-weight: bold;
      margin: 12px 0;
    }
  </style>
</head>
<body>
  <header>
    <div>
      <div style="font-size: 9px; font-weight: bold; text-transform: uppercase; color: var(--color-emerald-slate-800);">Օֆլայն Ներկայացում</div>
      <div style="font-family: 'Noto Serif Armenian', Georgia, serif; font-size: 14px; font-weight: 900; color: #0f172a;">${escapedCourseTitle}</div>
    </div>
    <div style="font-size: 11px; font-weight: bold; color: #64748b;">Սլայդ <span id="slide-number-head">1</span> / ${SLIDES.length}</div>
  </header>
  <div class="container">
    <div class="slide-card">
      <div class="card-header">
        <span class="card-meta" id="slide-meta">ՍԼԱՅԴ 1</span>
        <h2 class="card-title" id="lesson-title"></h2>
      </div>
      <div class="card-body">
        <div class="slide-content">
          <h3 id="slide-title"></h3>
          <span class="subtitle" id="slide-subtitle"></span>
          <div class="paragraphs" id="slide-paragraphs"></div>
        </div>
        <div class="right-col">
          <div class="img-box">
            <img id="slide-img" src="" alt="">
          </div>
          <div class="info-badge">
            📌 Այս սլայդաշարը կարող եք ներկայացնել առանց ինտերնետ կապի։
          </div>
        </div>
      </div>
      <div class="card-footer">
        <button class="btn" onclick="prevSlide()" id="prev-btn">◀ Նախորդ</button>
        <span style="font-size: 12px; font-weight: bold; font-family: monospace;" id="slide-counter"></span>
        <button class="btn btn-primary" onclick="nextSlide()" id="next-btn">Հաջորդ ▶</button>
      </div>
    </div>
  </div>
  <script>
    const SLIDES_DATA = ${JSON.stringify(SLIDES.map(s => ({
      lessonTitle: s.lessonTitle,
      slideTitle: s.slideTitle,
      sectionSubtitle: s.sectionSubtitle || '',
      exactText: s.exactText,
      illustrationPath: s.illustrationPath
    })))};
    let currentIndex = 0;
    function renderSlide() {
      const slide = SLIDES_DATA[currentIndex];
      document.getElementById('slide-number-head').innerText = currentIndex + 1;
      document.getElementById('slide-meta').innerText = 'ՍԼԱՅԴ ' + (currentIndex + 1);
      document.getElementById('lesson-title').innerText = slide.lessonTitle;
      document.getElementById('slide-title').innerText = slide.slideTitle;
      
      const subtitleEl = document.getElementById('slide-subtitle');
      if (slide.sectionSubtitle) {
        subtitleEl.innerText = slide.sectionSubtitle;
        subtitleEl.style.display = 'inline-block';
      } else {
        subtitleEl.style.display = 'none';
      }
      const pEl = document.getElementById('slide-paragraphs');
      pEl.innerHTML = '';
      slide.exactText.forEach(text => {
        if (text.includes('\\\\text{Շահույթ}')) {
          const div = document.createElement('div');
          div.className = 'formula-box';
          div.innerText = 'Շահույթ = Ընդհանուր Եկամուտներ - Ընդհանուր Ծախսեր';
          pEl.appendChild(div);
        } else {
          const p = document.createElement('p');
          p.innerText = text;
          pEl.appendChild(p);
        }
      });
      const imgEl = document.getElementById('slide-img');
      imgEl.src = 'https://picsum.photos/400/300?random=' + currentIndex;
      imgEl.alt = slide.slideTitle;
      document.getElementById('slide-counter').innerText = 
        String(currentIndex + 1).padStart(2, '0') + ' / ' + String(SLIDES_DATA.length).padStart(2, '0');
      document.getElementById('prev-btn').disabled = currentIndex === 0;
      document.getElementById('next-btn').disabled = currentIndex === SLIDES_DATA.length - 1;
    }
    function prevSlide() {
      if (currentIndex > 0) {
        currentIndex--;
        renderSlide();
      }
    }
    function nextSlide() {
      if (currentIndex < SLIDES_DATA.length - 1) {
        currentIndex++;
        renderSlide();
      }
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'ArrowRight') nextSlide();
    });
    renderSlide();
  </script>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Econ_Presentation_Slides.html');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-parchment-50 text-slate-900 font-sans flex flex-col justify-between overflow-x-hidden antialiased">
      
      {/* 1. TOP HEADER BRAND PANEL */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 transition-all shadow-sm print:hidden" id="app-header">
        <div className="w-full max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition focus:outline-none focus:ring-2 focus:ring-emerald-slate-800"
              title="Toggle sidebar index"
              id="sidebar-toggle-btn"
            >
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex flex-col">
              <span className="text-[10px] tracking-wider uppercase font-bold text-emerald-slate-800">
                Ակադեմիական Դասընթաց
              </span>
              <h1 className="text-sm md:text-base font-serif font-black text-slate-900 tracking-tight">
                {COURSE_TITLE}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Main Tabs Selection */}
            <div className="bg-slate-100 p-1 rounded-xl hidden sm:flex gap-1 border border-slate-200">
              <button 
                onClick={() => { setCurrentView('slides'); handleStopSpeech(); }}
                className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                  currentView === 'slides' 
                    ? 'bg-emerald-slate-800 text-white shadow font-semibold' 
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" /> Սլայդներ
              </button>
              <button 
                onClick={() => { setCurrentView('document'); handleStopSpeech(); }}
                className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                  currentView === 'document' 
                    ? 'bg-emerald-slate-800 text-white shadow font-semibold' 
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                <LayoutList className="w-3.5 h-3.5" /> Ամբողջական տեքստ
              </button>
              <button 
                onClick={() => { setCurrentView('quiz'); handleStopSpeech(); }}
                className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                  currentView === 'quiz' 
                    ? 'bg-emerald-slate-800 text-white shadow font-semibold' 
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" /> Գիտելիքի Ստուգում
              </button>
            </div>

            <div className="flex gap-1">
              <button 
                onClick={triggerShare}
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition text-xs font-medium flex items-center gap-1"
                title="Copy app URL to share"
              >
                <Share2 className="w-4 h-4" />
                <span className="hidden md:inline">{shareFeedback ? 'Պատճենված է!' : 'Կիսվել'}</span>
              </button>

              <button 
                onClick={() => setIsExportModalOpen(true)}
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition text-xs font-medium flex items-center gap-1"
                title="Ներբեռնել կամ պահպանել"
              >
                <Download className="w-4 h-4" />
                <span className="hidden md:inline">Ներբեռնել</span>
              </button>

              <button 
                onClick={handlePrint}
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                title="Print Materials"
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Small screens mobile tab selector */}
        <div className="bg-slate-50 border-t border-slate-200 grid grid-cols-3 sm:hidden p-1 gap-1">
          <button 
            onClick={() => { setCurrentView('slides'); handleStopSpeech(); }}
            className={`py-2 text-center text-xs rounded-lg font-medium transition ${
              currentView === 'slides' ? 'bg-emerald-slate-800 text-white font-bold' : 'text-slate-600'
            }`}
          >
            Սլայդներ
          </button>
          <button 
            onClick={() => { setCurrentView('document'); handleStopSpeech(); }}
            className={`py-2 text-center text-xs rounded-lg font-medium transition ${
              currentView === 'document' ? 'bg-emerald-slate-800 text-white font-bold' : 'text-slate-600'
            }`}
          >
            Տեքստ
          </button>
          <button 
            onClick={() => { setCurrentView('quiz'); handleStopSpeech(); }}
            className={`py-2 text-center text-xs rounded-lg font-medium transition ${
              currentView === 'quiz' ? 'bg-emerald-slate-800 text-white font-bold' : 'text-slate-600'
            }`}
          >
            Ստուգում
          </button>
        </div>
      </header>

      {/* 2. MAIN HUB WORKSPACE GRID */}
      <main className="w-full max-w-7xl mx-auto px-4 py-6 flex-1 flex gap-6 relative" id="main-content-hub">
        
        {/* SIDEBAR NAVIGATION INDEX - COLLAPSIBLE */}
        {isSidebarOpen && (
          <aside className="w-76 shrink-0 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between hidden md:flex h-[calc(100vh-140px)] sticky top-[72px] print:hidden shadow-sm" id="sidebar-index">
            <div className="space-y-4 flex-1 flex flex-col overflow-hidden">
              
              {/* Search bar inside slider */}
              <div className="space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input 
                    type="text"
                    placeholder="Որոնել սլայդներում..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs font-sans focus:outline-none focus:ring-2 focus:ring-emerald-slate-800 focus:bg-white"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600 font-bold"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Filter Selector tabs */}
                <select 
                  value={selectedSearchCategory} 
                  onChange={(e) => setSelectedSearchCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-[11px] text-slate-700 outline-none focus:ring-2 focus:ring-emerald-slate-800"
                >
                  <option value="all">Բոլոր Դասերը ({SLIDES.length})</option>
                  <option value="bookmarks">🔖 Էջանշվածներ ({bookmarks.length})</option>
                  {LESSONS.map((l) => (
                    <option key={l.id} value={l.id}>{l.title.substring(0, 24)}... ({SLIDES.filter(s => s.lessonId === l.id).length})</option>
                  ))}
                </select>
              </div>

              {/* Dynamic scrollable navigation list */}
              <div className="overflow-y-auto flex-1 pr-1 space-y-3">
                {LESSONS.map((lesson) => {
                  const lessonSlides = filteredSlides.filter(s => s.lessonId === lesson.id);
                  if (lessonSlides.length === 0) return null;

                  return (
                    <div key={lesson.id} className="space-y-1">
                      <h4 className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 px-1 font-sans">
                        {lesson.title.split('.')[0]}. {lesson.title.split('.')[1]?.substring(0, 25)}...
                      </h4>
                      <div className="space-y-1">
                        {lessonSlides.map((slide) => {
                          const absoluteIndex = SLIDES.findIndex(s => s.id === slide.id);
                          const isActive = currentView === 'slides' && currentSlideIndex === absoluteIndex;

                          return (
                            <button
                              key={slide.id}
                              onClick={() => {
                                setCurrentSlideIndex(absoluteIndex);
                                setCurrentView('slides');
                                handleStopSpeech();
                              }}
                              className={`w-full text-left p-2 rounded-lg text-xs transition-all flex items-start gap-1 ${
                                isActive 
                                  ? 'bg-emerald-slate-100 text-emerald-slate-950 font-semibold border-l-4 border-emerald-slate-800 pl-1.5' 
                                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                              }`}
                            >
                              <span className="font-mono text-[9px] text-slate-400 mt-0.5 w-4">
                                {absoluteIndex + 1}
                              </span>
                              <div className="flex-1 min-w-0">
                                <span className="block truncate leading-tight">{slide.slideTitle.replace(/^\d+\.\s*/, '')}</span>
                                {bookmarks.includes(slide.id) && (
                                  <span className="text-[9px] text-amber-600 font-bold block mt-0.5">🔖 Saved</span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
                {filteredSlides.length === 0 && (
                  <div className="text-center py-8 text-xs text-slate-400 space-y-1">
                    <AlertCircle className="w-6 h-6 mx-auto text-slate-300" />
                    <p>Արդյունքներ չկան</p>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar quick footer stats */}
            <div className="border-t border-slate-100 pt-3 mt-3 text-[10px] text-slate-400 font-mono flex items-center justify-between">
              <span>Սլայդ {currentSlideIndex + 1} / {SLIDES.length}</span>
              <span className="bg-emerald-slate-50 text-emerald-800 px-1.5 py-0.5 rounded font-bold font-sans">
                {Math.round(((currentSlideIndex + 1) / SLIDES.length) * 100)}% ավարտ
              </span>
            </div>
          </aside>
        )}

        {/* MIDDLE STAGE AREA (SLIDES DECK, DOCUMENT WRAPPER, OR QUIZ CORE) */}
        <section className="flex-1 min-w-0" id="stage-viewport">
          
          {/* ========================================================
              VIEW MODE: SLIDES (INTERACTIVE DECK PLAYER) 
              ======================================================== */}
          {currentView === 'slides' && (
            <div className="space-y-6 animate-fade-in" id="slide-presentation-layout">
              
              {/* CURRENT SLIDE WORKSPACE CARD */}
              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-md flex flex-col justify-between min-h-[520px]">
                
                {/* 1. Card Top Bar / Metadata */}
                <div className="border-b border-slate-100 px-6 py-4 bg-slate-50 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider font-mono">
                      {currentSlide.lessonTitle.split('.')[0] + ' - Սլայդ ' + (currentSlideIndex + 1)}
                    </span>
                    <h2 className="text-sm md:text-base font-bold text-slate-800 font-serif">
                      {currentSlide.lessonTitle}
                    </h2>
                  </div>
                  
                  <div className="flex gap-1">
                    {/* Read Aloud Button */}
                    <button 
                      onClick={() => handleReadAloud(currentSlide.exactText)}
                      className={`p-2 rounded-lg transition flex items-center gap-1.5 text-xs font-semibold ${
                        isPlayingSpeech 
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100' 
                          : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                      title="Read aloud in Armenian"
                    >
                      <Volume2 className={`w-4 h-4 ${isPlayingSpeech ? 'animate-bounce' : ''}`} />
                      <span className="hidden sm:inline">{isPlayingSpeech ? 'Կանգնեցնել' : 'Կարդալ Ձայնով'}</span>
                    </button>

                    <button 
                      onClick={() => toggleBookmark(currentSlide.id)}
                      className="p-2 text-slate-600 hover:text-slate-900 rounded-lg transition"
                      title={bookmarks.includes(currentSlide.id) ? "Remove bookmark" : "Bookmark this slide"}
                    >
                      {bookmarks.includes(currentSlide.id) ? (
                        <BookmarkCheck className="w-5 h-5 text-amber-500 fill-amber-500" />
                      ) : (
                        <Bookmark className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* 2. Card Workspace Content (Split layout: Text on left, Illustration on right) */}
                <div className="p-6 md:p-8 flex-1 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                  
                  {/* Left Column: Human Written content - strictly respecting exact words */}
                  <div className="md:col-span-7 space-y-4">
                    <h3 className="text-xl md:text-2xl font-serif font-black text-slate-900 tracking-tight leading-snug border-b border-amber-100 pb-2.5">
                      {currentSlide.slideTitle}
                    </h3>

                    {currentSlide.sectionSubtitle && (
                      <span className="text-xs uppercase tracking-wider font-extrabold text-emerald-slate-800 bg-emerald-50 px-2 py-0.5 rounded font-sans inline-block">
                        {currentSlide.sectionSubtitle}
                      </span>
                    )}

                    <div className="space-y-4 font-sans text-slate-850 text-sm md:text-base leading-relaxed text-justify">
                      {currentSlide.exactText.map((paragraph, pIdx) => {
                        // Let's check if the paragraph contains Armenian mathematical formula for display rendering
                        if (paragraph.includes('\\text{Շահույթ}')) {
                          return (
                            <div key={pIdx} className="bg-emerald-slate-900 text-white rounded-2xl p-4 border border-emerald-slate-800 text-center font-mono text-base md:text-lg font-bold my-4 shadow-inner">
                              Շահույթ = Ընդհանուր Եկամուտներ - Ընդհանուր Ծախսեր
                            </div>
                          );
                        }

                        // Bold special labels like "Պահանջարկ (Demand):", "Առաջարկ (Supply):", etc.
                        const isSpecialLabel = paragraph.startsWith("Պահանջարկ (Demand):") || 
                                               paragraph.startsWith("Առաջարկ (Supply):") ||
                                               paragraph.startsWith("Ապրանքային փող") ||
                                               paragraph.startsWith("Ֆիատ փող") ||
                                               paragraph.startsWith("Ընդհանուր տնտեսական գործառույթ") ||
                                               paragraph.startsWith("Ռեսուրսների օպտիմալ օգտագործման") ||
                                               paragraph.startsWith("Կազմակերպչական գործառույթ") ||
                                               paragraph.startsWith("Սոցիալական գործառույթ") ||
                                               paragraph.startsWith("Ստեղծագործական, նորարարական") ||
                                               paragraph.startsWith("Քաղաքական գործառույթ") ||
                                               paragraph.startsWith("Առաքելության սահմանում՝") ||
                                               paragraph.startsWith("Միջավայրի վերլուծություն՝") ||
                                               paragraph.startsWith("Ռազմավարության ընտրություն՝") ||
                                               paragraph.startsWith("Ռազմավարության իրականացում՝") ||
                                               paragraph.startsWith("Վերահսկողություն և գնահատում՝") ||
                                               paragraph.startsWith("Հարկ՝") ||
                                               paragraph.startsWith("Ուղղակի հարկեր՝") ||
                                               paragraph.startsWith("Անուղղակի հարկեր՝") ||
                                               paragraph.startsWith("Եկամուտներ (Հասույթ):") ||
                                               paragraph.startsWith("Հաստատուն ծախսեր") ||
                                               paragraph.startsWith("Փոփոխուն ծախսեր") ||
                                               paragraph.startsWith("Արտադրանքի ինքնարժեք:") ||
                                               paragraph.startsWith("Արտադրանքի շահութաբերություն՝") ||
                                               paragraph.startsWith("Կապիտալի շահութաբերություն") ||
                                               paragraph.startsWith("Ռիսկ՝") ||
                                               paragraph.startsWith("Դիվերսիֆիկացիա.") ||
                                               paragraph.startsWith("Ապահովագրություն.") ||
                                               paragraph.startsWith("Հեջավորում") ||
                                               paragraph.startsWith("Լիմիտավորում");

                        if (isSpecialLabel) {
                          const colonIdx = paragraph.indexOf(':') !== -1 ? paragraph.indexOf(':') : (paragraph.indexOf('՝') !== -1 ? paragraph.indexOf('՝') : paragraph.indexOf('.'));
                          const boldHeader = paragraph.substring(0, colonIdx + 1);
                          const remainingText = paragraph.substring(colonIdx + 1);

                          return (
                            <p key={pIdx} className="pl-4 border-l-2 border-amber-500/60 py-1 font-sans">
                              <strong className="text-slate-900 font-semibold">{boldHeader}</strong>{remainingText}
                            </p>
                          );
                        }

                        // Fallback exact paragraph
                        return (
                          <p key={pIdx} className="font-sans font-light">
                            {paragraph}
                          </p>
                        );
                      })}
                    </div>

                    {/* Special Tables directly inlined under exact headings */}
                    {currentSlide.id === 'slide_1_3' && (
                      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
                        <table className="w-full text-left text-xs bg-white text-slate-700">
                          <thead className="bg-emerald-slate-900 text-amber-300 font-serif text-[11px] uppercase tracking-wider font-bold">
                            <tr>
                              <th className="p-3">Պահանջարկի Ոչ Գնային Գործոններ</th>
                              <th className="p-3">Առաջարկի Ոչ Գնային Գործոններ</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-sans leading-relaxed">
                            <tr className="hover:bg-slate-50/50">
                              <td className="p-3"><strong>💲 Սպառողների եկամուտներ՝</strong> Եկամտի աճից սովորական ապրանքների պահանջարկը մեծանում է։</td>
                              <td className="p-3"><strong>🛠️ Ռեսուրսների գներ՝</strong> Հումքի կամ աշխատուժի թանկացումը կրճատում է առաջարկը։</td>
                            </tr>
                            <tr className="hover:bg-slate-50/50">
                              <td className="p-3"><strong>❤️ Սպառողական նախասիրություններ՝</strong> Նորաձևության կամ գովազդի ազդեցությամբ պահանջարկի աճ։</td>
                              <td className="p-3"><strong>🧪 Տեխնոլոգիաներ՝</strong> Նորամուծությունների շնորհիվ արտադրողականության աճ և առաջարկի մեծացում։</td>
                            </tr>
                            <tr className="hover:bg-slate-50/50">
                              <td className="p-3"><strong>🔗 Փոխարինող/Փոխլրացնող գներ՝</strong> Օրինակ՝ թեյի թանկացումից սուրճի պահանջարկի աճ։</td>
                              <td className="p-3"><strong>🏛️ Հարկեր և Սուբսիդիաներ՝</strong> Բարձր հարկերը նվազեցնում են առաջարկը, սուբսիդիաները՝ մեծացնում։</td>
                            </tr>
                            <tr className="hover:bg-slate-50/50">
                              <td className="p-3"><strong>🔮 Սպառողների սպասումներ՝</strong> Ապագայում գների բարձրացման սպասումները մեծացնում են այսօրվա պահանջարկը։</td>
                              <td className="p-3"><strong>📈 Արտադրողների սպասումներ՝</strong> Ակնկալվող գնաճը կարող է ժամանակավորապես պահել պատրաստի արտադրանքը շուկայից։</td>
                            </tr>
                            <tr className="hover:bg-slate-50/50">
                              <td className="p-3"><strong>👥 Սպառողների թիվ՝</strong> Բնակչության աճի դեպքում տվյալ շուկայում մեծանում է պահանջարկը։</td>
                              <td className="p-3"><strong>🏭 Վաճառողների թիվ՝</strong> Նոր մրցակիցների մուտքը շուկա ուղղակիորեն մեծացնում է առաջարկը։</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    )}

                    {currentSlide.id === 'slide_2_2' && (
                      <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                        <span className="text-[10px] uppercase text-emerald-800 font-extrabold block mb-2.5">
                          🏛️ ՀՀ Բանկային համակարգի երկաստիճան մոդել
                        </span>
                        <div className="space-y-3 font-sans">
                          <div className="bg-emerald-slate-900 border border-emerald-slate-800 text-white rounded-xl p-3 shadow text-center">
                            <span className="font-serif font-black text-xs text-amber-300 block">ԱՌԱՋԻՆ ԱՍՏԻՃԱՆ ՝ ԿԵՆՏՐՈՆԱԿԱՆ ԲԱՆԿ (ԿԲ)</span>
                            <p className="text-[10.5px] text-emerald-slate-300 mt-1">Կառավարում է փողի զանգվածը, սահմանում է վերաֆինանսավորման տոկոսադրույքը, լիցենզավորում և վերահսկում է բոլոր ֆինանսական կազմակերպություններին։</p>
                          </div>
                          
                          <div className="flex justify-center">
                            <ArrowRight className="w-4 h-4 text-slate-400 rotate-90" />
                          </div>

                          <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-xl p-3 shadow text-center">
                            <span className="font-serif font-black text-xs text-emerald-900 block">ԵՐԿՐՈՐԴ ԱՍՏԻՃԱՆ ՝ ԱՌԵՎՏՐԱՅԻՆ ԲԱՆԿԵՐ</span>
                            <p className="text-[10.5px] text-emerald-800 mt-1">Սպասարկում են իրավաբանական և ֆիզիկական անձանց, տրամադրում են վարկեր, ներգրավում ավանդներ, իրականացնում դրամական փոխանցումներ։</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentSlide.id === 'slide_3_2' && (
                      <div className="mt-4 p-4 bg-amber-50/50 border border-amber-200 rounded-2xl">
                        <span className="text-[10px] uppercase text-amber-800 font-extrabold block mb-2.5">
                          ⚙️ Ձեռնարկատիրության դրսևորման 3 հիմնական հարթությունները
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                          <div className="bg-white border border-amber-200 p-3 rounded-xl shadow-xs">
                            <span className="font-serif font-black text-slate-900 text-xs block">1. ՏՆՏԵՍԱԿԱՆ</span>
                            <p className="text-[10px] text-slate-600 mt-1 font-sans">Ռեսուրսների համախմբում, արժեքի ստեղծում, շահույթի հետապնդում:</p>
                          </div>
                          <div className="bg-white border border-amber-200 p-3 rounded-xl shadow-xs">
                            <span className="font-serif font-black text-slate-900 text-xs block">2. ԻՐԱՎԱԿԱՆ</span>
                            <p className="text-[10px] text-slate-600 mt-1 font-sans">Պետական գրանցում, գործունեության համապատասխանություն օրենքներին:</p>
                          </div>
                          <div className="bg-white border border-amber-200 p-3 rounded-xl shadow-xs">
                            <span className="font-serif font-black text-slate-900 text-xs block">3. ՍՈՑԻԱԼԱԿԱՆ</span>
                            <p className="text-[10px] text-slate-600 mt-1 font-sans">Աշխատատեղերի ապահովում, սպառողական կարիքների գոհացում:</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentSlide.id === 'slide_4_1' && (
                      <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5 font-sans">
                        <span className="text-[10px] uppercase text-slate-500 font-extrabold block">
                          📋 ԲԻԶՆԵՍ ՊԼԱՆԻ ՀԻՄՆԱԿԱՆ ԲԱԺԻՆՆԵՐԻ ՑԱՆԿԸ
                        </span>
                        <ul className="text-xs text-slate-700 space-y-1.5 leading-snug">
                          <li className="flex gap-2 items-start"><span className="text-emerald-700 mt-0.5 font-bold">1.</span> <strong>Executive Summary (Ամփոփագիր)`</strong> Բիզնես գաղափարի, ֆինանսների և գլխավոր նպատակների համառոտ ներկայացում:</li>
                          <li className="flex gap-2 items-start"><span className="text-emerald-700 mt-0.5 font-bold">2.</span> <strong>Շուկայի վերլուծություն`</strong> Թիրախային լսարանի, մրցակիցների և պահանջարկի ուսումնասիրություն:</li>
                          <li className="flex gap-2 items-start"><span className="text-emerald-700 mt-0.5 font-bold">3.</span> <strong>Մարքեթինգային պլան`</strong> Գնագոյացման ռազմավարություն, առաջխաղացման և վաճառքի ուղիներ:</li>
                          <li className="flex gap-2 items-start"><span className="text-emerald-700 mt-0.5 font-bold">4.</span> <strong>Արտադրական և Օպերացիոն պլան`</strong> Պահեստներ, տեխնիկական հաստոցներ, մատակարարման շղթաներ:</li>
                          <li className="flex gap-2 items-start"><span className="text-emerald-700 mt-0.5 font-bold">5.</span> <strong>Ֆինանսական պլան`</strong> Եկամուտների, ծախսերի և կապիտալի ներգրավման կանխատեսումներ:</li>
                        </ul>
                      </div>
                    )}

                    {currentSlide.id === 'slide_5_2' && (
                      <div className="mt-4 p-4 bg-emerald-950 text-white rounded-2xl border border-emerald-900 font-sans">
                        <span className="text-[10px] uppercase text-amber-200 font-extrabold block mb-2.5">
                          🔄 Կազմակերպության Ռեսուրսների Կառավարման Օպտիմալ Համակարգ
                        </span>
                        <div className="grid grid-cols-2 gap-3 text-center">
                          <div className="bg-emerald-900/60 p-2.5 rounded-xl border border-emerald-800">
                            <span className="font-serif font-black text-xs text-amber-300 block">💸 ՖԻՆԱՆՍԱԿԱՆ</span>
                            <span className="text-[10px] text-emerald-slate-300 mt-1 block">Դրամական միջոցներ, բանկային հաշիվներ, դեբիտորական պարտքեր:</span>
                          </div>
                          <div className="bg-emerald-900/60 p-2.5 rounded-xl border border-emerald-800">
                            <span className="font-serif font-black text-xs text-amber-300 block">🪵 ՆՅՈՒԹԱԿԱՆ/ՖԻԶԻԿԱԿԱՆ</span>
                            <span className="text-[10px] text-emerald-slate-300 mt-1 block">Հումք, սարքավորումներ, շենքային պայմաններ, պահեստներ:</span>
                          </div>
                          <div className="bg-emerald-900/60 p-2.5 rounded-xl border border-emerald-800">
                            <span className="font-serif font-black text-xs text-amber-300 block">👥 ՄԱՐԴԿԱՅԻՆ ՕՊՏԻՄԱԼ</span>
                            <span className="text-[10px] text-emerald-slate-300 mt-1 block">Թիմային աշխատուժ, մասնագիտական որակավորումներ, KPI-ներ:</span>
                          </div>
                          <div className="bg-emerald-900/60 p-2.5 rounded-xl border border-emerald-800">
                            <span className="font-serif font-black text-xs text-amber-300 block">📊 ՏԵՂԵԿԱՏՎԱԿԱՆ/ERP</span>
                            <span className="text-[10px] text-emerald-slate-300 mt-1 block">Տեխնոլոգիաներ, տվյալների շտեմարան, անվտանգություն:</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Beautiful custom illustration or graphics matching the lesson context */}
                  <div className="md:col-span-5 h-full flex flex-col items-center justify-between space-y-4">
                    <div className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-2.5 flex justify-center items-center overflow-hidden shrink-0 shadow-inner">
                      <img 
                        src={resolveAssetPath(currentSlide.illustrationPath)} 
                        alt={currentSlide.slideTitle} 
                        referrerPolicy="no-referrer"
                        className="max-h-64 md:max-h-72 object-contain rounded-xl select-none"
                      />
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] text-slate-500 w-full leading-snug font-sans text-center">
                      📌 <strong>Ուսումնական նպատակ՝</strong> Ծանոթանալ տնտեսագիտության հիմնային տերմիններին և բիզնեսի գործնական մեխանիզմներին՝ առանց բնական նյութից շեղվելու:
                    </div>
                  </div>

                </div>

                {/* 3. Card Bottom Bar / Progress & Quick Autoplay */}
                <div className="border-t border-slate-100 px-6 py-4 bg-slate-50 flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setIsAutoplayActive(!isAutoplayActive)}
                      className={`p-2 rounded-xl border transition-all flex items-center gap-1.5 text-xs font-bold ${
                        isAutoplayActive 
                          ? 'bg-amber-400 border-amber-300 text-slate-900 shadow' 
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-150'
                      }`}
                    >
                      {isAutoplayActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isAutoplayActive ? "Դադարեցնել միացումը" : "Ինքնաշխատ միացում"}</span>
                    </button>

                    {isAutoplayActive && (
                      <div className="w-24 bg-slate-250 h-1.5 rounded-full overflow-hidden hidden sm:block">
                        <div 
                          className="bg-emerald-slate-800 h-full transition-all duration-100"
                          style={{ width: `${autoplayProgress}%` }}
                        ></div>
                      </div>
                    )}
                  </div>

                  {/* Manual slide selectors */}
                  <div className="flex gap-2 items-center">
                    <button 
                      onClick={() => {
                        setCurrentSlideIndex((prev) => (prev > 0 ? prev - 1 : SLIDES.length - 1));
                        setIsAutoplayActive(false);
                        handleStopSpeech();
                      }}
                      className="p-2 border border-slate-200 text-slate-700 hover:text-slate-900 bg-white rounded-xl hover:bg-slate-50 transition"
                      title="Previous slide"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    
                    <span className="text-xs font-mono font-bold text-slate-700">
                      {(currentSlideIndex + 1).toString().padStart(2, '0')} / {SLIDES.length.toString().padStart(2, '0')}
                    </span>

                    <button 
                      onClick={() => {
                        setCurrentSlideIndex((prev) => (prev < SLIDES.length - 1 ? prev + 1 : 0));
                        setIsAutoplayActive(false);
                        handleStopSpeech();
                      }}
                      className="p-2 border border-slate-205 text-slate-700 hover:text-slate-900 bg-white rounded-xl hover:bg-slate-50 transition"
                      title="Next slide"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>

              {/* EMBEDDED WIDGETS INTEGRATION - Renders based on corresponding exact slides */}
              {currentSlide.widgetType && (
                <div className="animate-fade-in-up mt-6">
                  {currentSlide.widgetType === 'demand_supply' && <DemandSupplySandbox />}
                  {currentSlide.widgetType === 'money_compare' && <MoneyCompareWidget />}
                  {currentSlide.widgetType === 'entrepreneurship_matrix' && <EntrepreneurshipMatrix />}
                  {currentSlide.widgetType === 'business_plan' && <StrategyStrategicSandbox />}
                  {currentSlide.widgetType === 'tax_calc' && <TaxCalculatorWidget />}
                  {currentSlide.widgetType === 'finance_risk' && <FinanceRiskSimulator />}
                </div>
              )}

            </div>
          )}

          {/* ========================================================
              VIEW MODE: DOCUMENT (COMPLETE ALL TEXTS ON SCROLL)
              ======================================================== */}
          {currentView === 'document' && (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 md:p-12 shadow-sm space-y-12 animate-fade-in print:p-0 print:border-none print:shadow-none" id="full-text-mode-paged">
              
              <div className="border-b border-rose-100 pb-6 text-center select-text">
                <span className="text-xs uppercase font-mono text-amber-700 tracking-widest font-extrabold block mb-2">
                  Ամբողջական ուսումնական ձեռնարկ
                </span>
                <h2 className="text-2xl md:text-3xl font-serif font-black text-slate-900 tracking-tight leading-none">
                  {COURSE_TITLE}
                </h2>
                <p className="text-xs text-slate-500 mt-2 font-sans font-medium">
                  Ամբողջական նյութերը՝ առանց բառերի փոփոխման կամ կրճատման
                </p>
              </div>

              {LESSONS.map((lesson, lessonIdx) => {
                const lessonSlides = SLIDES.filter(s => s.lessonId === lesson.id);

                return (
                  <div key={lesson.id} className="space-y-6 border-b border-slate-100 pb-10 last:border-none last:pb-0 select-text">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-emerald-slate-950 text-amber-300 font-serif font-bold flex items-center justify-center shrink-0">
                        {lessonIdx + 1}
                      </span>
                      <div>
                        <h3 className="text-lg md:text-xl font-serif font-bold text-slate-900 leading-tight">
                          {lesson.title}
                        </h3>
                        <p className="text-xs text-slate-550 font-sans italic">{lesson.description}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                      {/* Left contents */}
                      <div className="md:col-span-8 space-y-6">
                        {lessonSlides.map((slide, slideIdx) => (
                          <div key={slide.id} className="space-y-3 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                            <h4 className="text-sm font-bold text-slate-900 font-serif border-b border-amber-100/60 pb-1.5 flex items-center gap-2">
                              <span className="w-4 h-4 rounded bg-slate-200 text-[10px] text-slate-650 flex items-center justify-center font-mono">
                                {slideIdx + 1}
                              </span>
                              {slide.slideTitle}
                            </h4>
                            <div className="space-y-2.5 text-xs md:text-sm text-slate-750 font-sans leading-relaxed text-justify">
                              {slide.exactText.map((p, pIdx) => {
                                if (p.includes('\\text{Շահույթ}')) {
                                  return (
                                    <div key={pIdx} className="bg-emerald-slate-900 text-amber-200 rounded-xl p-3 font-mono text-center font-bold text-xs my-2">
                                      Շահույթ = Ընդհանուր Եկամուտներ - Ընդհանուր Ծախսեր
                                    </div>
                                  );
                                }
                                return <p key={pIdx}>{p}</p>;
                              })}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Right decoration */}
                      <div className="md:col-span-4 sticky top-24 space-y-4 print:hidden">
                        <div className="bg-slate-50 border border-slate-150 rounded-2xl p-2.5 flex justify-center items-center">
                          <img 
                            src={resolveAssetPath(lessonSlides[0]?.illustrationPath)} 
                            alt={lesson.title} 
                            referrerPolicy="no-referrer"
                            className="max-h-48 object-contain rounded-lg"
                          />
                        </div>
                        <div className="bg-amber-400/5 border border-amber-400/20 rounded-xl p-3 text-[10px] text-slate-500 font-mono">
                          ⚡ <strong>Դասի Ինդեքս`</strong> {lesson.id.toUpperCase()}<br/>
                          📈 <strong>Սլայդների քանակ`</strong> {lesson.slidesCount} միավոր<br/>
                          📚 <strong>Կատեգորիա`</strong> Տնտեսության ակադեմիական հիմքեր
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Clean printable footer */}
              <div className="text-center pt-8 border-t border-slate-200 text-slate-400 text-[10px] font-mono hidden print:block">
                © {new Date().getFullYear()} Տնտեսագիտություն և Բիզնեսի Հիմքեր | Ուսումնական սլայդներ
              </div>
            </div>
          )}

          {/* ========================================================
              VIEW MODE: QUIZ (EVALUATION ASSESSMENT)
              ======================================================== */}
          {currentView === 'quiz' && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6 animate-fade-in" id="quiz-assessment-panel">
              
              <div className="border-b border-slate-150 pb-4 flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h2 className="text-xl font-serif font-black text-slate-950 flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-emerald-700 animate-bounce" /> Գիտելիքի Ստուգման Թեստավորում
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Ստուգեք ձեր յուրացրած գիտելիքները Մոդուլ 1-ի վերաբերյալ։ (10 Հարց)
                  </p>
                </div>
                
                <button 
                  onClick={resetQuiz}
                  className="px-3 py-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition font-semibold"
                >
                  Վերսկսել Թեստը
                </button>
              </div>

              {!quizSubmitted ? (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                  
                  {/* Left Side: Active Question */}
                  <div className="lg:col-span-3 space-y-5">
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 md:p-6 space-y-3.5 shadow-xs">
                      <div className="flex justify-between items-center text-[10px] font-mono uppercase bg-amber-400/10 text-amber-800 px-2.5 py-1 rounded-full font-extrabold w-max">
                        ՀԱՐՑ {activeQuizIndex + 1} / {QUIZ_QUESTIONS.length}
                      </div>

                      <h3 className="text-base md:text-lg font-serif font-bold text-slate-900 leading-snug">
                        {QUIZ_QUESTIONS[activeQuizIndex].question}
                      </h3>
                    </div>

                    <div className="space-y-2">
                      {QUIZ_QUESTIONS[activeQuizIndex].options.map((option, optIdx) => {
                        const isSelected = userAnswers[QUIZ_QUESTIONS[activeQuizIndex].id] === optIdx;

                        return (
                          <button
                            key={optIdx}
                            onClick={() => {
                              setUserAnswers({
                                ...userAnswers,
                                [QUIZ_QUESTIONS[activeQuizIndex].id]: optIdx
                              });
                            }}
                            className={`w-full text-left p-4 rounded-xl border text-xs md:text-sm font-sans transition-all flex items-center gap-3 ${
                              isSelected 
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium shadow-sm' 
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-350'
                            }`}
                          >
                            <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                              isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'
                            }`}>
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span>{option}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <button 
                        onClick={() => setActiveQuizIndex(prev => Math.max(0, prev - 1))}
                        disabled={activeQuizIndex === 0}
                        className="px-3.5 py-2 border border-slate-200 text-slate-650 hover:text-slate-900 bg-white rounded-lg hover:bg-slate-50 transition text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Նախորդ Հարցը
                      </button>

                      {activeQuizIndex < QUIZ_QUESTIONS.length - 1 ? (
                        <button 
                          onClick={() => setActiveQuizIndex(prev => Math.min(QUIZ_QUESTIONS.length - 1, prev + 1))}
                          className="px-4 py-2 bg-emerald-slate-800 text-white rounded-lg hover:bg-emerald-slate-900 hover:shadow-md transition text-xs font-semibold"
                        >
                          Հաջորդ Հարցը
                        </button>
                      ) : (
                        <button 
                          onClick={handleQuizSubmit}
                          disabled={Object.keys(userAnswers).length < QUIZ_QUESTIONS.length}
                          className="px-5 py-2.5 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-lg hover:shadow-lg transition text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                          title="Կարգավորել և ստանալ գնահատականը"
                        >
                          🎯 Հանձնել Թեստը
                        </button>
                      )}
                    </div>

                    {Object.keys(userAnswers).length < QUIZ_QUESTIONS.length && (
                      <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-[10px] text-rose-800 flex items-center gap-1.5 font-medium leading-none">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>* Թեստը հանձնելու համար պատասխանեք բոլոր 10 հարցերին։ (Պատասխանված է՝ {Object.keys(userAnswers).length} / 10)</span>
                      </div>
                    )}
                  </div>

                  {/* Right Side: Questions Matrix Tracker */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold block">
                      ՀԱՐՑԵՐԻ ՑԱՆԿ
                    </span>
                    <div className="grid grid-cols-5 gap-2">
                      {QUIZ_QUESTIONS.map((q, i) => {
                        const isSelected = userAnswers[q.id] !== undefined;
                        const isActive = activeQuizIndex === i;

                        return (
                          <button
                            key={q.id}
                            onClick={() => setActiveQuizIndex(i)}
                            className={`h-9 font-mono font-bold text-xs rounded-lg transition-all border flex items-center justify-center ${
                              isActive 
                                ? 'bg-emerald-slate-800 text-white border-emerald-950 scale-105 shadow-md' 
                                : isSelected 
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                                  : 'bg-white text-slate-400 border-slate-200 hover:border-slate-350'
                            }`}
                          >
                            {i + 1}
                          </button>
                        );
                      })}
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-3 text-[10px] text-slate-500 space-y-1">
                      <span className="font-bold text-slate-700 block">Ինստրուկցիա՝</span>
                      <p>Յուրաքանչյուր ճիշտ պատասխանը գրանցում է 10 միավոր: Առավելագույն միավորը՝ 100 է։</p>
                    </div>
                  </div>

                </div>
              ) : (
                /* QUIZ SUMMIT RESULTS DISPLAY */
                <div className="space-y-6">
                  <div className="bg-emerald-slate-900 text-white rounded-3xl p-6 md:p-8 border border-emerald-slate-950 shadow-lg text-center space-y-4 max-w-xl mx-auto">
                    <Award className="w-16 h-16 text-amber-300 mx-auto animate-pulse" />
                    <div className="space-y-1">
                      <h3 className="text-xl md:text-2xl font-serif font-black text-amber-200">
                        Թեստավորումն Ավարտված է!
                      </h3>
                      <p className="text-xs text-emerald-slate-300">
                        Դուք հաջողությամբ պատասխանեցիք բոլոր հարցերին։ Ձեր գնահատականն է՝
                      </p>
                    </div>

                    <div className="bg-emerald-slate-950/60 w-32 h-32 rounded-full border-4 border-amber-400 flex flex-col justify-center items-center mx-auto shadow-inner">
                      <span className="text-3xl font-mono font-black text-amber-300">{quizScore}</span>
                      <span className="text-[10px] text-emerald-slate-400 font-mono">միավոր / 100</span>
                    </div>

                    <p className="text-xs text-emerald-slate-200 font-sans leading-relaxed">
                      {quizScore >= 80 
                        ? "🏆 Գերազանց արդյունք! Դուք լիովին յուրացրել եք Տնտեսագիտության և Բիզնեսի հիմնային դրույթները։" 
                        : quizScore >= 50 
                          ? "👍 Լավ արդյունք! Դուք ունեք բարարար գիտելիքներ, բայց որոշ կետեր կանոնակարգման կարիք ունեն։" 
                          : "📚 Խորհուրդ է տրվում նորից վերանայել սլայդների նյութերն ու անցնել թեստը կրկին։"}
                    </p>

                    <button 
                      onClick={resetQuiz}
                      className="px-4 py-2 bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold rounded-xl transition shadow hover:shadow-lg"
                    >
                      🔁 Անցնել Թեստը Նորից
                    </button>
                  </div>

                  {/* Detailed review of questions and explanation */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-800 font-serif">
                      📝 Հարցերի Մանրամասն Վերլուծություն և Բացատրություններ
                    </h4>
                    
                    <div className="space-y-3">
                      {QUIZ_QUESTIONS.map((q, idx) => {
                        const userAnswerIdx = userAnswers[q.id];
                        const isCorrect = userAnswerIdx === q.correctIndex;

                        return (
                          <div 
                            key={q.id}
                            className={`p-4 rounded-2xl border transition-all ${
                              isCorrect 
                                ? 'bg-emerald-50/55 border-emerald-200' 
                                : 'bg-rose-50/55 border-rose-200'
                            }`}
                          >
                            <div className="flex gap-2.5 items-start">
                              <span className={`w-5 h-5 rounded hover:scale-105 transition duration-150 flex items-center justify-center font-bold text-[10px] shrink-0 ${
                                isCorrect ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                              }`}>
                                {idx + 1}
                              </span>
                              <div className="space-y-2">
                                <h5 className="font-bold text-xs md:text-sm text-slate-900 leading-snug">
                                  {q.question}
                                </h5>

                                <div className="space-y-1 sm:space-y-0 sm:flex sm:gap-4 text-[11px]">
                                  <span className="block text-slate-600">
                                    Ձեր պատասխանը՝ <strong className={isCorrect ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}>
                                      {q.options[userAnswerIdx]}
                                    </strong>
                                  </span>
                                  {!isCorrect && (
                                    <span className="block text-emerald-850">
                                      Ճիշտ պատասխանը՝ <strong>{q.options[q.correctIndex]}</strong>
                                    </span>
                                  )}
                                </div>

                                <div className="bg-white/70 rounded-lg p-2.5 border border-slate-100 text-[10.5px] text-slate-600 leading-relaxed font-sans">
                                  💡 <strong>Տնտեսական բացատրություն՝</strong> {q.explanation}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </section>

      </main>

      {/* 3. DIGNIFIED BRAND FOOTER */}
      <footer className="bg-emerald-slate-950 text-white py-6 border-t border-emerald-slate-900 select-none print:hidden mt-10" id="brand-footer-panel">
        <div className="w-full max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left space-y-0.5">
            <span className="text-amber-300 font-serif font-black text-sm block">Տնտեսագիտություն և Բիզնեսի Հիմքեր</span>
            <span className="text-[10px] text-emerald-slate-400 font-mono">Ինտերակտիվ Ակադեմիական Պլատֆորմ | ՄՈԴՈՒԼ 1</span>
          </div>

          <div className="flex gap-4 text-xs font-sans text-emerald-slate-300">
            <button 
              onClick={() => { setCurrentView('slides'); handleStopSpeech(); }}
              className={`hover:text-amber-200 transition ${currentView === 'slides' ? 'text-amber-300 font-semibold' : ''}`}
            >
              Դասեր
            </button>
            <span>•</span>
            <button 
              onClick={() => { setCurrentView('document'); handleStopSpeech(); }}
              className={`hover:text-amber-200 transition ${currentView === 'document' ? 'text-amber-300 font-semibold' : ''}`}
            >
              Ամբողջական տեքստ
            </button>
            <span>•</span>
            <button 
              onClick={() => { setCurrentView('quiz'); handleStopSpeech(); }}
              className={`hover:text-amber-200 transition ${currentView === 'quiz' ? 'text-amber-300 font-semibold' : ''}`}
            >
              Թեստավորում
            </button>
          </div>

          <p className="text-[10px] text-emerald-slate-400 font-mono text-center md:text-right">
            Արտադրված է ակադեմիական ուսումնական ծրագրերի համաձայն
          </p>
        </div>
      </footer>

      {/* EXPORT OPTIONS MODAL */}
      {isExportModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in print:hidden">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
            
            {/* Modal Header */}
            <div className="border-b border-slate-100 px-6 py-4 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Download className="w-5 h-5 text-emerald-850" />
                <h3 className="font-serif font-black text-slate-900 text-sm md:text-base">
                  Արտահանել և Պահպանել Սլայդները
                </h3>
              </div>
              <button 
                onClick={() => setIsExportModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              
              <p className="text-xs text-slate-600 leading-relaxed font-sans">
                Դուք կարող եք ներբեռնել այս ուսումնական սլայդաշարը ձեր համակարգչի մեջ՝ անցանց (offline) օգտագործելու համար, կամ պահպանել այն Google Drive-ում։ Ընտրեք ստորև նշված տարբերակներից մեկը.
              </p>

              {/* Option 1: HTML Standalone */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-sans">
                    Տարբերակ 1 — Անցանց Սլայդաշար
                  </span>
                  <h4 className="font-serif font-bold text-slate-900 text-xs md:text-sm">
                    Ներբեռնել որպես Ինտերակտիվ HTML ֆայլ
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-snug font-sans">
                    Ներբեռնում է ամբողջական սլայդաշարի ինտերակտիվ, անցանց աշխատող տարբերակը: Ցանկացած համակարգչում կարող եք բացել առանց ինտերնետի:
                  </p>
                </div>
                <button 
                  onClick={() => {
                    downloadStandaloneSlides();
                  }}
                  className="px-4 py-2 bg-emerald-slate-800 text-white rounded-xl hover:bg-emerald-slate-900 transition text-xs font-bold shrink-0 flex items-center gap-1.5 self-stretch md:self-auto justify-center"
                >
                  <Download className="w-3.5 h-3.5" /> Ներբեռնել HTML
                </button>
              </div>

              {/* Option 2: PDF Printout */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded font-sans">
                    Տարբերակ 2 — PDF / Տպագիր
                  </span>
                  <h4 className="font-serif font-bold text-slate-900 text-xs md:text-sm">
                    Պահպանել որպես PDF Սլայդաշար
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-snug font-sans">
                    Բացում է տպման պատուհանը։ Ընտրեք «Save as PDF» (Պահպանել որպես PDF), կողմնորոշումը դարձրեք հորիզոնական (Landscape) և տեղադրեք սահմանները «Առանց սահմանների» (Margins: None)։
                  </p>
                </div>
                <button 
                  onClick={() => {
                    handlePrint();
                    setIsExportModalOpen(false);
                  }}
                  className="px-4 py-2 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-xl transition text-xs font-bold shrink-0 flex items-center gap-1.5 self-stretch md:self-auto justify-center"
                >
                  <Printer className="w-3.5 h-3.5" /> Տպել / Save as PDF
                </button>
              </div>

              {/* Saved to Drive Help Guide */}
              <div className="bg-emerald-950 border border-emerald-900 text-slate-100 rounded-2xl p-4 space-y-3 font-sans">
                <div className="flex items-center gap-2 text-amber-300 font-serif font-bold text-xs md:text-sm">
                  <Cloud className="w-5 h-5" />
                  Ինչպե՞ս պահպանել Google Drive-ում
                </div>
                <div className="text-[11px] space-y-2 leading-relaxed text-slate-200">
                  <p>
                    <strong>Google Drive-ում պահպանելու համար՝</strong>
                  </p>
                  <ol className="list-decimal list-inside pl-1 space-y-1">
                    <li>Ներբեռնեք սլայդների PDF կամ Ինտերակտիվ HTML ֆայլը ձեր համակարգիչ։</li>
                    <li>Բացեք ձեր բրաուզերով <span className="text-amber-200 underline font-mono">drive.google.com</span> էջը (ձեր Google Drive սկավառակը)։</li>
                    <li>Պարզապես քաշեք և բաց թողեք (Drag &amp; Drop) ներբեռնված ֆայլը Google Drive-ի հիմնական պատուհանի մեջ։</li>
                  </ol>
                  <p className="mt-2 text-slate-350">
                    💡 <strong>Խորհուրդ՝</strong> Պահպանելով PDF տարբերակը Google Drive-ում՝ դուք կկարողանաք հղումով կիսվել ընկերների կամ կոլեգաների հետ, ինչպես նաև բացել այն ցանկացած շարժական սարքից։
                  </p>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="border-t border-slate-100 px-6 py-4 bg-slate-50 flex justify-end">
              <button 
                onClick={() => setIsExportModalOpen(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Փակել երկխոսությունը
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
