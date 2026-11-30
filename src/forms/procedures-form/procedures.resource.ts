import { useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import { openmrsFetch, restBaseUrl, useDebounce } from '@openmrs/esm-framework';
import type { ConceptSourceType } from '../../config-schema';
import type { ConceptReference, ProcedureTypeApiResponse, RawProcedure } from './types';

export type ConceptSource = { uuid: string; sourceType: ConceptSourceType };

const sourceTypeToRestParam: Record<Exclude<ConceptSourceType, 'any'>, string> = {
  'Concept class': 'class',
  'Concept set': 'memberOf',
  'Answer to': 'answerTo',
};

const buildConceptSearchUrl = (query: string, source: ConceptSource): string => {
  const params = new URLSearchParams({ v: 'custom:(uuid,display)' });
  if (query) {
    params.set('name', query);
    params.set('searchType', 'fuzzy');
  }
  if (source.uuid && source.sourceType !== 'any') {
    params.set(sourceTypeToRestParam[source.sourceType], source.uuid);
  }
  return `${restBaseUrl}/concept?${params.toString()}`;
};

export const useProcedureTypes = () => {
  const url = `${restBaseUrl}/proceduretype?v=full`;
  const { data, isLoading } = useSWR<{ data: ProcedureTypeApiResponse }, Error>(url, openmrsFetch);
  return { procedureTypes: data?.data?.results ?? [], isLoading };
};

export const useConceptSetMembers = (conceptSetUuid: string) => {
  const url = conceptSetUuid
    ? `${restBaseUrl}/concept/${conceptSetUuid}?v=custom:(uuid,setMembers:(uuid,display))`
    : null;
  const { data, error, isLoading } = useSWR<{
    data: { setMembers?: ConceptReference[] };
  }, Error>(url, openmrsFetch);

  return { members: data?.data?.setMembers ?? [], error, isLoading };
};

export const useVisitDiagnosesForEncounter = (encounterUuid?: string) => {
  const url = encounterUuid
    ? `${restBaseUrl}/encounter/${encounterUuid}?v=custom:(uuid,diagnoses:(uuid,voided),visit:(uuid,encounters:(uuid,voided,diagnoses:(uuid,voided))))`
    : null;
  type EncounterDiagnoses = { voided?: boolean; diagnoses?: Array<{ uuid: string; voided?: boolean }> };
  const { data, error, isLoading } = useSWR<{
    data: EncounterDiagnoses & { visit?: { encounters?: EncounterDiagnoses[] } | null };
  }, Error>(url, openmrsFetch);

  const encounter = data?.data;
  const encounters = [encounter, ...(encounter?.visit?.encounters ?? [])];
  const diagnoses = encounters.flatMap((item) =>
    item && !item.voided ? (item.diagnoses ?? []).filter((diagnosis) => !diagnosis.voided) : [],
  );

  return {
    diagnoses: Array.from(new Map(diagnoses.map((diagnosis) => [diagnosis.uuid, diagnosis])).values()),
    error,
    isLoading: isLoading || Boolean(encounterUuid && !data && !error),
  };
};

export const saveEncounterDiagnoses = (
  encounterUuid: string,
  patientUuid: string,
  diagnoses: Array<{ uuid: string }>,
) =>
  openmrsFetch(`${restBaseUrl}/encounter/${encounterUuid}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: {
      diagnoses: diagnoses.map((diagnosis, index) => ({
        patient: patientUuid,
        condition: null,
        encounter: encounterUuid,
        diagnosis: { coded: diagnosis.uuid },
        certainty: 'CONFIRMED',
        rank: index + 1,
      })),
    },
  });

export const useConceptSearch = (query: string, source: ConceptSource) => {
  const hasSourceFilter = Boolean(source.uuid) && source.sourceType !== 'any';
  const url = query || hasSourceFilter ? buildConceptSearchUrl(query, source) : null;
  const { data, error, isLoading } = useSWR<{ data: { results: ConceptReference[] } }, Error>(url, openmrsFetch);
  const results = data?.data?.results ?? [];
  const uniqueSearchResults = Array.from(new Map(results.map((concept) => [concept.uuid, concept])).values());
  return { searchResults: uniqueSearchResults, isSearching: isLoading, error };
};

export const saveProcedure = (payload: RawProcedure) => openmrsFetch(`${restBaseUrl}/procedure`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: payload,
});

export const updateProcedure = (procedureUuid: string, payload: RawProcedure) =>
  openmrsFetch(`${restBaseUrl}/procedure/${procedureUuid}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payload,
  });

export const useMutatePatientProcedures = (patientUuid: string) => {
  const { mutate } = useSWRConfig();
  return () => mutate((key) => typeof key === 'string' && key.startsWith(`${restBaseUrl}/procedure?patient=${patientUuid}`));
};

export const useConceptSearchField = (source: ConceptSource) => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm);
  const { searchResults, isSearching, error } = useConceptSearch(debouncedSearchTerm, source);
  const clear = () => setSearchTerm('');
  return { searchTerm, setSearchTerm, searchResults, isSearching, error, clear };
};