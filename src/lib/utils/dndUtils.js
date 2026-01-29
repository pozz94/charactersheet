// lib/utils/dndUtils.js

// Calculate ability modifier from score
export function calculateModifier(score) {
    const numScore = parseInt(score) || 0;
    return Math.floor((numScore - 10) / 2);
}

// Format modifier as string with + or -
export function formatModifier(modifier) {
    const mod = parseInt(modifier) || 0;
    return mod >= 0 ? `+${mod}` : `${mod}`;
}

// Get the corresponding ability for each skill
export const SKILL_ABILITIES = {
    acrobatics: 'dexterity',
    animalHandling: 'wisdom',
    arcana: 'intelligence',
    athletics: 'strength',
    deception: 'charisma',
    history: 'intelligence',
    insight: 'wisdom',
    intimidation: 'charisma',
    investigation: 'intelligence',
    medicine: 'wisdom',
    nature: 'intelligence',
    perception: 'wisdom',
    performance: 'charisma',
    persuasion: 'charisma',
    religion: 'intelligence',
    sleightOfHand: 'dexterity',
    stealth: 'dexterity',
    survival: 'wisdom'
};