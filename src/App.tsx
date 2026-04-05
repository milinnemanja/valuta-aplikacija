/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  RefreshCw, 
  Search, 
  TrendingUp, 
  ArrowRightLeft, 
  Coins, 
  Info,
  ChevronDown,
  History,
  Star,
  StarOff
} from 'lucide-react';

interface ExchangeRates {
  [key: string]: number;
}

interface CurrencyInfo {
  code: string;
  name: string;
  flag: string;
}

const CURRENCY_DATA: Record<string, { name: string; flag: string }> = {
  USD: { name: 'Američki Dolar', flag: '🇺🇸' },
  EUR: { name: 'Evro', flag: '🇪🇺' },
  GBP: { name: 'Britanska Funta', flag: '🇬🇧' },
  CHF: { name: 'Švajcarski Franak', flag: '🇨🇭' },
  AUD: { name: 'Australijski Dolar', flag: '🇦🇺' },
  CAD: { name: 'Kanadski Dolar', flag: '🇨🇦' },
  JPY: { name: 'Japanski Jen', flag: '🇯🇵' },
  CNY: { name: 'Kineski Juan', flag: '🇨🇳' },
  RUB: { name: 'Ruska Rublja', flag: '🇷🇺' },
  TRY: { name: 'Turska Lira', flag: '🇹🇷' },
  HUF: { name: 'Mađarska Forinta', flag: '🇭🇺' },
  HRK: { name: 'Hrvatska Kuna', flag: '🇭🇷' },
  BAM: { name: 'Konvertibilna Marka', flag: '🇧🇦' },
  MKD: { name: 'Makedonski Denar', flag: '🇲🇰' },
  RON: { name: 'Rumunski Lej', flag: '🇷🇴' },
  BGN: { name: 'Bugarski Lev', flag: '🇧🇬' },
  AED: { name: 'UAE Dirham', flag: '🇦🇪' },
  SAR: { name: 'Saudijski Rijali', flag: '🇸🇦' },
  NOK: { name: 'Norveška Kruna', flag: '🇳🇴' },
  SEK: { name: 'Švedska Kruna', flag: '🇸🇪' },
  DKK: { name: 'Danska Kruna', flag: '🇩🇰' },
  CZK: { name: 'Češka Kruna', flag: '🇨🇿' },
  PLN: { name: 'Poljski Zlot', flag: '🇵🇱' },
  ILS: { name: 'Izraelski Šekel', flag: '🇮🇱' },
  INR: { name: 'Indijska Rupeja', flag: '🇮🇳' },
  BRL: { name: 'Brazilski Real', flag: '🇧🇷' },
  MXN: { name: 'Meksički Pezos', flag: '🇲🇽' },
  ZAR: { name: 'Južnoafrički Rand', flag: '🇿🇦' },
  RSD: { name: 'Srpski Dinar', flag: '🇷🇸' },
};

