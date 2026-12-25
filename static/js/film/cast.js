/**
 * The stick figures: what they look like, what they are called, and things they say in a fight. Colours are for a light
 * page and a dark one.
 */
const INK = ['#1b2036', '#eef2ff'];
const BLUE = ['#2456c9', '#5b8cff'];
const RED = ['#d32f3a', '#f0525c'];
const GOLD = ['#e0ae1a', '#f2c94c'];

export const CAST = {
  doodle: { name: 'Doodle', line: INK, head: ['#ffffff', '#1e293b'], quips: ['he he', 'again!', 'boing', 'hi.', 'oops'] },
  cape: { name: 'Cape Guy', line: BLUE, legs: BLUE, body: BLUE, arms: BLUE, head: '#f3c9a5', eyes: '#1b2036', cape: '#e23b3b', gloves: '#e23b3b', quips: ['Never fear!', 'I meant to do that.', 'I am fine.', 'Watch the cape!'] },
  night: { name: 'Night Guy', line: ['#2b3040', '#7b86a8'], head: ['#2b3040', '#7b86a8'], eyes: '#ffffff', on: 'ears', cape: ['#171b28', '#4b5575'], quips: ['I have a budget.', 'I planned this.', 'I work alone.', 'Too bright.'] },
  web: { name: 'Web Guy', line: RED, legs: ['#2b57c4', '#5b8cff'], body: RED, arms: RED, head: RED, eyes: '#ffffff', on: 'web', quips: ['I do the web!', 'CSS to meet you.', 'It is centred!', 'Works on my machine.'] },
  bald: { name: 'Bald Guy', line: ['#c99a10', '#f2c94c'], body: GOLD, legs: GOLD, arms: GOLD, head: '#f7d3b2', eyes: '#1b2036', cape: ['#f4f5f8', '#ffffff'], gloves: '#d8453c', quips: ['OK.', 'Hm.', 'Is it lunch?'] },
};
