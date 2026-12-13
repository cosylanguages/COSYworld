import test from 'node:test';
import assert from 'node:assert/strict';
import { VocabularyEngine } from '../js/vocabulary/vocabulary_engine.js';

test('VocabularyEngine - registers and normalizes monolingual vocabulary database entries', () => {
    const engine = new VocabularyEngine();

    engine.registerVocabularyDict({
        apple: {
            id: 'apple',
            word: 'apple',
            cefr: 'A1',
            category: 'food',
            scene: 'kitchen',
            examples: ['I eat an apple.'],
            related_words: ['fruit'],
            actions: ['eat']
        }
    });

    const entry = engine.getEntry('apple');
    assert.ok(entry);
    assert.equal(entry.word, 'apple');
    assert.equal(entry.cefr, 'A1');
    assert.equal(entry.category, 'food');
    assert.deepEqual(entry.examples, ['I eat an apple.']);
    assert.equal(entry.translations, undefined);
});

test('VocabularyEngine - SM-2 spaced repetition updates mastery and review stats', () => {
    const engine = new VocabularyEngine();
    const stats = engine.recordReview('apple', 5);

    assert.equal(stats.repetition, 1);
    assert.equal(stats.interval, 1);
    assert.equal(engine.getVocabularyMastery('apple'), 20);
});

test('VocabularyEngine - getStats returns per-item and overall mastery', () => {
    const engine = new VocabularyEngine();
    engine.registerVocabularyDict({
        apple: { id: 'apple', word: 'apple', cefr: 'A1', scene: 'kitchen' },
        bread: { id: 'bread', word: 'bread', cefr: 'A1', scene: 'kitchen' }
    });

    assert.deepEqual(engine.getStats('apple'), {
        masteryLevel: 0,
        repetitions: 0,
        interval: 0,
        efactor: 2.5,
        lastReviewed: null
    });

    engine.recordReview('apple', 5);
    const item = engine.getStats('apple');
    assert.equal(item.masteryLevel, 20);
    assert.equal(item.repetitions, 1);

    const overall = engine.getStats();
    assert.equal(overall.totalVocabulary, 2);
    assert.equal(overall.masteredCount, 0);
    assert.equal(overall.averageMastery, 10);
});

test('VocabularyEngine - getStats counts items at 80% mastery or higher', () => {
    const engine = new VocabularyEngine();
    engine.registerVocabularyDict({
        apple: { id: 'apple', word: 'apple' },
        bread: { id: 'bread', word: 'bread' }
    });

    for (let i = 0; i < 4; i += 1) engine.recordReview('bread', 5);
    const overall = engine.getStats();
    assert.equal(overall.totalVocabulary, 2);
    assert.equal(overall.masteredCount, 1);
    assert.equal(overall.averageMastery, 40);
});
