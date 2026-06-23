/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent } from '@testing-library/react';

jest.mock('next/router', () => ({ useRouter: jest.fn(() => ({ push: jest.fn(), query: {}, isReady: true })) }));
jest.mock('next-auth/react', () => ({ useSession: jest.fn(() => ({ data: null, status: 'unauthenticated' })) }));

const { WeaponSystemWizard } = require('../components/deck-builder/WeaponSystemWizard');
const { CompoundVariableTab } = require('../components/deck-builder/CompoundVariableTab');

const mockWeaponCard = (id, name, bp) => ({
  cardType: 'weapon',
  cardId: id,
  cardNumber: `W${String(id).padStart(3, '0')}`,
  quantity: 1,
  card: { id, cardNumber: `W${String(id).padStart(3, '0')}`, cardName: name, buildPoint: bp },
});

const deckCards = [
  mockWeaponCard(1, 'Beam Rifle', 80),
  mockWeaponCard(2, 'Beam Saber', 60),
  mockWeaponCard(3, 'Shield', 40),
];

describe('WeaponSystemWizard — 3-step UI', () => {
  it('shows Step 1 of 3 on initial render', () => {
    render(
      <WeaponSystemWizard
        deckCards={deckCards}
        existingSystems={[]}
        supportUnitSlots={[]}
        editingSystem={null}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument();
  });

  it('step 1 Next is disabled when name is empty', () => {
    render(
      <WeaponSystemWizard
        deckCards={deckCards}
        existingSystems={[]}
        supportUnitSlots={[]}
        editingSystem={null}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );
    expect(screen.getByText('Next')).toBeDisabled();
  });

  it('step 1 Next is enabled after entering a name', () => {
    render(
      <WeaponSystemWizard
        deckCards={deckCards}
        existingSystems={[]}
        supportUnitSlots={[]}
        editingSystem={null}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );
    fireEvent.change(screen.getByPlaceholderText(/e\.g\./), { target: { value: 'My System' } });
    expect(screen.getByText('Next')).not.toBeDisabled();
  });

  it('Cancel button on step 1 calls onCancel', () => {
    const onCancel = jest.fn();
    render(
      <WeaponSystemWizard
        deckCards={deckCards}
        existingSystems={[]}
        supportUnitSlots={[]}
        editingSystem={null}
        onConfirm={jest.fn()}
        onCancel={onCancel}
      />
    );
    fireEvent.click(screen.getByText('Cancel'));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe('WeaponSystemWizard — Compound flow', () => {
  function advanceToStep2(name = 'My Compound') {
    // Fill name and advance
    fireEvent.change(screen.getByPlaceholderText(/e\.g\./), { target: { value: name } });
    fireEvent.click(screen.getByText('Next')); // step 1 → 2
  }

  it('shows weapon list on step 2 before primary is selected', () => {
    render(
      <WeaponSystemWizard
        deckCards={deckCards}
        existingSystems={[]}
        supportUnitSlots={[]}
        editingSystem={null}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );
    advanceToStep2();
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument();
    expect(screen.getByText('Beam Rifle')).toBeInTheDocument();
  });

  it('selecting primary weapon shows it in the blue area', () => {
    render(
      <WeaponSystemWizard
        deckCards={deckCards}
        existingSystems={[]}
        supportUnitSlots={[]}
        editingSystem={null}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );
    advanceToStep2();
    // Click "Beam Rifle" row to set as primary
    fireEvent.click(screen.getByText('Beam Rifle'));
    expect(screen.getByText('Primary Weapon')).toBeInTheDocument();
    // The primary area shows the selected weapon
    expect(screen.getAllByText('Beam Rifle').length).toBeGreaterThan(0);
  });

  it('adds sub-weapon by clicking + row and shows it in green area', () => {
    render(
      <WeaponSystemWizard
        deckCards={deckCards}
        existingSystems={[]}
        supportUnitSlots={[]}
        editingSystem={null}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );
    advanceToStep2();
    fireEvent.click(screen.getByText('Beam Rifle')); // set primary (80 BP)
    // Now sub-weapon rows include eligible options (Beam Saber 60 BP, Shield 40 BP)
    // Click "Beam Saber" row button
    const saberBtn = screen.getAllByText('Beam Saber').find(el => el.closest('button'));
    fireEvent.click(saberBtn.closest('button'));
    expect(screen.getByText('Sub-Weapons')).toBeInTheDocument();
  });

  it('Next is disabled on step 2 compound until primary + sub-weapon selected', () => {
    render(
      <WeaponSystemWizard
        deckCards={deckCards}
        existingSystems={[]}
        supportUnitSlots={[]}
        editingSystem={null}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );
    advanceToStep2();
    // Only primary selected, no sub yet
    fireEvent.click(screen.getByText('Beam Rifle'));
    expect(screen.getByText('Next')).toBeDisabled();
  });

  it('completes compound flow and calls onConfirm with correct payload', () => {
    const onConfirm = jest.fn();
    render(
      <WeaponSystemWizard
        deckCards={deckCards}
        existingSystems={[]}
        supportUnitSlots={[]}
        editingSystem={null}
        onConfirm={onConfirm}
        onCancel={jest.fn()}
      />
    );
    advanceToStep2();
    fireEvent.click(screen.getByText('Beam Rifle')); // primary (80 BP)
    // Add Beam Saber as sub-weapon
    const saberBtn = screen.getAllByText('Beam Saber').find(el => el.closest('button'));
    fireEvent.click(saberBtn.closest('button'));
    fireEvent.click(screen.getByText('Next')); // step 2 → 3
    expect(screen.getByText('Step 3 of 3')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    const payload = onConfirm.mock.calls[0][0];
    expect(payload.system.type).toBe('compound');
    expect(payload.system.name).toBe('My Compound');
    expect(payload.system.primaryWeaponId).toBe(1);
    // Beam Saber 60 BP halved → 30 BP
    expect(payload.bpOverrides[2]).toBe(30);
  });

  it('sub-weapons with cost > primary cost do not appear as eligible options', () => {
    render(
      <WeaponSystemWizard
        deckCards={deckCards}
        existingSystems={[]}
        supportUnitSlots={[]}
        editingSystem={null}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );
    advanceToStep2();
    // Select Beam Saber (60 BP) as primary by clicking the row
    fireEvent.click(screen.getByText('Beam Saber'));
    // Beam Rifle (80 BP > 60 BP) should not appear as a sub-weapon option
    // Shield (40 BP ≤ 60 BP) should appear
    expect(screen.queryByText('Beam Rifle')).not.toBeInTheDocument();
    expect(screen.getByText('Shield')).toBeInTheDocument();
  });
});

describe('WeaponSystemWizard — Variable flow', () => {
  function setupVariable(name = 'Variable Build') {
    // Step 1: switch to variable, enter name
    const variableRadio = screen.getByDisplayValue('variable');
    fireEvent.click(variableRadio);
    fireEvent.change(screen.getByPlaceholderText(/e\.g\./), { target: { value: name } });
    fireEvent.click(screen.getByText('Next')); // step 1 → 2
  }

  it('shows Available Weapons section on step 2 for variable', () => {
    render(
      <WeaponSystemWizard
        deckCards={deckCards}
        existingSystems={[]}
        supportUnitSlots={[]}
        editingSystem={null}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );
    setupVariable();
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument();
    expect(screen.getByText('Available Weapons')).toBeInTheDocument();
  });

  it('Next disabled until at least 2 slots selected', () => {
    render(
      <WeaponSystemWizard
        deckCards={deckCards}
        existingSystems={[]}
        supportUnitSlots={[]}
        editingSystem={null}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />
    );
    setupVariable();
    // Select only 1 weapon
    const rifleBtn = screen.getAllByText('Beam Rifle').find(el => el.closest('button'));
    fireEvent.click(rifleBtn.closest('button'));
    expect(screen.getByText('Next')).toBeDisabled();
  });

  it('completes variable flow and calls onConfirm', () => {
    const onConfirm = jest.fn();
    render(
      <WeaponSystemWizard
        deckCards={deckCards}
        existingSystems={[]}
        supportUnitSlots={[]}
        editingSystem={null}
        onConfirm={onConfirm}
        onCancel={jest.fn()}
      />
    );
    setupVariable();
    // Select two weapons
    const rifleBtn = screen.getAllByText('Beam Rifle').find(el => el.closest('button'));
    fireEvent.click(rifleBtn.closest('button'));
    const saberBtn = screen.getAllByText('Beam Saber').find(el => el.closest('button'));
    fireEvent.click(saberBtn.closest('button'));
    fireEvent.click(screen.getByText('Next')); // step 2 → 3
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    const payload = onConfirm.mock.calls[0][0];
    expect(payload.system.type).toBe('variable');
    expect(payload.system.name).toBe('Variable Build');
  });
});

describe('CompoundVariableTab', () => {
  it('calls onSystemDisband when Disband is clicked', () => {
    const onDisband = jest.fn();
    const system = { id: 'sys-1', name: 'Test System', type: 'compound', primaryWeaponId: 1, subWeaponIds: [2] };
    render(
      <CompoundVariableTab
        deckCards={deckCards}
        weaponSystems={[system]}
        onSystemConfirm={jest.fn()}
        onSystemDisband={onDisband}
      />
    );
    fireEvent.click(screen.getByText('Disband'));
    expect(onDisband).toHaveBeenCalledWith('sys-1');
  });

  it('shows wizard when New System is clicked', () => {
    render(
      <CompoundVariableTab
        deckCards={deckCards}
        weaponSystems={[]}
        onSystemConfirm={jest.fn()}
        onSystemDisband={jest.fn()}
      />
    );
    fireEvent.click(screen.getByText('+ New System'));
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument();
  });

  it('shows wizard prefilled with system name when Edit is clicked', () => {
    const system = { id: 'sys-1', name: 'Edit Me', type: 'compound', primaryWeaponId: 1, subWeaponIds: [2] };
    render(
      <CompoundVariableTab
        deckCards={deckCards}
        weaponSystems={[system]}
        onSystemConfirm={jest.fn()}
        onSystemDisband={jest.fn()}
      />
    );
    fireEvent.click(screen.getByText('Edit'));
    // Wizard opens at step 1; the name input should be pre-filled
    expect(screen.getByDisplayValue('Edit Me')).toBeInTheDocument();
  });
});