export default function App() {
  const [rates, setRates] = useState<ExchangeRates | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [amount, setAmount] = useState<string>("1");
  const [fromCurrency, setFromCurrency] = useState<string>("EUR");
  const [searchTerm, setSearchTerm] = useState("");
  const [favorites, setFavorites] = useState<string[]>(["EUR", "USD", "CHF", "GBP"]);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  useEffect(() => {
    fetchRates();
    const savedFavorites = localStorage.getItem('dinar-kurs-favorites');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  }, []);

  const fetchRates = async () => {
    setLoading(true);
    try {
      // Using a free API for exchange rates relative to RSD
      const response = await fetch('https://open.er-api.com/v6/latest/RSD');
      const data = await response.json();
      
      if (data.result === "success") {
        setRates(data.rates);
        setLastUpdated(new Date(data.time_last_update_utc).toLocaleString('sr-RS'));
        setError(null);
      } else {
        throw new Error("Neuspešno preuzimanje podataka");
      }
    } catch (err) {
      setError("Došlo je do greške prilikom preuzimanja kursne liste. Proverite internet vezu.");
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (code: string) => {
    const newFavorites = favorites.includes(code)
      ? favorites.filter(f => f !== code)
      : [...favorites, code];
    setFavorites(newFavorites);
    localStorage.setItem('dinar-kurs-favorites', JSON.stringify(newFavorites));
  };

  const filteredCurrencies = useMemo(() => {
    if (!rates) return [];
    return Object.keys(rates)
      .filter(code => 
        code !== "RSD" && 
        (code.toLowerCase().includes(searchTerm.toLowerCase()) || 
         (CURRENCY_DATA[code]?.name || "").toLowerCase().includes(searchTerm.toLowerCase()))
      )
      .sort((a, b) => {
        const aFav = favorites.includes(a);
        const bFav = favorites.includes(b);
        if (aFav && !bFav) return -1;
        if (!aFav && bFav) return 1;
        return a.localeCompare(b);
      });
  }, [rates, searchTerm, favorites]);

  const convertToRsd = (val: string, code: string) => {
    if (!rates || !rates[code]) return 0;
    const numAmount = parseFloat(val) || 0;
    // rates[code] is how many units of 'code' per 1 RSD
    // So 1 unit of 'code' = 1 / rates[code] RSD
    return numAmount / rates[code];
  };

  const result = useMemo(() => {
    return convertToRsd(amount, fromCurrency);
  }, [amount, fromCurrency, rates]);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <Coins size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              Dinar<span className="text-blue-600">Kurs</span>
            </h1>
          </div>
          <button 
            onClick={fetchRates}
            disabled={loading}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors disabled:opacity-50"
          >
            <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8">
          
          {/* Converter Section */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-sm border border-slate-200"
            >
              <div className="flex items-center gap-2 mb-4 sm:mb-6 text-slate-500">
                <TrendingUp size={16} className="sm:w-[18px] sm:h-[18px]" />
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider">Brza Konverzija</span>
              </div>

              <div className="space-y-4 sm:space-y-6">
                <div className="space-y-1.5 sm:space-y-2">
                  <label className="text-xs sm:text-sm font-bold text-slate-500 ml-1">Iznos</label>
                  <div className="relative">
                    <input
                      type="number"
                      inputMode="decimal"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full h-14 sm:h-16 px-4 sm:px-6 text-xl sm:text-2xl font-bold bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-xl sm:rounded-2xl outline-none transition-all"
                      placeholder="0.00"
                    />
                    <div className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-lg sm:text-xl pointer-events-none">
                      {fromCurrency}
                    </div>
                  </div>
                </div>

                <div className="flex justify-center -my-2 relative z-10">
                  <div className="bg-white p-1.5 sm:p-2 rounded-full border border-slate-200 shadow-sm">
                    <div className="bg-slate-50 p-1.5 sm:p-2 rounded-full text-slate-400">
                      <ArrowRightLeft size={18} className="rotate-90 sm:w-[20px] sm:h-[20px]" />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <label className="text-xs sm:text-sm font-bold text-slate-500 ml-1">U Srpskim Dinarima</label>
                  <div className="w-full h-16 sm:h-20 px-4 sm:px-6 flex items-center justify-between bg-blue-50 border-2 border-blue-100 rounded-xl sm:rounded-2xl">
                    <div className="text-2xl sm:text-3xl font-black text-blue-700 truncate mr-2">
                      {result.toLocaleString('sr-RS', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2 font-bold text-blue-600 shrink-0">
                      <span className="text-xl sm:text-2xl">🇷🇸</span>
                      <span className="text-lg sm:text-xl">RSD</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 sm:pt-4 flex items-center gap-2 text-[10px] sm:text-xs text-slate-400">
                  <Info size={12} className="sm:w-[14px] sm:h-[14px]" />
                  <span className="truncate">Ažurirano: {lastUpdated || '...'}</span>
                </div>
              </div>
            </motion.div>

            {/* Popular Rates Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {favorites.slice(0, 4).map((code) => (
                <motion.button
                  key={code}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setFromCurrency(code)}
                  className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl border transition-all text-left flex flex-col justify-between min-h-[80px] sm:min-h-[100px] ${
                    fromCurrency === code 
                    ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100" 
                    : "bg-white border-slate-200 text-slate-600 hover:border-blue-200"
                  }`}
                >
                  <div className="text-xl sm:text-2xl">{CURRENCY_DATA[code]?.flag || '🏳️'}</div>
                  <div>
                    <div className="font-bold text-sm sm:text-base leading-tight">{code}</div>
                    <div className={`text-[9px] sm:text-[10px] uppercase font-bold opacity-70 truncate`}>
                      {CURRENCY_DATA[code]?.name || code}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* List Section */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[500px] sm:h-[600px]">
              <div className="p-4 sm:p-6 border-b border-slate-100">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <h2 className="font-bold text-base sm:text-lg text-slate-800 flex items-center gap-2">
                    <History size={18} className="text-blue-500 sm:w-[20px] sm:h-[20px]" />
                    Sve Valute
                  </h2>
                  <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                    {filteredCurrencies.length}
                  </span>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Pretraži valute..."
                    className="w-full pl-9 pr-4 py-2.5 sm:py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:bg-white transition-all text-sm"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-1.5 sm:p-2 space-y-1 custom-scrollbar">
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-4">
                    <RefreshCw size={32} className="animate-spin text-blue-500" />
                    <p className="font-medium">Učitavanje kurseva...</p>
                  </div>
                ) : error ? (
                  <div className="p-8 text-center text-red-500">
                    <p>{error}</p>
                  </div>
                ) : (
                  <AnimatePresence mode="popLayout">
                    {filteredCurrencies.map((code) => (
                      <motion.div
                        layout
                        key={code}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className={`group flex items-center justify-between p-3 rounded-xl transition-all cursor-pointer ${
                          fromCurrency === code ? "bg-blue-50" : "hover:bg-slate-50"
                        }`}
                        onClick={() => setFromCurrency(code)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-xl shadow-inner">
                            {CURRENCY_DATA[code]?.flag || '🏳️'}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800 flex items-center gap-1">
                              {code}
                              {favorites.includes(code) && <Star size={10} className="fill-yellow-400 text-yellow-400" />}
                            </div>
                            <div className="text-[10px] font-medium text-slate-400 uppercase tracking-tight">
                              {CURRENCY_DATA[code]?.name || code}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="font-bold text-slate-700">
                              {(1 / rates![code]).toFixed(2)}
                            </div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase">RSD</div>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(code);
                            }}
                            className="p-2 text-slate-300 hover:text-yellow-400 transition-colors"
                          >
                            {favorites.includes(code) ? <Star size={18} className="fill-yellow-400 text-yellow-400" /> : <StarOff size={18} />}
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-12 py-8 border-t border-slate-200 text-center text-slate-400 text-sm">
        <p>© {new Date().getFullYear()} DinarKurs • Svi podaci su informativnog karaktera</p>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
}
