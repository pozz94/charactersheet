// lib/data/characterSheet.js
export const characterDefaults = {
    header: {
        name: '',
        classLevel: '',
        background: '',
        playerName: '',
        race: '',
        alignment: '',
        experiencePoints: ''
    },
    attributes: {
        scores: {
            strength: { score: '10', modifier: '+0' },
            dexterity: { score: '10', modifier: '+0' },
            constitution: { score: '10', modifier: '+0' },
            wisdom: { score: '10', modifier: '+0' },
            intelligence: { score: '10', modifier: '+0' },
            charisma: { score: '10', modifier: '+0' }
        },
        inspiration: false,
        proficiencyBonus: '2',
        savingThrows: {
            strength: { value: '+0', proficient: false },
            dexterity: { value: '+0', proficient: false },
            constitution: { value: '+0', proficient: false },
            wisdom: { value: '+0', proficient: false },
            intelligence: { value: '+0', proficient: false },
            charisma: { value: '+0', proficient: false }
        },
        skills: {
            acrobatics: { value: '+0', proficient: false, expertise: false },
            animalHandling: { value: '+0', proficient: false, expertise: false },
            arcana: { value: '+0', proficient: false, expertise: false },
            athletics: { value: '+0', proficient: false, expertise: false },
            deception: { value: '+0', proficient: false, expertise: false },
            history: { value: '+0', proficient: false, expertise: false },
            insight: { value: '+0', proficient: false, expertise: false },
            intimidation: { value: '+0', proficient: false, expertise: false },
            investigation: { value: '+0', proficient: false, expertise: false },
            medicine: { value: '+0', proficient: false, expertise: false },
            nature: { value: '+0', proficient: false, expertise: false },
            perception: { value: '+0', proficient: false, expertise: false },
            performance: { value: '+0', proficient: false, expertise: false },
            persuasion: { value: '+0', proficient: false, expertise: false },
            religion: { value: '+0', proficient: false, expertise: false },
            sleightOfHand: { value: '+0', proficient: false, expertise: false },
            stealth: { value: '+0', proficient: false, expertise: false },
            survival: { value: '+0', proficient: false, expertise: false }
        },
        passivePerception: '10',
        otherProficiencies: ''
    },
    combat: {
        armorClass: '10',
        initiative: '+0',
        speed: '30',
        maxHp: '10',
        currentHp: '10',
        temporaryHp: '0',
        hitDice: {
            total: '1d8',
            remaining: '1'
        },
        deathSaves: {
            successes: 0,
            failures: 0
        }
    },
    attacks: {
        weapons: [
            { name: '', attackBonus: '', damageType: '' },
            { name: '', attackBonus: '', damageType: '' },
            { name: '', attackBonus: '', damageType: '' }
        ],
        notes: ''
    },
    equipment: {
        currency: {
            cp: '0',
            sp: '0',
            ep: '0',
            gp: '0',
            pp: '0'
        },
        items: ''
    },
    flavor: {
        personality: '',
        ideals: '',
        bonds: '',
        flaws: ''
    },
    features: {
        traits: ''
    }
};