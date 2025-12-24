import React from 'react';
import { SaveData } from '../types';

interface TrainerCardProps {
  data: SaveData;
}

const BADGE_NAMES = [
  'Boulder Badge',
  'Cascade Badge',
  'Thunder Badge',
  'Rainbow Badge',
  'Soul Badge',
  'Marsh Badge',
  'Volcano Badge',
  'Earth Badge'
];

// URLs for Gen 1 Badge sprites (using msikma/pokesprite raw content for reliability)
const BADGE_URLS = [
  'https://raw.githubusercontent.com/msikma/pokesprite/master/icons/badge/boulder-badge.png',
  'https://raw.githubusercontent.com/msikma/pokesprite/master/icons/badge/cascade-badge.png',
  'https://raw.githubusercontent.com/msikma/pokesprite/master/icons/badge/thunder-badge.png',
  'https://raw.githubusercontent.com/msikma/pokesprite/master/icons/badge/rainbow-badge.png',
  'https://raw.githubusercontent.com/msikma/pokesprite/master/icons/badge/soul-badge.png',
  'https://raw.githubusercontent.com/msikma/pokesprite/master/icons/badge/marsh-badge.png',
  'https://raw.githubusercontent.com/msikma/pokesprite/master/icons/badge/volcano-badge.png',
  'https://raw.githubusercontent.com/msikma/pokesprite/master/icons/badge/earth-badge.png',
];

export const TrainerCard: React.FC<TrainerCardProps> = ({ data }) => {
  return (
    <div className="bg-gray-200 border-4 border-gray-700 rounded-xl overflow-hidden shadow-2xl max-w-2xl mx-auto font-retro">
      {/* Header */}
      <div className="bg-red-600 p-2 text-white text-center border-b-4 border-gray-700">
        <h2 className="text-lg font-bold tracking-widest">TRAINER CARD</h2>
      </div>

      <div className="p-6 flex flex-col md:flex-row gap-8">
        {/* Left: Info */}
        <div className="flex-1 space-y-4">
          <div className="flex justify-between items-end border-b-2 border-gray-400 pb-1">
             <span className="text-gray-600 text-xs">NAME</span>
             <span className="text-lg font-bold text-gray-900">{data.trainerName}</span>
          </div>
          <div className="flex justify-between items-end border-b-2 border-gray-400 pb-1">
             <span className="text-gray-600 text-xs">ID No.</span>
             <span className="text-lg font-bold text-gray-900">{String(data.trainerId).padStart(5, '0')}</span>
          </div>
          <div className="flex justify-between items-end border-b-2 border-gray-400 pb-1">
             <span className="text-gray-600 text-xs">MONEY</span>
             <span className="text-lg font-bold text-gray-900">₽{data.money}</span>
          </div>
          <div className="flex justify-between items-end border-b-2 border-gray-400 pb-1">
             <span className="text-gray-600 text-xs">RIVAL</span>
             <span className="text-lg font-bold text-red-800">{data.rivalName}</span>
          </div>
        </div>

        {/* Right: Picture & Badges */}
        <div className="flex-1 flex flex-col items-center">
           <div className="mb-4 w-24 h-24 bg-white border-4 border-gray-500 rounded flex items-center justify-center shadow-inner">
              {/* Using Showdown sprite for Red/Trainer */}
              <img 
                src="https://play.pokemonshowdown.com/sprites/trainers/red.png" 
                alt="Trainer" 
                className="w-full h-full object-contain rendering-pixelated filter contrast-125"
                style={{ imageRendering: 'pixelated' }}
                onError={(e) => {
                  // Fallback to a pokeball if even Showdown fails
                  (e.target as HTMLImageElement).src = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png";
                }}
              />
           </div>

           <div className="w-full bg-gray-300 p-3 rounded border-2 border-gray-400">
             <h3 className="text-[10px] text-center mb-2 text-gray-600">BADGES</h3>
             <div className="grid grid-cols-4 gap-2 justify-items-center">
               {data.badges.map((hasBadge, idx) => (
                 <div 
                    key={idx} 
                    className={`w-8 h-8 flex items-center justify-center rounded-full transition-all duration-300 ${hasBadge ? 'bg-white shadow-md' : 'bg-gray-400 opacity-20 grayscale'}`}
                    title={BADGE_NAMES[idx]}
                 >
                    <img 
                      src={BADGE_URLS[idx]} 
                      alt={BADGE_NAMES[idx]} 
                      className="w-6 h-6 object-contain rendering-pixelated"
                      style={{ imageRendering: 'pixelated' }}
                      onError={(e) => {
                         // Fallback just in case
                         (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                 </div>
               ))}
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};