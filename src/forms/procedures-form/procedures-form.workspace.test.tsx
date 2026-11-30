import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ProceduresFormWorkspace from './procedures-form.workspace';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (_key: string, fallback: string) => fallback }),
}));

jest.mock('@openmrs/esm-framework', () => ({
  Workspace2: ({ title, children }) => <div><h1>{title}</h1>{children}</div>,
  ExtensionSlot: ({ state }) => <div data-testid="patient-banner">{state.patientUuid}</div>,
}));

jest.mock('./procedures.form.component', () => ({
  __esModule: true,
  default: ({ patientUuid, initialProcedureConcept, closeWorkspace }) => {
    const { getValues } = require('react-hook-form').useFormContext();
    return (
      <div>
        <div data-testid="patient-uuid">{patientUuid}</div>
        <div data-testid="procedure-uuid">{getValues('procedureCoded')}</div>
        <div data-testid="procedure-display">{initialProcedureConcept?.display}</div>
        <button onClick={closeWorkspace}>Close</button>
      </div>
    );
  },
}));

const order = {
  patient: { uuid: 'order-patient', display: 'Patient' },
  concept: { uuid: 'ordered-concept', display: 'Ordered procedure' },
};

it('uses the order patient and seeds both the displayed concept and form value', () => {
  const closeWorkspace = jest.fn();
  render(
    <ProceduresFormWorkspace
      {...({ closeWorkspace, workspaceProps: { order, patient: { uuid: 'other-patient' } } } as any)}
    />,
  );

  expect(screen.getByRole('heading', { name: 'Record procedure' })).toBeInTheDocument();
  expect(screen.getByTestId('patient-banner')).toHaveTextContent('order-patient');
  expect(screen.getByTestId('patient-uuid')).toHaveTextContent('order-patient');
  expect(screen.getByTestId('procedure-uuid')).toHaveTextContent('ordered-concept');
  expect(screen.getByTestId('procedure-display')).toHaveTextContent('Ordered procedure');
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(closeWorkspace).toHaveBeenCalledWith({ discardUnsavedChanges: true });
});

it('preserves an existing procedure concept when editing', () => {
  const procedure = { procedureCoded: { uuid: 'existing-concept', display: 'Existing procedure' } };
  render(
    <ProceduresFormWorkspace
      {...({
        closeWorkspace: jest.fn(),
        workspaceProps: { order, patient: order.patient, procedure, formContext: 'editing' },
      } as any)}
    />,
  );

  expect(screen.getByRole('heading', { name: 'Edit procedure' })).toBeInTheDocument();
  expect(screen.getByTestId('procedure-uuid')).toHaveTextContent('existing-concept');
  expect(screen.getByTestId('procedure-display')).toHaveTextContent('Existing procedure');
});