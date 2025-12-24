import React from 'react';
import { Pokemon } from '../types';

interface PokemonCardProps {
  pokemon: Pokemon;
}

const TypeBadge = ({ type }: { type: string }) => {
  const colors: Record<string, string> = {
    Normal: 'bg-gray-400',
    Fire: 'bg-orange-500',
    Water: 'bg-blue-500',
    Grass: 'bg-green-500',
    Electric: 'bg-yellow-400 text-black',
    Ice: 'bg-cyan-300 text-black',
    Fighting: 'bg-red-700',
    Poison: 'bg-purple-500',
    Ground: 'bg-yellow-600',
    Flying: 'bg-indigo-300 text-black',
    Psychic: 'bg-pink-500',
    Bug: 'bg-lime-500 text-black',
    Rock: 'bg-yellow-800',
    Ghost: 'bg-purple-800',
    Dragon: 'bg-indigo-600',
  };
  
  return (
    <span className={`px-2 py-0.5 text-[10px] uppercase font-bold rounded ${colors[type] || 'bg-gray-500'} text-white mr-1`}>
      {type}
    </span>
  );
};

export const PokemonCard: React.FC<PokemonCardProps> = ({ pokemon }) => {
  // Use Gen 1 Yellow sprites (they are colorized and look good but retro, or Red/Blue for B&W)
  // Using transparent yellow sprites for best retro-aesthetic balance
  const spriteUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-i/yellow/transparent/${pokemon.speciesId}.png`;

  // Calculate HP percentage or default to 100% if MaxHP unknown (Box mons)
  const maxHp = pokemon.maxHp || pokemon.hp || 1;
  const hpPercent = Math.min((pokemon.hp / maxHp) * 100, 100);

  return (
    <div className="bg-gray-300 text-black rounded-lg p-2 shadow-lg border-b-4 border-r-4 border-gray-500 flex flex-col relative overflow-hidden font-retro text-xs leading-5">
      {/* Header */}
      <div className="flex justify-between items-baseline border-b-2 border-gray-500 pb-1 mb-2">
         <span className="font-bold truncate max-w-[60%] tracking-tight">{pokemon.nickname || pokemon.name}</span>
         <span className="text-gray-700">Lv:{pokemon.level}</span>
      </div>

      <div className="flex gap-2">
        {/* Image */}
        <div className="bg-white border-2 border-gray-500 rounded w-20 h-20 flex-shrink-0 flex items-center justify-center p-1">
            <img 
              src={spriteUrl} 
              alt={pokemon.name} 
              className="w-full h-full object-contain rendering-pixelated" 
              style={{ imageRendering: 'pixelated' }}
            />
        </div>

        {/* Stats */}
        <div className="flex-1 flex flex-col gap-1 justify-center">
          <div className="w-full bg-gray-400 h-2 rounded-full overflow-hidden border border-gray-600">
             <div 
               className="bg-green-600 h-full" 
               style={{ width: `${hpPercent}%` }}
             ></div>
          </div>
          <div className="flex justify-between text-[10px] font-bold">
            {pokemon.maxHp ? (
               <span>HP: {pokemon.hp}/{pokemon.maxHp}</span>
            ) : (
               <span>HP: {pokemon.hp}</span>
            )}
          </div>
          
          <div className="mt-1">
            <TypeBadge type={pokemon.type1} />
            {pokemon.type2 && <TypeBadge type={pokemon.type2} />}
          </div>
        </div>
      </div>

      {/* Moves */}
      <div className="mt-2 bg-white border-2 border-gray-500 rounded p-1 shadow-inner">
        <div className="grid grid-cols-2 gap-x-2 gap-y-0 text-[8px] font-bold">
          {pokemon.moves.map((move, idx) => (
             <div key={idx} className="uppercase truncate">• {move}</div>
          ))}
          {Array.from({ length: 4 - pokemon.moves.length }).map((_, i) => (
            <div key={`empty-${i}`} className="text-gray-300">-</div>
          ))}
        </div>
      </div>
    </div>
  );
};