import { Spread } from '../types';

export const SPREADS: Spread[] = [
  {
    id: 'single-card',
    name: 'Card of the Day',
    description: 'A single card for daily focus and guidance.',
    cardCount: 1,
    positions: [
      { title: 'Card of the Day', description: 'The central theme or energy for the day.' }
    ]
  },
  {
    id: 'past-present-future',
    name: 'Past, Present, Future',
    description: 'A three-card spread to understand the flow of events.',
    cardCount: 3,
    positions: [
      { title: 'Past', description: 'Past influences and events that have led to the present.' },
      { title: 'Present', description: 'The current situation and your state of being.' },
      { title: 'Future', description: 'The potential outcome or direction things are heading.' }
    ]
  },
    {
    id: 'situation-obstacle-advice',
    name: 'Situation, Obstacle, Advice',
    description: 'Get clarity on a specific challenge.',
    cardCount: 3,
    positions: [
      { title: 'The Situation', description: 'Represents the core of the matter or your current position.' },
      { title: 'The Obstacle', description: 'Highlights the primary challenge or block you are facing.' },
      { title: 'Advice', description: 'Suggests a course of action or approach to resolve the issue.' }
    ]
  },
  {
    id: 'mind-body-spirit',
    name: 'Mind, Body, Spirit',
    description: 'A check-in for your personal alignment and well-being.',
    cardCount: 3,
    positions: [
      { title: 'Mind', description: 'Your current thoughts, beliefs, and mental state.' },
      { title: 'Body', description: 'Your physical health, energy, and connection to the material world.' },
      { title: 'Spirit', description: 'Your spiritual path, intuition, and higher self.' }
    ]
  },
];
