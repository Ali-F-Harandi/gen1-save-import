import React, { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { PokemonCard } from './components/PokemonCard';
import { TrainerCard } from './components/TrainerCard';
import { Pokedex } from './components/Pokedex';
import { parseSaveFile } from './utils/gen1-parser';
import { analyzeTeam } from './services/gemini';
import { SaveData, AnalysisState } from './types';
import { Bot, Gamepad2, RefreshCw, AlertCircle, HardDrive, BookOpen, User } from 'lucide-react';

type Tab = 'PARTY' | 'POKEDEX' | 'BOXES';

export default function App() {
  const [saveData, setSaveData] = useState<SaveData | null>(null);
  const [analysisState, setAnalysisState] = useState<AnalysisState>(AnalysisState.IDLE);
  const [analysisResult, setAnalysisResult] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('PARTY');

  const handleFileLoaded = (buffer: ArrayBuffer) => {
    try {
      setError(null);
      const data = parseSaveFile(buffer);
      setSaveData(data);
      setAnalysisState(AnalysisState.IDLE);
      setAnalysisResult("");
      setActiveTab('PARTY');
    } catch (e) {
      console.error(e);
      setError("Failed to parse save file. Ensure it is a valid .sav or .srm file from Red, Blue, or Yellow.");
    }
  };

  const handleAnalyze = async () => {
    if (!saveData) return;
    setAnalysisState(AnalysisState.LOADING);
    const result = await analyzeTeam(saveData.party);
    setAnalysisResult(result);
    setAnalysisState(AnalysisState.COMPLETE);
  };

  const reset = () => {
    setSaveData(null);
    setAnalysisState(AnalysisState.IDLE);
    setAnalysisResult("");
    setError(null);
  };

  return (
    <div className="min-h-screen bg-neutral-900 text-gray-100 selection:bg-red-500 selection:text-white pb-20 font-inter">
      
      {/* Header */}
      <header className="bg-red-700 border-b-4 border-red-900 p-4 sticky top-0 z-20 shadow-xl">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
             <Gamepad2 className="w-8 h-8 text-white" />
             <h1 className="text-xl md:text-2xl font-bold text-white font-retro tracking-tighter shadow-black drop-shadow-md">POKÉ-ANALYZER</h1>
          </div>
          {saveData && (
             <button onClick={reset} className="text-xs bg-red-900 hover:bg-red-800 text-white px-3 py-2 rounded font-retro flex items-center gap-2 border-2 border-red-950">
               <RefreshCw className="w-3 h-3" /> EJECT
             </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-6 mt-2">
        
        {/* Error Message */}
        {error && (
          <div className="bg-red-900/50 border border-red-500 text-red-200 p-4 rounded mb-6 flex items-center gap-3">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        {/* View: Upload */}
        {!saveData && (
           <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in">
              <FileUpload onFileLoaded={handleFileLoaded} />
              <div className="mt-8 text-gray-500 text-sm max-w-md text-center">
                 <p className="mb-2">Compatible with .sav files extracted from Gameboy cartridges or emulators.</p>
                 <p>Privacy: Processing is done locally in your browser. Only team summary is sent to AI if you request analysis.</p>
              </div>
           </div>
        )}

        {/* View: Dashboard */}
        {saveData && (
          <div className="space-y-8 animate-fade-in">
            
            {/* Trainer Card (Always Visible) */}
            <TrainerCard data={saveData} />

            {/* Navigation Tabs */}
            <div className="flex justify-center gap-4 border-b border-gray-700 pb-1">
               <button 
                  onClick={() => setActiveTab('PARTY')}
                  className={`px-6 py-3 font-retro text-xs md:text-sm flex items-center gap-2 transition-all rounded-t-lg ${activeTab === 'PARTY' ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
               >
                  <User className="w-4 h-4" /> PARTY
               </button>
               <button 
                  onClick={() => setActiveTab('POKEDEX')}
                  className={`px-6 py-3 font-retro text-xs md:text-sm flex items-center gap-2 transition-all rounded-t-lg ${activeTab === 'POKEDEX' ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
               >
                  <BookOpen className="w-4 h-4" /> POKEDEX
               </button>
               <button 
                  onClick={() => setActiveTab('BOXES')}
                  className={`px-6 py-3 font-retro text-xs md:text-sm flex items-center gap-2 transition-all rounded-t-lg ${activeTab === 'BOXES' ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
               >
                  <HardDrive className="w-4 h-4" /> PC BOXES
               </button>
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
               
               {/* --- PARTY TAB --- */}
               {activeTab === 'PARTY' && (
                 <div className="space-y-8 animate-fade-in">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 font-retro">
                        <span className="w-2 h-6 bg-red-600 rounded-full inline-block"></span>
                        CURRENT PARTY
                      </h3>
                      {saveData.party.length === 0 ? (
                        <div className="text-center p-10 bg-gray-800 rounded-xl">No Pokemon in party.</div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {saveData.party.map((p, idx) => (
                            <PokemonCard key={idx} pokemon={p} />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* AI Analysis Section */}
                    <div className="bg-gradient-to-br from-indigo-900 to-gray-900 rounded-xl p-1 border border-indigo-500/30 shadow-2xl overflow-hidden">
                      <div className="bg-gray-900/90 p-6">
                        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                            <h3 className="text-xl font-bold text-indigo-300 flex items-center gap-2 font-retro">
                              <Bot className="w-6 h-6" />
                              PROFESSOR AI
                            </h3>
                            
                            {analysisState === AnalysisState.IDLE && (
                              <button 
                                onClick={handleAnalyze}
                                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg font-bold transition-all shadow-lg hover:shadow-indigo-500/25 flex items-center gap-2 font-retro text-xs"
                              >
                                RATE MY TEAM
                              </button>
                            )}
                        </div>

                        {analysisState === AnalysisState.LOADING && (
                            <div className="p-8 text-center text-indigo-200 animate-pulse font-retro text-xs">
                              Reading Pokedex data...<br/><br/>Consulting Oak...
                            </div>
                        )}

                        {analysisState === AnalysisState.COMPLETE && (
                            <div className="prose prose-invert prose-p:text-gray-300 max-w-none bg-black/20 p-6 rounded-lg border border-white/5 text-right font-sans" dir="rtl">
                              <div className="whitespace-pre-wrap leading-relaxed">
                                {analysisResult}
                              </div>
                            </div>
                        )}
                      </div>
                    </div>
                 </div>
               )}

               {/* --- POKEDEX TAB --- */}
               {activeTab === 'POKEDEX' && (
                  <div className="animate-fade-in">
                     <Pokedex seen={saveData.pokedexSeen} owned={saveData.pokedexOwned} />
                  </div>
               )}

               {/* --- BOXES TAB --- */}
               {activeTab === 'BOXES' && (
                  <div className="animate-fade-in">
                    <h3 className="text-xl font-bold text-gray-300 mb-6 flex items-center gap-2 font-retro">
                      <HardDrive className="w-6 h-6 text-gray-400" />
                      BILL'S PC
                    </h3>

                    {saveData.boxes.filter(b => b.pokemon.length > 0).length === 0 ? (
                        <div className="text-center p-10 bg-gray-800 rounded-xl text-gray-500">PC Boxes are empty.</div>
                    ) : (
                      <div className="space-y-8">
                          {saveData.boxes.map((box) => (
                            box.pokemon.length > 0 && (
                              <div key={box.id} className="bg-gray-800/30 rounded-xl p-4 border border-gray-700">
                                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-700 pb-2 font-retro">
                                    {box.name} ({box.pokemon.length})
                                  </h4>
                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {box.pokemon.map((p, idx) => (
                                      <PokemonCard key={`${box.id}-${idx}`} pokemon={p} />
                                    ))}
                                  </div>
                              </div>
                            )
                          ))}
                      </div>
                    )}
                  </div>
               )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}