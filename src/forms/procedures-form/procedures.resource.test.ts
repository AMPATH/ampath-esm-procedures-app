import { openmrsFetch, restBaseUrl } from '@openmrs/esm-framework';
import useSWR from 'swr';
import { saveEncounterDiagnoses, saveProcedure, updateProcedure, useVisitDiagnosesForEncounter } from './procedures.resource';

jest.mock('@openmrs/esm-framework', () => ({
  openmrsFetch: jest.fn(),
  restBaseUrl: '/openmrs/ws/rest/v1',
}));
jest.mock('swr', () => ({ __esModule: true, default: jest.fn() }));

describe('visit diagnosis lookup', () => {
  beforeEach(() => jest.clearAllMocks());

  it('finds diagnoses on another non-voided encounter in the same visit', () => {
    jest.mocked(useSWR).mockReturnValue({
      data: { data: {
        diagnoses: [],
        visit: { encounters: [
          { uuid: 'order-encounter', diagnoses: [] },
          { uuid: 'other-encounter', diagnoses: [{ uuid: 'diagnosis' }] },
        ] },
      } },
      isLoading: false,
    } as never);

    expect(useVisitDiagnosesForEncounter('order-encounter').diagnoses).toEqual([{ uuid: 'diagnosis' }]);
    expect(useSWR).toHaveBeenCalledWith(
      `${restBaseUrl}/encounter/order-encounter?v=custom:(uuid,diagnoses:(uuid,voided),visit:(uuid,encounters:(uuid,voided,diagnoses:(uuid,voided))))`,
      openmrsFetch,
    );
  });

  it('ignores voided diagnoses and encounters and deduplicates diagnoses', () => {
    jest.mocked(useSWR).mockReturnValue({
      data: { data: {
        diagnoses: [{ uuid: 'active' }, { uuid: 'voided', voided: true }],
        visit: { encounters: [
          { diagnoses: [{ uuid: 'active' }, { uuid: 'other-voided', voided: true }] },
          { voided: true, diagnoses: [{ uuid: 'voided-encounter-diagnosis' }] },
        ] },
      } },
      isLoading: false,
    } as never);

    expect(useVisitDiagnosesForEncounter('encounter').diagnoses).toEqual([{ uuid: 'active' }]);
  });

  it('falls back to the order encounter if it has no visit', () => {
    jest.mocked(useSWR).mockReturnValue({
      data: { data: { diagnoses: [{ uuid: 'encounter-diagnosis' }], visit: null } },
      isLoading: false,
    } as never);

    expect(useVisitDiagnosesForEncounter('encounter').diagnoses).toEqual([{ uuid: 'encounter-diagnosis' }]);
  });

  it('waits for the lookup and reports errors without assuming there are no diagnoses', () => {
    jest.mocked(useSWR).mockReturnValue({ data: undefined, isLoading: false } as never);
    expect(useVisitDiagnosesForEncounter('encounter').isLoading).toBe(true);
    expect(useVisitDiagnosesForEncounter(undefined).isLoading).toBe(false);
    expect(useSWR).toHaveBeenLastCalledWith(null, openmrsFetch);

    const error = new Error('Failed to load');
    jest.mocked(useSWR).mockReturnValue({ data: undefined, error, isLoading: false } as never);
    expect(useVisitDiagnosesForEncounter('encounter')).toMatchObject({ error, isLoading: false });
  });
});

describe('procedure persistence', () => {
  const payload = {
    patient: 'patient-uuid',
    procedureCoded: 'procedure-concept',
    procedureType: 'procedure-type',
    bodySite: 'body-site',
    status: 'status-concept',
    startDateTime: '2026-01-01T10:00:00+00:00',
    endDateTime: '2026-01-01T11:00:00+00:00',
    notes: 'Procedure notes',
    duration: 60,
    durationUnit: 'minutes',
  };

  beforeEach(() => jest.clearAllMocks());

  it('posts the procedure details when creating', async () => {
    await saveProcedure(payload);
    expect(openmrsFetch).toHaveBeenCalledWith(`${restBaseUrl}/procedure`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload,
    });
  });

  it('posts the procedure details to the existing procedure when editing', async () => {
    await updateProcedure('procedure-uuid', payload);
    expect(openmrsFetch).toHaveBeenCalledWith(`${restBaseUrl}/procedure/procedure-uuid`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload,
    });
  });

  it('posts coded diagnosis UUIDs as strings to the encounter', async () => {
    await saveEncounterDiagnoses('encounter-uuid', 'patient-uuid', [{ uuid: 'diagnosis-1' }, { uuid: 'diagnosis-2' }]);

    expect(openmrsFetch).toHaveBeenCalledWith(`${restBaseUrl}/encounter/encounter-uuid`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: {
        diagnoses: [
          {
            patient: 'patient-uuid',
            condition: null,
            encounter: 'encounter-uuid',
            diagnosis: { coded: 'diagnosis-1' },
            certainty: 'CONFIRMED',
            rank: 1,
          },
          {
            patient: 'patient-uuid',
            condition: null,
            encounter: 'encounter-uuid',
            diagnosis: { coded: 'diagnosis-2' },
            certainty: 'CONFIRMED',
            rank: 2,
          },
        ],
      },
    });
  });
});