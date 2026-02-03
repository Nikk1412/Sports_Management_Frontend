export const ALL_SPORTS = [
  "Cricket",
  "Football",
  "Kabaddi",
  "Volleyball",
  "Basketball",
  "Chess",
  "Carrom",
  "Badminton",
  "Table Tennis",
  "Relay-100m",
  "Relay-200m",
  "Relay-400m",
  "Shotput",
] as const;

export type Sport = (typeof ALL_SPORTS)[number];
