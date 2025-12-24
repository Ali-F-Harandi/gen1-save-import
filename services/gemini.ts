import { GoogleGenAI } from "@google/genai";
import { Pokemon } from "../types";

// In a real scenario, this key comes from process.env.API_KEY
// The developer instructions say "Assume this variable is pre-configured"
const API_KEY = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const analyzeTeam = async (party: Pokemon[]): Promise<string> => {
  if (!party || party.length === 0) return "No team data found.";

  const model = "gemini-3-flash-preview";
  
  const teamDescription = party.map(p => 
    `- ${p.name} (Nickname: ${p.nickname}), Level ${p.level}. Moves: ${p.moves.join(', ')}. Type: ${p.type1}${p.type2 ? '/' + p.type2 : ''}. Stats: HP ${p.maxHp}, Atk ${p.attack}, Def ${p.defense}, Spc ${p.special}, Spd ${p.speed}.`
  ).join('\n');

  const prompt = `
    I am playing Pokemon Generation 1 (Red/Blue/Yellow). 
    Here is my current team from my save file:
    
    ${teamDescription}

    Please provide a fun, strategic analysis of my team in Persian (Farsi).
    Include:
    1. A rating of the team balance (1-10).
    2. Major weaknesses (e.g., weak to Psychic or Ice).
    3. Suggested strategy for the Elite Four.
    4. A "MVP" of the team based on stats/moves.
    
    Keep the tone nostalgic and helpful. Use emojis.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    
    return response.text || "Could not generate analysis.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error connecting to the Pokémon Professor (AI). Please check your connection or API Key.";
  }
};