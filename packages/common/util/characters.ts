/**
 * ROKA P1-02: character classes and name rules, shared by client and server.
 * Class names come from the master prompt section 3. Demon is listed but locked ("coming soon").
 */

export type CharacterClassId = 'knight' | 'archer' | 'mage' | 'priest' | 'demon';

export interface CharacterClass {
    id: CharacterClassId;
    name: string;
    description: string;
    locked: boolean;
}

export interface CharacterSummary {
    name: string;
    charClass: CharacterClassId;
}

export const MAX_CHARACTERS = 3;

export const CHARACTER_CLASSES: CharacterClass[] = [
    {
        id: 'knight',
        name: 'Holy Sword Knight',
        description: 'Sword, spear and shield. STR / VIT / AGI / DEX.',
        locked: false
    },
    {
        id: 'archer',
        name: 'Wind Elf Archer',
        description: 'Bow, longbow, crossbow. DEX / AGI / LUK.',
        locked: false
    },
    {
        id: 'mage',
        name: 'Royal Arcane Mage',
        description: 'Staff and book. INT / DEX. Fire, ice, lightning, earth, arcane.',
        locked: false
    },
    {
        id: 'priest',
        name: 'Divine Priest',
        description: 'Staff, mace, holy book. INT / VIT / DEX. Support and heal.',
        locked: false
    },
    {
        id: 'demon',
        name: 'Abyss Demon',
        description: 'Coming soon.',
        locked: true
    }
];

export let isSelectableClass = (id: unknown): id is CharacterClassId =>
    CHARACTER_CLASSES.some((c) => c.id === id && !c.locked);

/** 3 to 16 letters/digits/underscore, must start with a letter. Lower-cased by the server. */
export let isValidCharacterName = (name: unknown): name is string =>
    typeof name === 'string' && /^[a-z][a-z0-9_]{2,15}$/.test(name);
