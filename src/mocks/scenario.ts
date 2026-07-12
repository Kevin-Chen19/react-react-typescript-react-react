import { create } from 'zustand';

export type MockScenario = 'normal' | 'slow' | 'offline' | 'random-failure';

interface MockScenarioState {
  scenario: MockScenario;
  setScenario: (scenario: MockScenario) => void;
}

export const useMockScenario = create<MockScenarioState>((set) => ({
  scenario: 'normal',
  setScenario: (scenario) => set({ scenario }),
}));
