import { GEN1_CHAR_MAP, GEN1_SPECIES_MAP, MOVES_MAP, TYPE_MAP } from '../constants';
import { SaveData, Pokemon, Box } from '../types';

const decodeText = (data: Uint8Array): string => {
  let str = '';
  for (let i = 0; i < data.length; i++) {
    const byte = data[i];
    if (byte === 0x50) break; // Terminator
    // Skip 0x00 or unmapped chars, but always include valid mapped chars
    if (GEN1_CHAR_MAP[byte]) {
      str += GEN1_CHAR_MAP[byte];
    }
  }
  return str;
};

const parseBCD = (data: Uint8Array): number => {
  let result = 0;
  for (let i = 0; i < data.length; i++) {
    result = result * 100 + ((data[i] >> 4) * 10 + (data[i] & 0x0F));
  }
  return result;
};

// Helper to parse bitfields (Badges, Pokedex)
const parseBitfield = (u8: Uint8Array, offset: number, byteCount: number): boolean[] => {
  const flags: boolean[] = [];
  for (let i = 0; i < byteCount; i++) {
    const byte = u8[offset + i];
    for (let bit = 0; bit < 8; bit++) {
      flags.push(((byte >> bit) & 1) === 1);
    }
  }
  return flags;
};

// Helper to parse a list of Pokemon from a box (Current or Stored)
const parsePokemonList = (
  view: DataView,
  u8: Uint8Array,
  count: number,
  speciesIndices: number[],
  monsStartOffset: number,
  otNamesOffset: number,
  nicknamesOffset: number,
  structureType: 'PARTY' | 'BOX'
): Pokemon[] => {
  const result: Pokemon[] = [];
  const structSize = structureType === 'PARTY' ? 44 : 33;
  
  for (let i = 0; i < count; i++) {
    const start = monsStartOffset + (i * structSize);
    
    // Check species match (redundant safety)
    const speciesIndex = speciesIndices[i];
    
    let level = 0;
    let currentHp = 0;
    let maxHp: number | undefined = undefined;
    let attack: number | undefined = undefined;
    let defense: number | undefined = undefined;
    let speed: number | undefined = undefined;
    let special: number | undefined = undefined;
    let type1Id = 0;
    let type2Id = 0;
    let moveIds: number[] = [];

    if (structureType === 'PARTY') {
       // Party Struct
       currentHp = view.getUint16(start + 1, false); // Big Endian
       type1Id = view.getUint8(start + 0x05);
       type2Id = view.getUint8(start + 0x06);
       for(let m=0; m<4; m++) moveIds.push(view.getUint8(start + 0x08 + m));
       level = view.getUint8(start + 0x21);
       maxHp = view.getUint16(start + 0x22, false);
       attack = view.getUint16(start + 0x24, false);
       defense = view.getUint16(start + 0x26, false);
       speed = view.getUint16(start + 0x28, false);
       special = view.getUint16(start + 0x2A, false);
    } else {
       // Box Struct
       currentHp = view.getUint16(start + 1, false);
       level = view.getUint8(start + 0x03);
       type1Id = view.getUint8(start + 0x05);
       type2Id = view.getUint8(start + 0x06);
       for(let m=0; m<4; m++) moveIds.push(view.getUint8(start + 0x08 + m));
    }

    const moves: string[] = [];
    moveIds.forEach(id => {
      if(id !== 0) moves.push(MOVES_MAP[id] || `Move ${id}`);
    });

    const nickOffset = nicknamesOffset + (i * 11);
    const nickBytes = u8.slice(nickOffset, nickOffset + 11);
    const nickname = decodeText(nickBytes);

    const mapData = GEN1_SPECIES_MAP[speciesIndex] || { id: 0, name: 'MissingNo.' };

    result.push({
      index: speciesIndex,
      speciesId: mapData.id,
      name: mapData.name,
      nickname: nickname,
      level: level,
      hp: currentHp,
      maxHp: maxHp,
      moves: moves,
      attack,
      defense,
      speed,
      special,
      type1: TYPE_MAP[type1Id] || 'Normal',
      type2: TYPE_MAP[type2Id] !== TYPE_MAP[type1Id] ? TYPE_MAP[type2Id] : ''
    });
  }
  return result;
};

