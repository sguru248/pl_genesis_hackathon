/**
 * EEG Data Utilities
 *
 * Parses and generates sample neural data for demos.
 * Supports basic EEG file format handling.
 */

export interface EEGData {
  channels: string[];
  samplingRate: number;
  duration: number; // seconds
  samples: number[][]; // channels x samples
}

// Standard 10-20 system channel names
const EEG_CHANNELS = ["Fp1", "Fp2", "F3", "F4", "C3", "C4", "P3", "P4", "O1", "O2", "F7", "F8", "T3", "T4", "T5", "T6", "Fz", "Cz", "Pz", "Oz"];

/**
 * Generate realistic synthetic EEG data for demo purposes.
 * Produces signals with alpha, beta, theta, and delta components.
 */
export function generateSampleEEG(
  numChannels = 8,
  durationSec = 10,
  samplingRate = 256
): EEGData {
  const totalSamples = durationSec * samplingRate;
  const channels = EEG_CHANNELS.slice(0, numChannels);
  const samples: number[][] = [];

  for (let ch = 0; ch < numChannels; ch++) {
    const channelData: number[] = [];
    // Each channel has slightly different parameters
    const alphaFreq = 9.5 + Math.random() * 2; // 8-13 Hz
    const betaFreq = 18 + Math.random() * 8;   // 13-30 Hz
    const thetaFreq = 5 + Math.random() * 2;   // 4-8 Hz
    const deltaFreq = 1.5 + Math.random() * 1.5; // 0.5-4 Hz

    const alphaAmp = 15 + Math.random() * 20; // μV
    const betaAmp = 5 + Math.random() * 10;
    const thetaAmp = 8 + Math.random() * 12;
    const deltaAmp = 20 + Math.random() * 30;

    for (let i = 0; i < totalSamples; i++) {
      const t = i / samplingRate;
      const alpha = alphaAmp * Math.sin(2 * Math.PI * alphaFreq * t);
      const beta = betaAmp * Math.sin(2 * Math.PI * betaFreq * t);
      const theta = thetaAmp * Math.sin(2 * Math.PI * thetaFreq * t);
      const delta = deltaAmp * Math.sin(2 * Math.PI * deltaFreq * t);
      const noise = (Math.random() - 0.5) * 5;
      channelData.push(alpha + beta + theta + delta + noise);
    }
    samples.push(channelData);
  }

  return { channels, samplingRate, duration: durationSec, samples };
}

/**
 * Convert EEG data to CSV format for file upload testing
 */
export function eegToCSV(data: EEGData): string {
  const header = ["timestamp", ...data.channels].join(",");
  const rows: string[] = [header];

  const totalSamples = data.duration * data.samplingRate;
  for (let i = 0; i < totalSamples; i++) {
    const t = (i / data.samplingRate).toFixed(6);
    const values = data.samples.map((ch) => ch[i].toFixed(4));
    rows.push([t, ...values].join(","));
  }

  return rows.join("\n");
}

/**
 * Parse a CSV file into EEG data structure
 */
export function parseCSVtoEEG(csv: string): EEGData | null {
  try {
    const lines = csv.trim().split("\n");
    if (lines.length < 2) return null;

    const header = lines[0].split(",");
    const channels = header.slice(1); // skip timestamp column

    const samples: number[][] = channels.map(() => []);

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map(Number);
      for (let ch = 0; ch < channels.length; ch++) {
        samples[ch].push(values[ch + 1] || 0);
      }
    }

    const duration = samples[0].length / 256;

    return {
      channels,
      samplingRate: 256,
      duration,
      samples,
    };
  } catch {
    return null;
  }
}

/**
 * Get flattened sample values for FHE encryption
 */
export function flattenEEGData(data: EEGData): number[] {
  return data.samples.flat();
}
