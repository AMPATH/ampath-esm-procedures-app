import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { FormProvider, useForm } from 'react-hook-form';
import ProceduresForm from './procedures.form.component';
import { saveEncounterDiagnoses, saveProcedure, useVisitDiagnosesForEncounter } from './procedures.resource';

global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (_key: string, fallback: string) => fallback }) }));
jest.mock('@openmrs/esm-framework', () => ({
  ResponsiveWrapper: ({ children }) => <>{children}</>,
  showSnackbar: jest.fn(),
  useConfig: () => ({}),
  useLayoutType: () => 'desktop',
}));
jest.mock('./procedures.resource', () => ({
  saveProcedure: jest.fn().mockResolvedValue({}),
  updateProcedure: jest.fn(),
  saveEncounterDiagnoses: jest.fn(),
  useVisitDiagnosesForEncounter: jest.fn(),
  useConceptSearch: () => ({ searchResults: [] }),
  useConceptSearchField: () => ({}),
  useConceptSetMembers: () => ({ members: [] }),
  useMutatePatientProcedures: () => jest.fn(),
  useProcedureTypes: () => ({ procedureTypes: [], isLoading: false }),
}));
jest.mock('../post-procedures/post-procedure.resource', () => ({ updateOrder: jest.fn().mockResolvedValue({}) }));
jest.mock('../../resources/procedures.resources', () => ({ useInvalidateProcedureOrders: () => jest.fn() }));
jest.mock('./concept-search-field/concept-search-field.component', () => ({ ConceptSearchField: () => null }));
jest.mock('./date-time-field/date-time-field.component', () => ({ DateTimeField: () => null }));
jest.mock('../post-procedures/diagnosis-field.component', () => ({
  __esModule: true,
  default: ({ onChange }) => <button type="button" onClick={() => onChange([{ uuid: 'selected', display: 'Selected', rank: 2 }])}>Select diagnosis</button>,
}));

function TestForm() {
  const methods = useForm({ defaultValues: {
    procedureCoded: 'procedure', procedureType: 'type', bodySite: 'site', status: 'status',
    startDateTime: new Date('2026-01-01'), endDateTime: null, diagnoses: [],
  } });
  return (
    <FormProvider {...methods}>
      <ProceduresForm closeWorkspace={jest.fn()} patientUuid="patient" orderUuid="order" encounterUuid="encounter" />
    </FormProvider>
  );
}

describe('visit diagnosis gating', () => {
  beforeEach(() => jest.clearAllMocks());

  it('does not request or save another diagnosis when one exists in the visit', async () => {
    jest.mocked(useVisitDiagnosesForEncounter).mockReturnValue({ diagnoses: [{ uuid: 'existing' }], error: undefined, isLoading: false });
    render(<TestForm />);

    expect(screen.queryByRole('button', { name: 'Select diagnosis' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Save & close' }));
    await waitFor(() => expect(saveProcedure).toHaveBeenCalled());
    expect(saveEncounterDiagnoses).not.toHaveBeenCalled();
  });

  it('saves a selected diagnosis when the visit has none', async () => {
    jest.mocked(useVisitDiagnosesForEncounter).mockReturnValue({ diagnoses: [], error: undefined, isLoading: false });
    render(<TestForm />);

    fireEvent.click(screen.getByRole('button', { name: 'Select diagnosis' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save & close' }));
    await waitFor(() => expect(saveEncounterDiagnoses).toHaveBeenCalledWith(
      'encounter', 'patient', [{ uuid: 'selected', display: 'Selected', rank: 2 }],
    ));
  });

  it('does not save a selection if a visit diagnosis appears before submission', async () => {
    jest.mocked(useVisitDiagnosesForEncounter).mockReturnValue({ diagnoses: [], error: undefined, isLoading: false });
    const { rerender } = render(<TestForm />);
    fireEvent.click(screen.getByRole('button', { name: 'Select diagnosis' }));
    jest.mocked(useVisitDiagnosesForEncounter).mockReturnValue({ diagnoses: [{ uuid: 'existing' }], error: undefined, isLoading: false });
    rerender(<TestForm />);

    fireEvent.click(screen.getByRole('button', { name: 'Save & close' }));
    await waitFor(() => expect(saveProcedure).toHaveBeenCalled());
    expect(saveEncounterDiagnoses).not.toHaveBeenCalled();
  });

  it('blocks saving while visit diagnoses cannot be checked', () => {
    jest.mocked(useVisitDiagnosesForEncounter).mockReturnValue({ diagnoses: [], error: new Error('Failed'), isLoading: false });
    render(<TestForm />);
    expect(screen.getByRole('button', { name: 'Save & close' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Select diagnosis' })).not.toBeInTheDocument();
  });
});