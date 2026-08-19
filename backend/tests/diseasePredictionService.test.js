import assert from 'assert';
import { describe, it } from 'node:test';
import {
  buildDiseasePredictionPrompt,
  parseDiseasePredictionResponse,
} from '../services/diseasePredictionService.js';

describe('Disease Prediction Service', () => {
  it('builds a professional medical prompt with age, gender, and symptoms', () => {
    const prompt = buildDiseasePredictionPrompt({ age: 25, gender: 'male', symptoms: 'fever and headache' });
    assert.ok(prompt.includes('Patient age: 25'));
    assert.ok(prompt.includes('Patient gender: male'));
    assert.ok(prompt.includes('Patient symptoms: fever and headache'));
    assert.ok(prompt.includes('possibleConditions')); 
    assert.ok(prompt.includes('recommendedSpecialist'));
  });

  it('parses valid AI JSON response correctly', () => {
    const aiText = JSON.stringify({
      possibleConditions: ['Influenza', 'Common Cold'],
      severity: 'moderate',
      confidence: '78%',
      recoveryTime: '5 to 7 days',
      recommendedSpecialist: 'General Physician',
      advice: ['Rest', 'Stay hydrated']
    });

    const parsed = parseDiseasePredictionResponse(aiText);
    assert.equal(parsed.possibleConditions.length, 2);
    assert.equal(parsed.severity, 'moderate');
    assert.equal(parsed.confidence, '78%');
    assert.equal(parsed.recommendedSpecialist, 'General Physician');
    assert.deepEqual(parsed.advice, ['Rest', 'Stay hydrated']);
  });

  it('parses JSON data wrapped in extra text', () => {
    const aiText = 'Here is your result:\n' + JSON.stringify({
      possibleConditions: ['Migraine'],
      severity: 'mild',
      confidence: '65%',
      recoveryTime: '1 to 2 days',
      recommendedSpecialist: 'Neurologist',
      advice: ['Avoid bright lights']
    });

    const parsed = parseDiseasePredictionResponse(aiText);
    assert.equal(parsed.possibleConditions[0], 'Migraine');
  });
});
