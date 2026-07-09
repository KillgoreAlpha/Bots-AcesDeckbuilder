// components/deck-builder/TabBar.tsx
import React from 'react';

export type ActiveTab = 'deck-info' | 'build' | 'terrain' | 'subunit' | 'compound-variable' | 'extras';

interface TabBarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  supportUnitCount: number;
}

const TABS: { id: ActiveTab; label: string; alwaysShow: boolean }[] = [
  { id: 'deck-info', label: 'Deck Info', alwaysShow: true },
  { id: 'terrain', label: 'Terrain', alwaysShow: true },
  { id: 'build', label: 'Build', alwaysShow: true },
  { id: 'subunit', label: 'Subunit', alwaysShow: false },
  { id: 'compound-variable', label: 'Compound/Variable', alwaysShow: true },
  { id: 'extras', label: 'Extras', alwaysShow: true },
];

export function TabBar({ activeTab, setActiveTab, supportUnitCount }: TabBarProps) {
  const visibleTabs = TABS.filter(t => t.alwaysShow || (t.id === 'subunit' && supportUnitCount > 0));

  return (
    <div className="flex border-b mb-6">
      {visibleTabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === tab.id
              ? 'border-primary text-primary'
              : 'border-transparent text-cs-dim hover:text-cs-ghost hover:border-cs-border'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
