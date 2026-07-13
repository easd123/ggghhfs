import { create } from 'zustand';

interface AppState {
  currentUserId: string | null;
  activeServerId: string | null;
  activeChannelId: string | null;
  activeDmUserId: string | null;
  isSidebarOpen: boolean;
  isInviteModalOpen: boolean;
  setIsInviteModalOpen: (open: boolean) => void;
  isSettingsModalOpen: boolean;
  isCreateServerModalOpen: boolean;
  language: 'en' | 'ar';
  noiseSuppressionLevel: 'off' | 'standard' | 'high';
  setNoiseSuppressionLevel: (level: 'off' | 'standard' | 'high') => void;
  setCurrentUserId: (id: string | null) => void;
  setActiveServerId: (id: string | null) => void;
  setActiveChannelId: (id: string | null) => void;
  setActiveDmUserId: (id: string | null) => void;
  toggleSidebar: () => void;
  setSettingsModalOpen: (isOpen: boolean) => void;
  setCreateServerModalOpen: (isOpen: boolean) => void;
  setLanguage: (lang: 'en' | 'ar') => void;
}

export const useStore = create<AppState>((set) => ({
  currentUserId: localStorage.getItem('currentUserId'),
  activeServerId: null,
  activeChannelId: null,
  activeDmUserId: null,
  isSidebarOpen: false, // Default closed on mobile
  isInviteModalOpen: false,
  isSettingsModalOpen: false,
  isCreateServerModalOpen: false,
  language: (localStorage.getItem('language') as 'en' | 'ar') || 'en',
  noiseSuppressionLevel: (localStorage.getItem('noiseSuppressionLevel') as 'off' | 'standard' | 'high') || 'standard',
  setCurrentUserId: (id) => {
    if (id) {
      localStorage.setItem('currentUserId', id);
    } else {
      localStorage.removeItem('currentUserId');
    }
    set({ currentUserId: id });
  },
  setActiveServerId: (id) => set({ activeServerId: id, activeDmUserId: null }),
  setActiveChannelId: (id) => set({ activeChannelId: id }),
  setActiveDmUserId: (id) => set({ activeDmUserId: id, activeServerId: null, activeChannelId: null }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setIsInviteModalOpen: (open: boolean) => set({ isInviteModalOpen: open }),
  setSettingsModalOpen: (isOpen) => set({ isSettingsModalOpen: isOpen }),
  setCreateServerModalOpen: (isOpen) => set({ isCreateServerModalOpen: isOpen }),
  setNoiseSuppressionLevel: (level) => {
    localStorage.setItem('noiseSuppressionLevel', level);
    set({ noiseSuppressionLevel: level });
  },
  setLanguage: (lang) => {
    localStorage.setItem('language', lang);
    set({ language: lang });
  },
}));