export const parseSaveFile = (buffer: ArrayBuffer): SaveData => {
  const view = new DataView(buffer);
  const u8 = new Uint8Array(buffer);

  if (buffer.byteLength < 32768) {
     throw new Error("File is too small to be a valid Gen 1 save file (must be at least 32KB).");
  }

  // Offsets
  const PLAYER_NAME_OFFSET = 0x2598;
  const PLAYER_NAME_LENGTH = 11;
  const POKEDEX_OWNED_OFFSET = 0x25A3; // 19 bytes
  const POKEDEX_SEEN_OFFSET = 0x25B6; // 19 bytes
  const MONEY_OFFSET = 0x25F3; // 3 bytes BCD
  const RIVAL_NAME_OFFSET = 0x25F6;
  const BADGES_OFFSET = 0x2602; // 1 byte
  const PLAYER_ID_OFFSET = 0x2605; // 2 bytes (Big Endian usually in save display, effectively)

  // 1. Trainer Info
  const nameBytes = u8.slice(PLAYER_NAME_OFFSET, PLAYER_NAME_OFFSET + PLAYER_NAME_LENGTH);
  const trainerName = decodeText(nameBytes);
  
  const rivalBytes = u8.slice(RIVAL_NAME_OFFSET, RIVAL_NAME_OFFSET + 11);
  const rivalName = decodeText(rivalBytes);

  const trainerId = view.getUint16(PLAYER_ID_OFFSET, false); // Big endian for display ID usually matches save
  
  const moneyBytes = u8.slice(MONEY_OFFSET, MONEY_OFFSET + 3);
  const money = parseBCD(moneyBytes);

  // 2. Badges (Bitfield)
  // Bit 0: Boulder, 1: Cascade, 2: Thunder, 3: Rainbow, 4: Soul, 5: Marsh, 6: Volcano, 7: Earth
  const badgeByte = u8[BADGES_OFFSET];
  const badges: boolean[] = [];
  for(let i=0; i<8; i++) {
    badges.push(((badgeByte >> i) & 1) === 1);
  }

  // 3. Pokedex (152 bits -> 19 bytes)
  // Index 0 is unused? Usually dex starts at 0, but Bulbasaur is #1.
  // Standard logic: Byte 0 Bit 0 = #1 (Bulbasaur), Bit 1 = #2 (Ivysaur)...
  const pokedexOwnedAll = parseBitfield(u8, POKEDEX_OWNED_OFFSET, 19);
  const pokedexSeenAll = parseBitfield(u8, POKEDEX_SEEN_OFFSET, 19);
  
  // Trim to 151 (remove potential padding)
  const pokedexOwned = pokedexOwnedAll.slice(0, 151);
  const pokedexSeen = pokedexSeenAll.slice(0, 151);

  // 4. Parse Party
  const PARTY_COUNT_OFFSET = 0x2F2C;
  const PARTY_SPECIES_OFFSET = 0x2F2D;
  const PARTY_MONS_OFFSET = 0x2F34;
  const PARTY_OT_OFFSET = 0x303C; 
  const PARTY_NICK_OFFSET = 0x307E;
  
  const partyCount = view.getUint8(PARTY_COUNT_OFFSET);
  let party: Pokemon[] = [];
  if (partyCount > 0 && partyCount <= 6) {
    const species: number[] = [];
    for(let i=0; i<partyCount; i++) species.push(view.getUint8(PARTY_SPECIES_OFFSET + i));
    party = parsePokemonList(view, u8, partyCount, species, PARTY_MONS_OFFSET, PARTY_OT_OFFSET, PARTY_NICK_OFFSET, 'PARTY');
  }

  // 5. Parse Boxes
  const boxes: Box[] = [];
  const CURRENT_BOX_NUM_OFFSET = 0x30C0; 
  const CUR_BOX_COUNT_OFFSET = 0x284C;
  const CUR_BOX_SPECIES_OFFSET = 0x284D;
  const CUR_BOX_MONS_OFFSET = 0x2862;
  const CUR_BOX_OT_OFFSET = 0x2D2C;
  const CUR_BOX_NICK_OFFSET = 0x2DCD;
  const BOX_STRUCT_SIZE = 1122;

  const currentBoxId = view.getUint8(CURRENT_BOX_NUM_OFFSET) & 0x7F;
  
  for (let i = 0; i < 12; i++) {
    let boxMons: Pokemon[] = [];
    
    if (i === currentBoxId) {
       const count = view.getUint8(CUR_BOX_COUNT_OFFSET);
       if (count > 0 && count <= 20) {
          const species: number[] = [];
          for(let k=0; k<count; k++) species.push(view.getUint8(CUR_BOX_SPECIES_OFFSET + k));
          boxMons = parsePokemonList(view, u8, count, species, CUR_BOX_MONS_OFFSET, CUR_BOX_OT_OFFSET, CUR_BOX_NICK_OFFSET, 'BOX');
       }
    } else {
       const bankBase = i < 6 ? 0x4000 : 0x6000;
       const relIndex = i % 6;
       const boxOffset = bankBase + (relIndex * BOX_STRUCT_SIZE);
       const count = view.getUint8(boxOffset);
       if (count > 0 && count <= 20) {
          const speciesOffset = boxOffset + 1;
          const monsOffset = boxOffset + 22;
          const otOffset = boxOffset + 22 + (20 * 33);
          const nickOffset = boxOffset + 22 + (20 * 33) + (20 * 11);
          const species: number[] = [];
          for(let k=0; k<count; k++) species.push(view.getUint8(speciesOffset + k));
          boxMons = parsePokemonList(view, u8, count, species, monsOffset, otOffset, nickOffset, 'BOX');
       }
    }
    boxes.push({ id: i, name: `BOX ${i + 1}${i === currentBoxId ? ' (ACTIVE)' : ''}`, pokemon: boxMons });
  }

  return {
    trainerName,
    trainerId,
    money,
    rivalName,
    badges,
    pokedexOwned,
    pokedexSeen,
    party,
    boxes
  };
};