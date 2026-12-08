import { describe, expect, it, afterEach } from 'vitest';
import {
  audioEngine,
  clampVolume,
  formatAudioTime,
  playSfx,
  setVolume,
  type SfxKind,
} from '../audioEngine';

describe('audioEngine', () => {
  afterEach(() => {
    audioEngine.stop();
    setVolume(0.7);
  });

  it('clamps volume cleanly between 0 and 1', () => {
    expect(clampVolume(-0.5)).toBe(0);
    expect(clampVolume(0)).toBe(0);
    expect(clampVolume(0.45)).toBe(0.45);
    expect(clampVolume(1)).toBe(1);
    expect(clampVolume(2.8)).toBe(1);
    expect(clampVolume(Number.NaN)).toBe(0.7);
    expect(clampVolume(Number.POSITIVE_INFINITY)).toBe(0.7);

    setVolume(1.5);
    expect(audioEngine.getState().volume).toBe(1);

    setVolume(-1);
    expect(audioEngine.getState().volume).toBe(0);

    setVolume(0.65);
    expect(audioEngine.getState().volume).toBe(0.65);
  });

  it('formats audio time as m:ss and handles invalid inputs safely', () => {
    expect(formatAudioTime(0)).toBe('0:00');
    expect(formatAudioTime(5)).toBe('0:05');
    expect(formatAudioTime(59.9)).toBe('0:59');
    expect(formatAudioTime(60)).toBe('1:00');
    expect(formatAudioTime(125)).toBe('2:05');
    expect(formatAudioTime(601)).toBe('10:01');
    expect(formatAudioTime(-12)).toBe('0:00');
    expect(formatAudioTime(Number.NaN)).toBe('0:00');
    expect(formatAudioTime(Number.POSITIVE_INFINITY)).toBe('0:00');
  });

  it('executes playSfx safely in non-browser (node) environments without throwing', () => {
    const kinds: SfxKind[] = [
      'reveal',
      'golden-pass',
      'vote-tick',
      'vote-end',
      'victory',
    ];

    for (const kind of kinds) {
      expect(() => playSfx(kind)).not.toThrow();
    }
  });

  it('maintains single active track and notifies subscribers on state transitions', () => {
    let notifications = 0;
    const unsubscribe = audioEngine.subscribe(() => {
      notifications += 1;
    });

    audioEngine.playTrack('song-01', './assets/musica/cancion-01.mp3', 0);
    expect(audioEngine.getState().activeTrackId).toBe('song-01');
    expect(audioEngine.getState().isPlaying).toBe(true);

    audioEngine.playTrack('song-02', './assets/musica/cancion-02.mp3', 1);
    expect(audioEngine.getState().activeTrackId).toBe('song-02');
    expect(audioEngine.getState().isPlaying).toBe(true);

    audioEngine.pause();
    expect(audioEngine.getState().isPlaying).toBe(false);

    audioEngine.seek(0.5);
    expect(audioEngine.getState().currentTime).toBe(9);

    audioEngine.stop();
    expect(audioEngine.getState().activeTrackId).toBeNull();
    expect(notifications).toBeGreaterThan(0);

    unsubscribe();
  });
});
