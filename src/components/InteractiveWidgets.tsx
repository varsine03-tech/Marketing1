import React, { useState } from 'react';
import { 
  TrendingDown, TrendingUp, ShieldCheck, Scale, Coins, 
  Building2, Briefcase, Award, CheckCircle2, RefreshCw, 
  Calculator, ShieldAlert, Sparkles, Check, HelpCircle
} from 'lucide-react';

// ==========================================
// 1. DEMAND & SUPPLY SANDBOX (LESSON 1)
// ==========================================
export const DemandSupplySandbox: React.FC = () => {
  const [price, setPrice] = useState<number>(50);
  const [elasticity, setElasticity] = useState<'elastic' | 'inelastic'>('elastic');

  // Calculate quantities based on price and elasticity
  // For elastic: Qd = 100 - P, Qs = P
  // For inelastic: Qd = 70 - 0.3*P, Qs = 30 + 0.4*P
  const qd = elasticity === 'elastic' 
    ? Math.max(0, 100 - price)
    : Math.round(75 - 0.3 * price);

  const qs = elasticity === 'elastic'
    ? price
    : Math.round(25 + 0.5 * price);

  const equilibriumPrice = elasticity === 'elastic' ? 50 : 62;
  const equilibriumQty = elasticity === 'elastic' ? 50 : 56;

  return (
    <div className="bg-emerald-slate-900 text-white rounded-2xl p-6 shadow-xl border border-emerald-slate-800" id="demand-supply-sandbox">
      <div className="flex items-center justify-between mb-4 border-b border-emerald-slate-800 pb-3">
        <h4 className="text-sm font-semibold tracking-wider text-amber-200 uppercase flex items-center gap-2">
          <Scale className="w-4 h-4" /> Գրաֆիկական Սիմուլյատոր
        </h4>
        <div className="flex gap-2">
          <button 
            onClick={() => setElasticity('elastic')}
            className={`px-3 py-1 text-xs rounded-full font-medium transition-all ${
              elasticity === 'elastic' 
                ? 'bg-amber-400 text-slate-950 font-bold shadow' 
                : 'bg-emerald-slate-800 text-emerald-slate-300 hover:bg-emerald-slate-700'
            }`}
          >
            Առաձգական (Շքեղություն)
          </button>
          <button 
            onClick={() => setElasticity('inelastic')}
            className={`px-3 py-1 text-xs rounded-full font-medium transition-all ${
              elasticity === 'inelastic' 
                ? 'bg-amber-400 text-slate-950 font-bold shadow' 
                : 'bg-emerald-slate-800 text-emerald-slate-300 hover:bg-emerald-slate-700'
            }`}
          >
            Ոչ Առաձգական (Դեղ, Հաց)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Left Side: Controls & Numbers */}
        <div className="space-y-4">
          <div>
            <label className="text-xs text-emerald-slate-300 block mb-1">
              Ապրանքի Գինը (P)՝ <span className="text-amber-300 font-mono font-bold text-sm">{price} ֏</span>
            </label>
            <input 
              type="range" 
              min="10" 
              max="90" 
              value={price} 
              onChange={(e) => setPrice(Number(e.target.value))}
              className="w-full accent-amber-400 h-2 bg-emerald-slate-800 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-emerald-slate-400 px-1 mt-1 font-mono">
              <span>Ցածր</span>
              <span>Հավասարակշռություն ({equilibriumPrice} ֏)</span>
              <span>Բարձր</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-slate-950 rounded-xl p-3 border border-emerald-slate-800/50">
              <span className="text-[10px] uppercase tracking-wider text-emerald-slate-400 block mb-1">
                Պահանջարկ (Qd)
              </span>
              <span className="text-lg font-mono font-extrabold text-rose-400 flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4" /> {qd} միավոր
              </span>
              <span className="text-[9px] text-emerald-slate-400 block mt-1 leading-snug">
                {price > equilibriumPrice ? 'Գինը բարձր է. պահանջարկը փոքր է' : price < equilibriumPrice ? 'Գինը ցածր է. պահանջարկը մեծ է' : 'Հավասարակշռված է'}
              </span>
            </div>

            <div className="bg-emerald-slate-950 rounded-xl p-3 border border-emerald-slate-800/50">
              <span className="text-[10px] uppercase tracking-wider text-emerald-slate-400 block mb-1">
                Առաջարկ (Qs)
              </span>
              <span className="text-lg font-mono font-extrabold text-emerald-400 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" /> {qs} միավոր
              </span>
              <span className="text-[9px] text-emerald-slate-400 block mt-1 leading-snug">
                {price > equilibriumPrice ? 'Գինը բարձր է. առաջարկը մեծ է' : price < equilibriumPrice ? 'Գինը ցածր է. առաջարկը փոքր է' : 'Հավասարակշռված է'}
              </span>
            </div>
          </div>

          <div className="bg-amber-400/10 rounded-xl p-3 border border-amber-400/20 text-xs">
            {qd === qs ? (
              <span className="text-amber-200 block font-medium">
                🎯 <strong>Շուկայական հավասարակշռություն!</strong> Գինը {price} ֏ է, ոչ մի դեֆիցիտ կամ ավելցուկ չկա։
              </span>
            ) : qd > qs ? (
              <span className="text-rose-200 block">
                ⚠️ <strong>Դեֆիցիտ (Պակասորդ) ՝ {qd - qs} միավոր!</strong> Սպառողներն ավելի շատ են ուզում գնել, քան արտադրողները պատրաստ են վաճառել։
              </span>
            ) : (
              <span className="text-emerald-200 block">
                📦 <strong>Ավելցուկ՝ {qs - qd} միավոր!</strong> Արտադրողները չափազանց շատ են առաջարկում, ապրանքը կմնա պահեստում։
              </span>
            )}
          </div>
        </div>

        {/* Right Side: Beautiful SVG Graph */}
        <div className="bg-emerald-slate-950 rounded-xl p-2 border border-emerald-slate-800 flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase text-emerald-slate-500 font-bold mb-1">
            ՇՈՒԿԱՅԱԿԱՆ ԿՈՐԵՐԻ ԳՐԱՖԻԿ
          </span>
          <svg viewBox="0 0 160 160" className="w-48 h-48 overflow-visible font-mono">
            {/* Grid Line Axes */}
            <line x1="20" y1="10" x2="20" y2="140" stroke="#334155" strokeWidth="1" />
            <line x1="20" y1="140" x2="150" y2="140" stroke="#334155" strokeWidth="1" />

            {/* Axes Labels */}
            <text x="10" y="15" fill="#94a3b8" fontSize="6">P (Գին)</text>
            <text x="142" y="148" fill="#94a3b8" fontSize="6">Q (Քանակ)</text>

            {/* Curves */}
            {/* Demand Curve (D) - Red */}
            {elasticity === 'elastic' ? (
              <line x1="25" y1="25" x2="135" y2="135" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="1 0" />
            ) : (
              <line x1="45" y1="20" x2="115" y2="140" stroke="#f43f5e" strokeWidth="1.5" />
            )}
            <text x={elasticity === 'elastic' ? "128" : "110"} y={elasticity === 'elastic' ? "125" : "130"} fill="#f43f5e" fontSize="7" fontWeight="bold">D</text>

            {/* Supply Curve (S) - Green */}
            {elasticity === 'elastic' ? (
              <line x1="25" y1="135" x2="135" y2="25" stroke="#10b981" strokeWidth="1.5" />
            ) : (
              <line x1="30" y1="130" x2="130" y2="35" stroke="#10b981" strokeWidth="1.5" />
            )}
            <text x="125" y="32" fill="#10b981" fontSize="7" fontWeight="bold">S</text>

            {/* Current Price Line Dashboard (Dash) */}
            {/* Formula derived dynamically based on price slider */}
            {/* Qd is from left axis to right */}
            {/* Qd intersection on x coordinate = 20 + 1.2 * Qd */}
            {/* Qs intersection on x coordinate = 20 + 1.2 * Qs */}
            {/* Price intersection on y coordinate = 140 - 1.2 * price */}
            {(() => {
              const yVal = 140 - (price * 1.2);
              const xQd = 20 + (qd * 1.2);
              const xQs = 20 + (qs * 1.2);
              const xEquil = 20 + (equilibriumQty * 1.2);
              const yEquil = 140 - (equilibriumPrice * 1.2);

              return (
                <>
                  {/* Equilibrium Dot */}
                  <circle cx={xEquil} cy={yEquil} r="2.5" fill="#f59e0b" />
                  <text x={xEquil + 4} y={yEquil - 4} fill="#f59e0b" fontSize="5" fontWeight="bold">Equilibrium</text>

                  {/* Horizontal line for selected price */}
                  <line x1="20" y1={yVal} x2="140" y2={yVal} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="2 2" opacity="0.7" />
                  
                  {/* Vertical QD lines */}
                  <line x1={xQd} y1={yVal} x2={xQd} y2="140" stroke="#rose-500" strokeWidth="0.5" strokeDasharray="2 2" opacity="0.6" />
                  <circle cx={xQd} cy={yVal} r="2" fill="#ef4444" />
                  <text x={xQd - 2} y={yVal - 4} fill="#f43f5e" fontSize="5" fontWeight="bold">Qd</text>

                  {/* Vertical QS lines */}
                  <line x1={xQs} y1={yVal} x2={xQs} y2="140" stroke="#emerald-500" strokeWidth="0.5" strokeDasharray="2 2" opacity="0.6" />
                  <circle cx={xQs} cy={yVal} r="2" fill="#10b981" />
                  <text x={xQs - 2} y={yVal - 4} fill="#10b981" fontSize="5" fontWeight="bold">Qs</text>
                </>
              );
            })()}
          </svg>
          <div className="flex gap-4 text-[9px] mt-2 font-mono text-emerald-slate-400">
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Պահանջարկ (D)</span>
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Առաջարկ (S)</span>
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Հավասարակշռություն</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 2. MONEY FUNCTIONS COMPARATOR (LESSON 2)
// ==========================================
export const MoneyCompareWidget: React.FC = () => {
  const [selectedFunc, setSelectedFunc] = useState<number>(1);

  const functionsInfo = [
    {
      id: 1,
      title: "1. Փոխանակման միջոց (կանխում է բարտերը)",
      explanation: "Բնութագրում է փողի հիմնական դերը առօրյա առևտրում: Առանց փողի մարդիկ պետք է կատարեին բարտեր (ապրանքափոխանակություն), ինչը պահանջում է կարիքների կրկնակի համընկնում (օրինակ՝ դերձակը պետք է գտնի հացթուխի, որին պետք է վերարկու, որպեսզի հաց ստանա):",
      commodityVal: "Ապրանքային փող (Ոսկի, Արծաթ): Ունի բարձր վստահություն, բայց ծանր է, դժվար է տեղափոխել մեծ չափերով և բաժանել մանր մասերի:",
      fiatVal: "Ֆիատ փող (Թղթադրամ, Քարտ): Չունի ներքին արժեք, բայց չափազանց հեշտ է տեղափոխել, ակնթարթորեն կատարել վճարումներ և բաժանել ցանկացած մանր չափերի:"
    },
    {
      id: 2,
      title: "2. Արժեքի չափման միավոր (գների համեմատում)",
      explanation: "Փողը հանդիսանում է տնտեսական գույքագրման ընդհանուր հայտարար: Այն թույլ է տալիս արտահայտել ցանկացած ապրանքի կամ ծառայության արժեքը մեկ թվով և հեշտությամբ համեմատել տարբեր իրերի օգտակարությունը:",
      commodityVal: "Ապրանքային փող: Դժվարացնում է գների ստանդարտացումը, քանի որ ոսկու կշիռն ու հարգը կարող են տատանվել և պահանջում են անընդհատ ստուգումներ:",
      fiatVal: "Ֆիատ փող: Կազմում է կատարյալ հաշվապահական համակարգ: Գները միանշանակ սահմանվում են ազգային արժույթով (օրինակ՝ ՀՀ դրամով) և հասկանալի են բոլորին:"
    },
    {
      id: 3,
      title: "3. Կուտակման միջոց (խնայողություն)",
      explanation: "Թույլ է տալիս այսօրվա ստացած եկամուտը և ժամանակավոր չիրացված գնողունակությունը տեղափոխել ապագա: Սա թույլ է տալիս երկարաժամկետ ներդրումներ և կայունություն պլանավորել:",
      commodityVal: "Ապրանքային փող: Ոսկին չի փչանում, պահպանում է իր բնական սահմանափակ արժեքը դարերի ընթացքում և պաշտպանված է գնաճից:",
      fiatVal: "Ֆիատ փող: Կարող է ժամանակի ընթացքում կորցնել արժեքը գնաճի (ինֆլյացիայի) պատճառով: Պահանջում է բանկային տոկոսներ կամ ներդրումներ խնայողությունները պահպանելու համար:"
    }
  ];

  const current = functionsInfo.find(f => f.id === selectedFunc) || functionsInfo[0];

  return (
    <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200" id="money-compare-widget">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
        <Coins className="w-5 h-5 text-amber-600 animate-spin-slow" />
        <div>
          <h4 className="text-sm font-bold text-slate-900">Ինտերակտիվ Փողի Գործառույթներ</h4>
          <p className="text-[11px] text-slate-500">Compare Commodity vs. Fiat Money functions</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {functionsInfo.map((f) => (
          <button
            key={f.id}
            onClick={() => setSelectedFunc(f.id)}
            className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-all ${
              selectedFunc === f.id
                ? 'bg-emerald-slate-800 text-white font-semibold'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Գործառույթ {f.id}
          </button>
        ))}
      </div>

      <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 mb-4 transition-all duration-300">
        <h5 className="font-bold text-slate-800 text-xs mb-1.5 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-600"></span> {current.title}
        </h5>
        <p className="text-xs text-slate-600 leading-relaxed font-sans">{current.explanation}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border border-amber-200 bg-amber-50/50 rounded-xl p-3.5 space-y-1">
          <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider flex items-center gap-1">
            ⚜️ Ապրանքային փող
          </span>
          <p className="text-xs text-amber-950 font-sans leading-relaxed">{current.commodityVal}</p>
        </div>

        <div className="border border-emerald-200 bg-emerald-50/50 rounded-xl p-3.5 space-y-1">
          <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider flex items-center gap-1">
            💵 Ֆիատ փող
          </span>
          <p className="text-xs text-emerald-950 font-sans leading-relaxed">{current.fiatVal}</p>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 3. ENTERPRISE FUNCTIONS MATRIX (LESSON 3)
// ==========================================
export const EntrepreneurshipMatrix: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'functions' | 'directions'>('functions');
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  const functionsList = [
    {
      id: 1,
      title: "Ընդհանուր տնտեսական գործառույթ",
      short: "Ապրանքների և ծառայությունների արտադրություն և մատուցում սպառողին։",
      scenario: "Օրինակ՝ Հացաբուլկեղենի արտադրության գործարանը օրական ապահովում է 5,000 բնակչի թարմ սննդով։"
    },
    {
      id: 2,
      title: "Ռեսուրսների օպտիմալ օգտագործում",
      short: "Սահմանափակ ռեսուրսների (ֆինանսական, նյութական) ռացիոնալ և արդյունավետ կիրառում։",
      scenario: "Օրինակ՝ Արտադրությունում նոր ժամանակակից էներգախնայող հաստոցի ներդրումը, որն էլեկտրաէներգիան կրճատում է 30%-ով։"
    },
    {
      id: 3,
      title: "Կազմակերպչական գործառույթ",
      short: "Արտադրության գործոնների առավել արդյունավետ միացում և համախմբում տնտեսական խնդիրներ լուծելու համար։",
      scenario: "Օրինակ՝ Աշխատանքային ժամանակացույցի օպտիմալացում և բաժնի թիմերի աշխատանքի կոորդինացում ERP համակարգով։"
    },
    {
      id: 4,
      title: "Սոցիալական գործառույթ",
      short: "Մարդկանց պահանջմունքների բավարարում, նոր աշխատատեղերի ստեղծում, հարկերի վճարում և կենսամակարդակի բարձրացում։",
      scenario: "Օրինակ՝ Նոր մասնաճյուղի բացումը սահմանամերձ շրջանում, որն ապահովում է 25 տեղացի ընտանիքների մշտական աշխատանքով։"
    },
    {
      id: 5,
      title: "Ստեղծագործական, նորարարական գործառույթ",
      short: "Կազմակերպական-տնտեսական նորարարություն, նոր տեխնոլոգիաների կիրառում՝ նոր արժեք ստեղծելու համար։",
      scenario: "Օրինակ՝ Առաջին անգամ տվյալ շուկայում QR կոդով վճարման կամ էկոլոգիապես մաքուր թղթե փաթեթավորման անցնելը։"
    },
    {
      id: 6,
      title: "Քաղաքական գործառույթ",
      short: "Բարենպաստ միջավայրի ստեղծման համար անհրաժեշտ իրավական կարգավորումների նախաձեռնում։",
      scenario: "Օրինակ՝ Բիզնես ասոցիացիայի հետ համատեղ պետությանը փոքր ձեռնարկատիրության հարկերի պարզեցման առաջարկ ներկայացնելը։"
    }
  ];

  const directionsList = [
    {
      index: "Ուղղություն 1",
      title: "Նորամուծական ծրագրեր",
      exact: "Խնդիրներ, որոնց լուծումները նպաստում են նորամուծական ծրագրերի հաջող իրականացմանը։",
      focus: "R&D հետազոտություններ, ստարտափ գաղափարների փորձարկում, նոր արտադրական մեթոդների ստեղծում։"
    },
    {
      index: "Ուղղություն 2",
      title: "Արդյունավետության ապահովում",
      exact: "Խնդիրներ, որոնց լուծումները ուղղված են ձեռնարկատիրական գործունեության արդյունավետության ապահովմանը։",
      focus: "Ինքնարժեքի կրճատում, աշխատուժի արտադրողականության բարձրացում, մաշվածության նվազեցում։"
    },
    {
      index: "Ուղղություն 3",
      title: "Անխափան իրագործում",
      exact: "Խնդիրներ, որոնց լուծումները նպաստում են ձեռնարկատիրական գործունեության անխափան իրագործմանը։",
      focus: "Ռիսկերի ապահովագրում, մատակարարման շղթաների դիվերսիֆիկացում, իրավաբանական համապատասխանություն։"
    }
  ];

  return (
    <div className="bg-emerald-slate-900 text-white rounded-2xl p-6 shadow-xl border border-emerald-slate-800" id="entrepreneurship-matrix">
      <div className="flex items-center justify-between mb-4 border-b border-emerald-slate-800 pb-3 flex-wrap gap-2">
        <div>
          <h4 className="text-sm font-semibold tracking-wider text-amber-200 uppercase flex items-center gap-1.5">
            <Briefcase className="w-4 h-4" /> Ձեռնարկատիրական Համակարգ
          </h4>
          <p className="text-[10px] text-emerald-slate-300 font-sans mt-0.5">Ինտերակտիվ գործառնական մատրիցա</p>
        </div>
        <div className="flex gap-1.5">
          <button 
            onClick={() => setActiveTab('functions')}
            className={`px-3 py-1 text-xs rounded-lg font-medium transition-all ${
              activeTab === 'functions' 
                ? 'bg-amber-400 text-slate-950 font-bold shadow' 
                : 'bg-emerald-slate-800 text-emerald-slate-300 hover:bg-emerald-slate-700'
            }`}
          >
            6 Գործառույթներ
          </button>
          <button 
            onClick={() => setActiveTab('directions')}
            className={`px-3 py-1 text-xs rounded-lg font-medium transition-all ${
              activeTab === 'directions' 
                ? 'bg-amber-400 text-slate-950 font-bold shadow' 
                : 'bg-emerald-slate-800 text-emerald-slate-300 hover:bg-emerald-slate-700'
            }`}
          >
            3 Խնդրային Ուղղություններ
          </button>
        </div>
      </div>

      {activeTab === 'functions' ? (
        <div>
          <p className="text-[11px] text-emerald-slate-300 mb-3 italic font-sans">
            * Անցկացրեք կուրսորը կամ սեղմեք քարտի վրա՝ իրական գործնական օրինակը տեսնելու համար:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {functionsList.map((f, i) => (
              <div 
                key={f.id}
                onMouseEnter={() => setHoveredCard(f.id)}
                onMouseLeave={() => setHoveredCard(null)}
                onClick={() => setHoveredCard(hoveredCard === f.id ? null : f.id)}
                className={`p-3.5 rounded-xl border transition-all duration-300 cursor-pointer h-36 flex flex-col justify-between ${
                  hoveredCard === f.id 
                    ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-md card-glow' 
                    : 'bg-emerald-slate-950/80 border-emerald-slate-800 text-white hover:border-emerald-slate-600'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={`w-5 h-5 rounded-md flex items-center justify-center font-mono font-bold text-[10px] ${
                      hoveredCard === f.id ? 'bg-slate-950 text-amber-300' : 'bg-emerald-slate-850 text-emerald-300'
                    }`}>
                      {f.id}
                    </span>
                    <h5 className="font-bold text-xs truncate w-11/12">{f.title}</h5>
                  </div>
                  <p className={`text-[11px] leading-snug font-sans font-light line-clamp-3 ${
                    hoveredCard === f.id ? 'text-slate-850' : 'text-emerald-slate-300'
                  }`}>
                    {hoveredCard === f.id ? f.scenario : f.short}
                  </p>
                </div>
                
                <span className={`text-[9px] font-mono mt-2 block font-medium uppercase text-right ${
                  hoveredCard === f.id ? 'text-slate-950 font-bold' : 'text-amber-300/80'
                }`}>
                  {hoveredCard === f.id ? '💡 Գործնական կիրառություն' : '🔍 Տեսնել Սցենարը'}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-[11px] text-emerald-slate-300 mb-2 italic font-sans">
            🎯 Ձեռնարկատիրական գործունեությունը տեղի է ունենում նպատակ-խնդիր-գործառույթ շղթայի տրամաբանության ներքո.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {directionsList.map((d, index) => (
              <div 
                key={index} 
                className="bg-emerald-slate-950 border border-emerald-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3 hover:border-amber-400/50 transition-all"
              >
                <div>
                  <span className="font-mono text-[10px] bg-amber-400/10 text-amber-300 px-2 py-0.5 rounded-full font-bold mb-2 inline-block">
                    {d.index}
                  </span>
                  <h5 className="font-bold text-xs text-white mb-2 font-serif">{d.title}</h5>
                  <p className="text-[11px] text-emerald-slate-300 leading-relaxed font-sans mb-3 text-justify">
                    <strong>Բնորոշում՝</strong> {d.exact}
                  </p>
                </div>
                <div className="bg-emerald-slate-900 rounded-lg p-2.5 border border-emerald-slate-850">
                  <span className="text-[9px] uppercase tracking-wider text-amber-200 block mb-1 font-bold">
                    ⚙️ Ինչի վրա է ֆոկուսը՝
                  </span>
                  <span className="text-[10px] text-emerald-slate-100 block font-sans leading-snug">
                    {d.focus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
// 4. STRATEGIC MANAGEMENT SWOT (LESSON 4)
// ==========================================
export const StrategyStrategicSandbox: React.FC = () => {
  const [swotData, setSwotData] = useState({
    S: "Ուժեղ կողմեր (Strengths)՝ Որակյալ թիմ, նորարարական արտադրանք, ճկունություն, սեփական ինտելեկտուալ սեփականություն։",
    W: "Թույլ կողմեր (Weaknesses)՝ Սահմանափակ բյուջե, ցածր ճանաչելիություն շուկայում, արտադրության փոքր ծավալներ։",
    O: "Հնարավորություններ (Opportunities)՝ Պետական սուբսիդիաներ ձեռներեցներին, էկո-մաքուր ապրանքների պահանջարկի աճ։",
    T: "Վտանգներ (Threats)՝ Խոշոր մրցակիցների ագրեսիվ գովազդ, հումքի գների կտրուկ տատանում, հարկային փոփոխություններ։"
  });

  const stages = [
    { id: 'step1', num: '1', title: "Առաքելության սահմանում", desc: "Կազմակերպության երկարաժամկետ նպատակների և գոյության իմաստի ձևակերպում:" },
    { id: 'step2', num: '2', title: "Միջավայրի վերլուծություն", desc: "Ներքին և արտաքին գործոնների գնահատում (SWOT վերլուծության միջոցով):" },
    { id: 'step3', num: '3', title: "Ռազմավարության ընտրություն", desc: "Նպատակներին հասնելու գլխավոր ուղղության որոշում:" },
    { id: 'step4', num: '4', title: "Ռազմավարության իրականացում", desc: "Մշակված ռազմավարական պլանների վերածում կոնկրետ գործողությունների:" },
    { id: 'step5', num: '5', title: "Վերահսկողություն և գնահատում", desc: "Փաստացի արդյունքների համեմատում նպատակների հետ:" }
  ];

  return (
    <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200" id="strategy-sandbox">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
        <Award className="w-5 h-5 text-amber-600" />
        <div>
          <h4 className="text-sm font-bold text-slate-900">Ռազմավարական Կառավարման Գործիքներ</h4>
          <p className="text-[11px] text-slate-500">SWOT Matrix and Strategic Lifecycle Steps</p>
        </div>
      </div>

      <div className="mb-6">
        <h5 className="text-[11px] uppercase tracking-wider font-bold text-slate-700 mb-3">
          1. SWOT Վերլուծության Ինտերակտիվ Մատրիցա (Internal/External factors)
        </h5>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3.5 space-y-1">
            <span className="font-mono text-xs font-black text-emerald-800 block">S — STRENGTHS (Ուժեղ կողմեր)</span>
            <p className="text-xs text-emerald-950 font-sans leading-relaxed">{swotData.S}</p>
          </div>
          <div className="bg-rose-50 border border-rose-100 rounded-xl p-3.5 space-y-1">
            <span className="font-mono text-xs font-black text-rose-800 block">W — WEAKNESSES (Թույլ կողմեր)</span>
            <p className="text-xs text-rose-950 font-sans leading-relaxed">{swotData.W}</p>
          </div>
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3.5 space-y-1">
            <span className="font-mono text-xs font-black text-blue-800 block">O — OPPORTUNITIES (Հնարավորություններ)</span>
            <p className="text-xs text-blue-950 font-sans leading-relaxed">{swotData.O}</p>
          </div>
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-3.5 space-y-1">
            <span className="font-mono text-xs font-black text-amber-800 block">T — THREATS (Վտանգներ)</span>
            <p className="text-xs text-amber-950 font-sans leading-relaxed">{swotData.T}</p>
          </div>
        </div>
      </div>

      <div>
        <h5 className="text-[11px] uppercase tracking-wider font-bold text-slate-700 mb-3">
          2. Ռազմավարական կառավարման տրամաբանական փուլերի շղթան
        </h5>
        <div className="space-y-2">
          {stages.map((st, i) => (
            <div 
              key={st.id}
              className="flex gap-3 bg-slate-50 border border-slate-100 hover:border-slate-300 rounded-xl p-3 transition-all"
            >
              <div className="w-6 h-6 rounded-full bg-emerald-slate-800 text-amber-300 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                {st.num}
              </div>
              <div>
                <h6 className="text-[11px] font-bold text-slate-900 font-serif leading-none mt-1 flex items-center gap-1.5">
                  {st.title} <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                </h6>
                <p className="text-xs text-slate-600 mt-1 font-sans">{st.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 5. TAX CALCULATOR & RESOURCE BLOCKS (LESSON 5)
// ==========================================
export const TaxCalculatorWidget: React.FC = () => {
  const [revenue, setRevenue] = useState<number>(1000000);
  const [employees, setEmployees] = useState<number>(3);
  const [salaryPerEmployee, setSalaryPerEmployee] = useState<number>(250000);

  // Armenian standard fiscal rates aligned with lesson context
  // Direct tax: Income tax (Եկամտային հարկ) ~ 20% on salaries, Profit/Corporate Tax (Շահութահարկ) ~ 18% on net profits
  // Indirect tax: VAT (ԱԱՀ-Ավելացված արժեքի հարկ) ~ 20% included in prices (or 16.67% of gross consumer retail)
  
  const totalSalaries = employees * salaryPerEmployee;
  const incomeTaxPaid = Math.round(totalSalaries * 0.20); 
  
  // Calculate potential profit tax
  const materialsCost = Math.round(revenue * 0.40); // Estimate materials as 40% of revenue
  const nonSalaryExpenses = materialsCost + 100000; // Fixed costs estimate
  const preTaxProfit = Math.max(0, revenue - totalSalaries - nonSalaryExpenses);
  const profitTaxPaid = Math.round(preTaxProfit * 0.18); 

  const totalDirectTaxes = incomeTaxPaid + profitTaxPaid;
  const vatTaxPaid = Math.round(revenue * 0.20); // standard armenian indirect VAT 20%

  return (
    <div className="bg-emerald-slate-900 text-white rounded-2xl p-6 shadow-xl border border-emerald-slate-800" id="tax-calculator-widget">
      <div className="flex items-center gap-2 mb-4 border-b border-emerald-slate-800 pb-3">
        <Calculator className="w-5 h-5 text-amber-300 animate-pulse" />
        <div>
          <h4 className="text-sm font-semibold tracking-wider text-amber-200 uppercase">
            ՀՀ Հարկերի Սիմուլյատոր
          </h4>
          <p className="text-[10px] text-emerald-slate-300 font-sans">Դաս 5-ին կից ուղղակի և անուղղակի հարկային հաշվիչ</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Simulator controls */}
        <div className="space-y-4">
          <h5 className="text-xs uppercase text-amber-300 font-bold border-l-2 border-amber-300 pl-1.5">
            1. Մուտքագրեք Սցենարը
          </h5>
          <div>
            <label className="text-[10px] text-emerald-slate-300 block mb-1 uppercase tracking-wide">
              Ամսական Հասույթ/Եկամուտ (ՀՀ Դրամ)
            </label>
            <input 
              type="range" 
              min="200000" 
              max="5000000" 
              step="100000"
              value={revenue} 
              onChange={(e) => setRevenue(Number(e.target.value))}
              className="w-full accent-amber-400 h-2 bg-emerald-slate-800 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-amber-200 font-mono font-bold text-xs mt-1 block">{revenue.toLocaleString()} ֏ / ամիս</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-emerald-slate-300 block mb-1 uppercase tracking-wide">
                Աշխատակիցների քանակ
              </label>
              <select
                value={employees}
                onChange={(e) => setEmployees(Number(e.target.value))}
                className="w-full bg-emerald-slate-950 border border-emerald-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none focus:border-amber-400"
              >
                {[1, 2, 3, 5, 10, 15].map((n) => (
                  <option key={n} value={n}>{n} հոգի</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] text-emerald-slate-300 block mb-1 uppercase tracking-wide">
                Միջին աշխատավարձ (կեղտոտ)
              </label>
              <select
                value={salaryPerEmployee}
                onChange={(e) => setSalaryPerEmployee(Number(e.target.value))}
                className="w-full bg-emerald-slate-950 border border-emerald-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none focus:border-amber-400"
              >
                {[150000, 200000, 250000, 350000, 500000].map((s) => (
                  <option key={s} value={s}>{s.toLocaleString()} ֏</option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-emerald-slate-950 rounded-xl p-3 border border-emerald-slate-800 text-[10px] text-emerald-slate-300 space-y-1">
            <span className="font-bold text-amber-200 font-serif block text-xs">ℹ️ Տեսական Ամփոփում ըստ Տեքստի․</span>
            <p><strong>Ուղղակի հարկեր`</strong> Գանձվում են անմիջապես սուբյեկտի եկամտից կամ գույքից (Եկամտային հարկ՝ 20% աշխատավարձերից, Շահութահարկ՝ 18% շահույթից)։</p>
            <p><strong>Անուղղակի հարկեր`</strong> Ներառվում են ապրանքների/ծառայությունների սակագների մեջ, վճարվում են սպառողի կողմից (ԱԱՀ՝ 20%)։</p>
          </div>
        </div>

        {/* Dashboard Results */}
        <div className="space-y-4">
          <h5 className="text-xs uppercase text-amber-300 font-bold border-l-2 border-amber-300 pl-1.5">
            2. Հարկային Հաշվարկներ
          </h5>

          <div className="space-y-3">
            {/* Direct Taxes Block */}
            <div className="bg-emerald-slate-950 rounded-xl p-4 border border-rose-500/20">
              <span className="text-[9px] font-mono tracking-wider text-rose-300 uppercase font-black block mb-2">
                🛑 ՈՒՂՂԱԿԻ ՀԱՐԿԵՐ (Գանձվում են անմիջապես)
              </span>
              <div className="space-y-2 text-xs border-b border-emerald-slate-800 pb-2 mb-2">
                <div className="flex justify-between">
                  <span className="text-emerald-slate-300">Եկամտային Հարկ (20% աշխատավարձից)`</span>
                  <span className="font-mono text-rose-300">-{incomeTaxPaid.toLocaleString()} ֏</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-slate-300">Շահութահարկ (18% մաքուր հասույթից)`</span>
                  <span className="font-mono text-rose-300">-{profitTaxPaid.toLocaleString()} ֏</span>
                </div>
              </div>
              <div className="flex justify-between font-bold">
                <span className="text-white text-xs">Ընդհանուր ուղղակի հարկային բեռ՝</span>
                <span className="font-mono text-rose-400">-{totalDirectTaxes.toLocaleString()} ֏</span>
              </div>
            </div>

            {/* Indirect Taxes Block */}
            <div className="bg-emerald-slate-950 rounded-xl p-4 border border-orange-500/20">
              <span className="text-[9px] font-mono tracking-wider text-orange-300 uppercase font-black block mb-2">
                📦 ԱՆՈՒՂՂԱԿԻ ՀԱՐԿԵՐ (Ներառված գների մեջ)
              </span>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-emerald-slate-300">Ավելացված Արժեքի Հարկ (ԱԱՀ 20%)`</span>
                <span className="font-mono text-orange-300">-{vatTaxPaid.toLocaleString()} ֏</span>
              </div>
              <p className="text-[9px] text-emerald-slate-400 leading-snug">
                * Անուղղակի հարկը վճարվում է վերջնական սպառողի կողմից, սակայն ձեռնարկությունը կազմակերպում է դրա հավաքագրումը և փոխանցումը պետբյուջե:
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 6. FINANCES & RISK SIMULATOR (LESSON 6)
// ==========================================
export const FinanceRiskSimulator: React.FC = () => {
  const [revenue, setRevenue] = useState<number>(3000000);
  const [fixedCosts, setFixedCosts] = useState<number>(800000);
  const [variableCosts, setVariableCosts] = useState<number>(1200000);

  // Risk contingency strategies toggles which prevent or heal loss!
  const [diversified, setDiversified] = useState<boolean>(false);
  const [insured, setInsured] = useState<boolean>(false);
  const [hedged, setHedged] = useState<boolean>(false);
  const [limited, setLimited] = useState<boolean>(false);

  const [crisisAlert, setCrisisAlert] = useState<string | null>(null);
  const [crisisLoss, setCrisisLoss] = useState<number>(0);

  const totalCosts = fixedCosts + variableCosts;
  const baseProfit = revenue - totalCosts;
  const currentProfit = baseProfit - crisisLoss;

  const costProductPercent = totalCosts > 0 ? (revenue / totalCosts) : 0;
  // profitability of product index
  const productProfitability = totalCosts > 0 ? (baseProfit / totalCosts) : 0;

  // Simulate unexpected market hazards
  const triggerCrisis = (type: 'fire' | 'price_drop' | 'currency' | 'credit_default') => {
    let lossAmount = 0;
    let message = "";

    if (type === 'fire') {
      // Fire ruins asset variable/fixed structure
      const baseLoss = 1500000;
      if (insured) {
        lossAmount = 150000; // insurance covers 90%
        message = "🔥 Պահեստի հրդեհ տեղի ունեցավ! Շնորհիվ ԱՊԱՀՈՎԱԳՐՈՒԹՅԱՆ, ապահովագրական ընկերությունը փոխհատուցեց ծախսերի մեծ մասը: Ձեր կորուստը կազմեց ընդամենը 150,000 ֏:";
      } else {
        lossAmount = baseLoss;
        message = "🔥 Պահեստի հրդեհ տեղի ունեցավ! Դուք չունեիք ապահովագրություն, ուստի կորցրեցիք 1,500,000 ֏:";
      }
    } else if (type === 'price_drop') {
      // Price drops
      const baseLoss = 1000000;
      if (diversified) {
        lossAmount = 250000; // diversification reduces vulnerability to single asset category drop
        message = "📉 Շուկայական գնանկում! Շնորհիվ ԴԻՎԵՐՍԻՖԻԿԱՑԻԱՅԻ, այլ ապրանքների հասույթն անփոփոխ մնաց, և կորուստը նվազեցվեց մինչև 250,000 ֏:";
      } else {
        lossAmount = baseLoss;
        message = "📉 Շուկայական գնանկում! Քանի որ ձեր բոլոր ձվերը նույն զամբյուղի մեջ էին, կորուստը կազմեց 1,000,000 ֏:";
      }
    } else if (type === 'currency') {
      // Currency flucts
      const baseLoss = 800000;
      if (hedged) {
        lossAmount = 0;
        message = "💱 Փոխարժեքի տատանում! Շնորհիվ ՀԵՋԱՎՈՐՄԱՆ (Hedging), ֆինանսական գործիքները լիովին պաշտպանեցին ձեզ գնային տատանումներից։ Կորուստը՝ 0 ֏:";
      } else {
        lossAmount = baseLoss;
        message = "💱 Փոխարժեքի տատանում! Դուք չգրանցեցիք ֆորվարդային պայմանագրեր, ուստի կորուստը կազմեց 800,000 ֏:";
      }
    } else if (type === 'credit_default') {
      // Credit limit exceeded
      const baseLoss = 1200000;
      if (limited) {
        lossAmount = 300000; // limit limits the damage cap
        message = "⚖️ Հաճախորդի սնանկացում! Շնորհիվ ԼԻՄԻՏԱՎՈՐՄԱՆ (Սահմանափակման), դուք չէիք տվել վարկավորման մեծ լիմիտներ, և վնասը կանգնեցվեց 300,000 ֏ սահմանում:";
      } else {
        lossAmount = baseLoss;
        message = "⚖️ Հաճախորդի սնանկացում! Դուք չունեիք վարկավորման սահմաններ, ուստի չվճարված դեբիտորական կորուստը ծանր նստեց բյուջեի վրա՝ 1,200,000 ֏:";
      }
    }

    setCrisisLoss(lossAmount);
    setCrisisAlert(message);
  };

  const resetAll = () => {
    setCrisisLoss(0);
    setCrisisAlert(null);
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200" id="finance-risk-simulator">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3 flex-wrap justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <div>
            <h4 className="text-sm font-bold text-slate-900">Ֆինանսների և Ռիսկի Սանդղակ</h4>
            <p className="text-[11px] text-slate-500">Live Cost-Revenue, Profit metrics and Risk mitigation panels</p>
          </div>
        </div>
        <button 
          onClick={resetAll}
          className="flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase font-bold text-slate-800 bg-slate-100 rounded hover:bg-slate-200 transition"
        >
          <RefreshCw className="w-3 h-3" /> Մաքրել
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-4">
        {/* Cost adjustments column */}
        <div className="space-y-3.5 bg-slate-50 p-4 rounded-xl border border-slate-100 col-span-1">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold block mb-1">
            ⚙️ ՖԻՆԱՆՍԱԿԱՆ ՑՈՒՑԱՆԻՇՆԵՐ
          </span>

          <div>
            <label className="text-[10px] text-slate-600 block mb-1">
              Ընդհանուր Եկամուտներ (Հասույթ)` <span className="font-mono text-slate-950 font-bold">{revenue.toLocaleString()} ֏</span>
            </label>
            <input 
              type="range" 
              min="1000000" 
              max="6000000" 
              step="100000"
              value={revenue} 
              onChange={(e) => setRevenue(Number(e.target.value))}
              className="w-full accent-emerald-600 h-1.5 bg-slate-200 rounded"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-600 block mb-1">
              Հաստատուն Ծախսեր (Fixed costs)` <span className="font-mono text-slate-950 font-bold">{fixedCosts.toLocaleString()} ֏</span>
            </label>
            <input 
              type="range" 
              min="200000" 
              max="2000000" 
              step="50000"
              value={fixedCosts} 
              onChange={(e) => setFixedCosts(Number(e.target.value))}
              className="w-full accent-rose-500 h-1.5 bg-slate-200 rounded"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-600 block mb-1">
              Փոփոխուն Ծախսեր (Variable costs)` <span className="font-mono text-slate-950 font-bold">{variableCosts.toLocaleString()} ֏</span>
            </label>
            <input 
              type="range" 
              min="300000" 
              max="3000000" 
              step="50000"
              value={variableCosts} 
              onChange={(e) => setVariableCosts(Number(e.target.value))}
              className="w-full accent-rose-500 h-1.5 bg-slate-200 rounded"
            />
          </div>
        </div>

        {/* Dashboard displays */}
        <div className="space-y-4 col-span-1">
          {/* Profit status */}
          <div className="bg-emerald-slate-900 text-white rounded-xl p-4 border border-emerald-slate-800 flex flex-col justify-between h-[155px]">
            <div>
              <span className="text-[9px] tracking-wider text-emerald-slate-400 uppercase font-bold block mb-1">
                ՇԱՀՈՒՅԹԻ ԲԱՆԱՁԵՎ (Շահույթ = Եկամուտներ - Ծախսեր)
              </span>
              <span className="text-sm font-mono text-amber-200 font-medium block">
                {revenue.toLocaleString()} - {totalCosts.toLocaleString()} ֏
              </span>
            </div>

            <div className="border-t border-emerald-slate-800 pt-2.5 mt-2">
              <span className="text-[9px] tracking-wider text-emerald-slate-400 uppercase font-bold block mb-0.5">
                Կազմակերպության Զուտ Շահույթ
              </span>
              <span className={`text-xl font-mono font-black ${currentProfit >= 0 ? 'text-emerald-400' : 'text-rose-400 animate-pulse'}`}>
                {currentProfit.toLocaleString()} ֏
              </span>
            </div>
          </div>

          {/* Profitability Index Dashboard */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex justify-between items-center">
            <div>
              <span className="text-[9px] uppercase tracking-wider text-slate-500 block font-bold">
                Արտադրանքի Շահութաբերություն՝
              </span>
              <span className="text-xs text-slate-700 leading-none block mt-1 font-sans">
                Կատարված ծախսերի յուրաքանչյուր 1 դրամը բերում է՝
              </span>
            </div>
            <div className="bg-slate-200 font-mono text-center px-2.5 py-1.5 rounded-lg text-slate-800 font-bold block">
              {(productProfitability).toFixed(2)} ֏
            </div>
          </div>
        </div>

        {/* Risk Mitigation panel and Emergency Simulator */}
        <div className="space-y-3.5 bg-slate-50 p-4 rounded-xl border border-slate-200 col-span-1 select-none">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold block mb-1">
            🛡️ ՌԻՍԿԵՐԻ ՆՎԱԶԵՑՄԱՆ 4 ԵՂԱՆԱԿՆԵՐԸ
          </span>

          <div className="space-y-2">
            <button 
              onClick={() => setDiversified(!diversified)}
              className={`w-full text-left text-xs p-2 rounded-lg border transition-all flex items-center justify-between ${
                diversified 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-medium' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${diversified ? 'bg-emerald-600' : 'bg-slate-300'}`}></span>
                Դիվերսիֆիկացիա
              </span>
              {diversified && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
            </button>

            <button 
              onClick={() => setInsured(!insured)}
              className={`w-full text-left text-xs p-2 rounded-lg border transition-all flex items-center justify-between ${
                insured 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-medium' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${insured ? 'bg-emerald-600' : 'bg-slate-300'}`}></span>
                Ապահովագրություն
              </span>
              {insured && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
            </button>

            <button 
              onClick={() => setHedged(!hedged)}
              className={`w-full text-left text-xs p-2 rounded-lg border transition-all flex items-center justify-between ${
                hedged 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-medium' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${hedged ? 'bg-emerald-600' : 'bg-slate-300'}`}></span>
                Հեջավորում (Hedging)
              </span>
              {hedged && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
            </button>

            <button 
              onClick={() => setLimited(!limited)}
              className={`w-full text-left text-xs p-2 rounded-lg border transition-all flex items-center justify-between ${
                limited 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-medium' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${limited ? 'bg-emerald-600' : 'bg-slate-300'}`}></span>
                Լիմիտավորում (Սահմանափակում)
              </span>
              {limited && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
            </button>
          </div>
        </div>
      </div>

      {/* Simulator buttons */}
      <div className="bg-slate-100 rounded-xl p-4 border border-slate-200">
        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold block mb-2.5">
          💥 ՍԻՄՈՒԼԱՑՆԵԼ ԱՆԿԱՆԽԱՏԵՍԵԼԻ ԻՐԱԴԱՐՁՈՒԹՅՈՒՆ
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button 
            onClick={() => triggerCrisis('fire')}
            className="px-3 py-2 text-[11px] font-medium text-amber-950 bg-rose-100 border border-rose-200 rounded-lg hover:bg-rose-200 hover:border-rose-300 transition"
          >
            🔥 Պահեստի հրդեհ
          </button>
          <button 
            onClick={() => triggerCrisis('price_drop')}
            className="px-3 py-2 text-[11px] font-medium text-amber-950 bg-orange-100 border border-orange-200 rounded-lg hover:bg-orange-200 hover:border-orange-300 transition"
          >
            📉 Շուկայական անկում
          </button>
          <button 
            onClick={() => triggerCrisis('currency')}
            className="px-3 py-2 text-[11px] font-medium text-amber-950 bg-blue-100 border border-blue-200 rounded-lg hover:bg-blue-200 hover:border-blue-300 transition"
          >
            💱 Փոխարժեքի տատանում
          </button>
          <button 
            onClick={() => triggerCrisis('credit_default')}
            className="px-3 py-2 text-[11px] font-medium text-amber-950 bg-amber-100 border border-amber-200 rounded-lg hover:bg-amber-200 hover:border-amber-300 transition"
          >
            ⚖️ Գործընկերոջ սնանկացում
          </button>
        </div>
      </div>

      {crisisAlert && (
        <div className="mt-4 p-4 rounded-xl border bg-amber-50 border-amber-200 text-amber-950 animate-fade-in flex gap-2.5 items-start">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-sans leading-relaxed">{crisisAlert}</p>
            <p className="text-xs font-mono font-bold mt-1 text-slate-800">
              Մնացորդային վնաս՝ <span className="text-rose-600">-{crisisLoss.toLocaleString()} ֏</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
