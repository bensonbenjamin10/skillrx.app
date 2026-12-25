/** A sound of ours that came with the app (the music under a film, the small one between scenes), one file per platform. */
export interface Sound {
  /** From the start. Called first inside the doctor's tap, which browsers ask for. */
  start(): void;
  pause(): void;
  resume(): void;
  /** 0 to 1. */
  setVolume(v: number): void;
  release(): void;
}
export type CreateSound = (asset: number, volume: number) => Sound;
