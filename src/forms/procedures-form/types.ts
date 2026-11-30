export type ConceptReference = { uuid: string; display: string };
export type ProcedureType = { uuid: string; name: string };

export interface RawProcedure {
  patient: string;
  procedureCoded?: string;
  procedureType?: string;
  bodySite?: string | null;
  startDateTime?: string | null;
  estimatedStartDate?: string | null;
  endDateTime?: string | null;
  status?: string;
  notes?: string;
  duration?: number | null;
  durationUnit?: string | null;
}

export type Procedure = {
  uuid: string;
  display: string;
  patient: { uuid: string; display: string };
  procedureType: ProcedureType;
  procedureCoded: ConceptReference;
  procedureNonCoded: string;
  bodySite: ConceptReference;
  startDateTime: string;
  estimatedStartDate: string;
  endDateTime: string;
  duration: number;
  durationUnit: ConceptReference;
  status: ConceptReference;
  outcomeCoded: ConceptReference;
  outcomeNonCoded: ConceptReference;
  notes: string;
  formNamespaceAndPath: string;
  voided: boolean;
};

export interface ProcedureTypeApiResponse { results: Array<ProcedureType> }