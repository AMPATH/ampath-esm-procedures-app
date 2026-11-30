import React, { useState } from "react";
import { InlineLoading, Search } from "@carbon/react";
import { useConfig, useDebounce } from "@openmrs/esm-framework";
import { useTranslation } from "react-i18next";
import { useDiagnosisSearch, type DiagnosisConcept } from "./post-procedure.resource";
import { type Config } from "../../config-schema";
import styles from "./post-procedure-form.scss";

export type SelectedDiagnosis = {
  uuid: string;
  display: string;
  code?: string;
  rank: 2;
};

type DiagnosisFieldProps = {
  value: SelectedDiagnosis[];
  onChange: (value: SelectedDiagnosis[]) => void;
  error?: string;
};

export default function DiagnosisField({ value, onChange, error }: DiagnosisFieldProps) {
  const { t } = useTranslation();
  const { diagnosisConceptSourceUuid } = useConfig<Config>();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query.trim());
  const { diagnoses, error: searchError, isLoading } = useDiagnosisSearch(debouncedQuery);
  const isCurrentSearch = !!query.trim() && query.trim() === debouncedQuery;
  const availableDiagnoses = diagnoses.filter((diagnosis) => !value.some((selected) => selected.uuid === diagnosis.uuid));

  function selectDiagnosis(diagnosis: DiagnosisConcept) {
    const code = diagnosis.mappings?.find(
      (mapping) => mapping.conceptReferenceTerm?.conceptSource?.uuid === diagnosisConceptSourceUuid,
    )?.conceptReferenceTerm?.code;
    onChange([...value, { uuid: diagnosis.uuid, display: diagnosis.name?.name ?? diagnosis.uuid, code, rank: 2 }]);
    setQuery("");
  }

  return (
    <div>
      <ul className={styles.selectedDiagnoses} aria-label={t("selectedDiagnoses", "Selected diagnoses")}>
        {value.map((diagnosis) => (
          <li key={diagnosis.uuid}>
            <span>{diagnosis.display}{diagnosis.code ? ` (${diagnosis.code})` : ""}</span>
            <button
              type="button"
              onClick={() => onChange(value.filter((item) => item.uuid !== diagnosis.uuid))}
              aria-label={t("removeDiagnosis", "Remove {{diagnosis}}", { diagnosis: diagnosis.display })}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <Search
        id="finalDiagnosisId"
        labelText={t("primaryDiagnosis", "Primary diagnosis")}
        placeholder={t("searchDiagnosis", "Search diagnoses")}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onClear={() => setQuery("")}
        aria-invalid={!!error}
        aria-describedby={error ? "diagnosis-error" : undefined}
      />
      {error && <div id="diagnosis-error" className={styles.errorMessage} role="alert">{error}</div>}
      {isCurrentSearch && isLoading && <InlineLoading description={t("loadingDiagnoses", "Loading diagnoses...")} />}
      {isCurrentSearch && searchError && <div role="alert">{t("diagnosisSearchError", "Unable to search diagnoses")}</div>}
      {isCurrentSearch && !isLoading && !searchError && (
        availableDiagnoses.length ? (
          <ul className={styles.diagnosisResults}>
            {availableDiagnoses.map((diagnosis) => (
              <li key={diagnosis.uuid}>
                <button type="button" onClick={() => selectDiagnosis(diagnosis)}>
                  {diagnosis.name?.name ?? diagnosis.uuid}
                </button>
              </li>
            ))}
          </ul>
        ) : <div>{t("noDiagnosesFound", "No diagnoses found")}</div>
      )}
    </div>
  );
}