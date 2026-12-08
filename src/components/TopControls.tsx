import { memo } from 'react';
import { RotateCcw, Snowflake, Volume2, VolumeX } from 'lucide-react';
import { useAudioState } from '../services/audioEngine';

export interface TopControlsProps {
  floatersEnabled: boolean;
  onToggleFloaters: () => void;
  onResetGala: () => void;
}

export const TopControls = memo(function TopControls({
  floatersEnabled,
  onToggleFloaters,
  onResetGala,
}: TopControlsProps) {
  const audio = useAudioState();
  const volumePercent = Math.round(audio.volume * 100);

  return (
    <section className="gala-section" aria-label="Controles generales de audio y gala">
      <div className="top-controls">
        <div className="volume-control">
          <label htmlFor="master-volume-slider" className="volume-control__label">
            {volumePercent === 0 ? (
              <VolumeX size={18} className="text-crimson" aria-hidden="true" />
            ) : (
              <Volume2 size={18} className="text-gold" aria-hidden="true" />
            )}
            <span>Volumen general</span>
          </label>

          <input
            id="master-volume-slider"
            type="range"
            className="volume-slider"
            min={0}
            max={100}
            step={1}
            value={volumePercent}
            onChange={(e) => audio.setVolume(Number(e.target.value) / 100)}
            aria-label="Volumen general de música y efectos navideños"
          />

          <span className="volume-control__value">{volumePercent}%</span>
        </div>

        <div className="top-controls__actions">
          <button
            type="button"
            className="btn btn--glass btn--sm"
            onClick={onToggleFloaters}
            aria-pressed={floatersEnabled}
          >
            <Snowflake size={15} aria-hidden="true" />
            <span>{floatersEnabled ? 'Efectos: Activos' : 'Efectos: Pausados'}</span>
          </button>

          <button
            type="button"
            className="btn btn--glass btn--sm"
            onClick={onResetGala}
            title="Reiniciar revelaciones, notas y torneo"
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Reiniciar gala</span>
          </button>
        </div>
      </div>
    </section>
  );
});
