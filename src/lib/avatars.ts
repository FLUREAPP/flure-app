export interface AvatarOption {
  id: string;
  name: string;
  bg: string;
  color: string;
  icon: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: 'avatar-1', name: 'Aura', bg: 'bg-blue-500', color: 'text-white', icon: '✨' },
  { id: 'avatar-2', name: 'Nebula', bg: 'bg-indigo-600', color: 'text-white', icon: '🌌' },
  { id: 'avatar-3', name: 'Echo', bg: 'bg-cyan-500', color: 'text-white', icon: '🌊' },
  { id: 'avatar-4', name: 'Zenith', bg: 'bg-sky-600', color: 'text-white', icon: '🏔️' },
  { id: 'avatar-5', name: 'Sol', bg: 'bg-amber-500', color: 'text-white', icon: '☀️' },
  { id: 'avatar-6', name: 'Phoenix', bg: 'bg-rose-500', color: 'text-white', icon: '🔥' },
  { id: 'avatar-7', name: 'Vortex', bg: 'bg-emerald-600', color: 'text-white', icon: '🌀' },
  { id: 'avatar-8', name: 'Lynx', bg: 'bg-teal-600', color: 'text-white', icon: '🐾' },
  { id: 'avatar-9', name: 'Mirage', bg: 'bg-purple-600', color: 'text-white', icon: '🔮' },
  { id: 'avatar-10', name: 'Spectrum', bg: 'bg-violet-500', color: 'text-white', icon: '🎨' },
  { id: 'avatar-11', name: 'Atlas', bg: 'bg-slate-700', color: 'text-white', icon: '🛡️' },
  { id: 'avatar-12', name: 'Nova', bg: 'bg-blue-800', color: 'text-white', icon: '💫' },
];

export function getAvatarById(id?: string): AvatarOption {
  return AVATAR_OPTIONS.find((a) => a.id === id) || AVATAR_OPTIONS[0];
}
