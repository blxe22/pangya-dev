export type ClubId = '1W' | '5I' | 'PW' | 'PT';

export interface ClubSpec {
  id: ClubId;
  label: string;
  maxDist: number;
  baseLoftDeg: number;
  icon: string;
}

export const CLUBS: Record<ClubId, ClubSpec> = {
  '1W': {
    id: '1W',
    label: '1W',
    maxDist: 80,
    baseLoftDeg: 13,
    icon: '🏌️',
  },
  '5I': {
    id: '5I',
    label: '5I',
    maxDist: 45,
    baseLoftDeg: 26,
    icon: '⛳',
  },
  PW: {
    id: 'PW',
    label: 'PW',
    maxDist: 25,
    baseLoftDeg: 44,
    icon: '🎯',
  },
  PT: {
    id: 'PT',
    label: 'PUTTER',
    maxDist: 10,
    baseLoftDeg: 0,
    icon: '🏌️',
  },
};

export const CLUB_ORDER: ClubId[] = ['1W', '5I', 'PW', 'PT'];
