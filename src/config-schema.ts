import { Type, validators } from '@openmrs/esm-framework';

export const conceptSourceTypes = ['Concept class', 'Concept set', 'Answer to', 'any'] as const;
export type ConceptSourceType = (typeof conceptSourceTypes)[number];

const sourceTypeDescription = 'How the paired UUID filters concepts: concept class, concept set, answer to, or any.';

export const configSchema = {
  procedureConceptUuid: {
    _type: Type.UUID,
    _default: '8d490bf4-c2cc-11de-8d13-0010c6dffd0f',
    _description: 'UUID used to filter procedure concept search.',
  },
  procedureConceptSourceType: {
    _type: Type.String,
    _default: 'Concept class',
    _description: sourceTypeDescription,
    _validators: [validators.oneOf(conceptSourceTypes)],
  },
  bodySiteConceptUuid: {
    _type: Type.UUID,
    _default: '8d491c7a-c2cc-11de-8d13-0010c6dffd0f',
    _description: 'UUID used to filter body site concept search.',
  },
  bodySiteConceptSourceType: {
    _type: Type.String,
    _default: 'Concept class',
    _description: sourceTypeDescription,
    _validators: [validators.oneOf(conceptSourceTypes)],
  },
  statusConceptUuid: {
    _type: Type.UUID,
    _default: 'f0d47b45-8303-4cdc-a9f2-c37135a3700f',
    _description: 'UUID used to filter procedure status options.',
  },
  statusConceptSourceType: {
    _type: Type.String,
    _default: 'Answer to',
    _description: sourceTypeDescription,
    _validators: [validators.oneOf(conceptSourceTypes)],
  },
  durationUnitConceptUuid: {
    _type: Type.UUID,
    _default: '52e8a934-d57c-4ef0-9fb7-7c15d816b723',
    _description: 'Parent concept set used to load duration unit options.',
  },
  durationUnitConceptSourceType: {
    _type: Type.String,
    _default: 'Concept set',
    _description: sourceTypeDescription,
    _validators: [validators.oneOf(conceptSourceTypes)],
  },
  diagnosisConceptSourceUuid: {
    _type: Type.UUID,
    _default: '43aaca5f-d623-43fd-993b-673b5d927cdd',
    _description: 'Concept source used to display diagnosis codes',
  },
  procedureOrderTypeUuid: {
    _type: Type.UUID,
    _default: "2315ab24-9a4e-4b36-b189-8e74d2c77394",
    _description: ""
  },
  proceduresServiceTypedUuid: {
    _type: Type.UUID,
    _default: '3adeq9de-5545-4272-add4-a661005f781e',
    _description: 'Procedures billable service type',
  },
  enableOdooBilling: {
    _type: Type.Boolean,
    _default: false,
    _description: 'Enable Odoo billing'
  },
  blockedPaymentModes: {
    _type: Type.Array,
    _default: ['BANK','MOBILE-MONEY', 'CASH'],
    _description: 'Payment modes that require bill generation before picking an order',
  },
  serviceUuid: {
    _type: Type.UUID,
    _default: '2d4472e2-d7ab-4430-8e0e-a9ffcd809bf4',
    _description: 'Service Uuid for filtering queues',
  },
  patientIdIdentifierTypeUuid: {
    _type: Type.Array,
    _default: ["e88dc246-3614-4ee3-8141-1f2a83054e72", "58a47054-1359-11df-a1f1-0026b9348838"],
    _description: 'Needed if the "id" column of "labTableColumns" is used. Is the OpenMRS ID by default.',
  },
  personAttributeTypeUuid: {
    _type: Type.Array,
    _default: ['72a759a8-1359-11df-a1f1-0026b9348838'],
    _description: 'Needed for displaying person attributes',
  },
};

export type Config = {
  procedureConceptUuid: string;
  procedureConceptSourceType: ConceptSourceType;
  bodySiteConceptUuid: string;
  bodySiteConceptSourceType: ConceptSourceType;
  statusConceptUuid: string;
  statusConceptSourceType: ConceptSourceType;
  durationUnitConceptUuid: string;
  durationUnitConceptSourceType: ConceptSourceType;
  diagnosisConceptSourceUuid: string;
  procedureOrderTypeUuid: string;
  proceduresServiceTypedUuid: string;
  enableOdooBilling: boolean;
  blockedPaymentModes: Array<string>;
  serviceUuid: string;
  personAttributeTypeUuid: Array<string>;
  patientIdIdentifierTypeUuid: Array<string>;
};

export const StringPath =
  "M24 9.4L22.6 8 16 14.6 9.4 8 8 9.4 14.6 16 8 22.6 9.4 24 16 17.4 22.6 24 24 22.6 17.4 16 24 9.4z";
