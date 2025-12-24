import React from 'react';

interface PokedexProps {
  seen: boolean[];
  owned: boolean[];
}

export const Pokedex: React.FC<PokedexProps> = ({ seen, owned }) => {
  const pokedexCount = owned.filter(Boolean).length;
  const seenCount = seen.filter(Boolean).length;

  return (
    <div className="bg-red-700 rounded-xl p-2 border-4 border-red-900 shadow-2xl max-w-5xl mx-auto font-retro">
       {/* Pokedex Header */}
       <div className="bg-red-600 text-white p-4 rounded-t-lg flex justify-between items-center border-b-4 border-red-800 mb-4">
          <div className="flex flex-col">
            <span className="text-xs text-red-200 mb-1">POKÉDEX STATUS</span>
            <div className="flex gap-6 text-sm">
               <span>SEEN: {seenCount}</span>
               <span>OWN: {pokedexCount}</span>
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-blue-400 border-4 border-white shadow-[0_0_10px_rgba(59,130,246,0.8)] animate-pulse"></div>
       </div>

       {/* Screen Area */}
       <div className="bg-green-100 rounded-lg p-4 border-4 border-gray-600 shadow-inner h-[600px] overflow-y-auto custom-scrollbar">
          {/* Reduced column count to make items bigger (max 4 columns instead of 5) */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
             {Array.from({ length: 151 }).map((_, i) => {
                const id = i + 1;
                const isSeen = seen[i];
                const isOwned = owned[i];
                const spriteUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-i/yellow/transparent/${id}.png`;
                
                return (
                  <div 
                    key={id} 
                    className={`
                      aspect-square flex flex-col items-center justify-between p-3 rounded-lg border-2 shadow-sm transition-all
                      ${isOwned 
                        ? 'bg-white border-green-600 shadow-green-900/10' 
                        : isSeen 
                          ? 'bg-green-50/50 border-gray-400' 
                          : 'bg-transparent border-transparent opacity-40'
                      }
                    `}
                  >
                     <div className="w-full flex justify-between items-start text-[10px] text-gray-500 font-bold">
                        <span>No.</span>
                        <span>{String(id).padStart(3, '0')}</span>
                     </div>
                     
                     <div className="flex-1 flex items-center justify-center w-full overflow-hidden">
                        {isSeen ? (
                           <img 
                             src={spriteUrl} 
                             alt={`Pokemon ${id}`}
                             className={`w-24 h-24 object-contain rendering-pixelated ${!isOwned ? 'grayscale opacity-60 contrast-125' : ''}`}
                             style={{ imageRendering: 'pixelated' }}
                           />
                        ) : (
                           <div className="text-xl text-gray-400 font-bold">?</div>
                        )}
                     </div>

                     <div className="w-full text-center mt-1">
                        {isOwned ? (
                          <div className="inline-flex items-center gap-1 bg-green-100 text-green-800 px-3 py-1 rounded text-[9px] font-bold border border-green-300">
                             <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                             CAUGHT
                          </div>
                        ) : isSeen ? (
                          <div className="inline-block text-gray-500 text-[9px] font-bold">
                            SEEN
                          </div>
                        ) : (
                          <div className="h-4"></div>
                        )}
                     </div>
                  </div>
                );
             })}
          </div>
       </div>
    </div>
  );
};