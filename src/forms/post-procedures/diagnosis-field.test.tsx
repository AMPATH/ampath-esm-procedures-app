import React, { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DiagnosisField, { type SelectedDiagnosis } from "./diagnosis-field.component";
import { useDiagnosisSearch } from "./post-procedure.resource";

jest.mock("@openmrs/esm-framework", () => ({
  useDebounce: (value: string) => value,
  useConfig: () => ({ diagnosisConceptSourceUuid: "configured-source" }),
}));
jest.mock("./post-procedure.resource", () => ({
  useDiagnosisSearch: jest.fn(),
}));

function TestField({ error }: { error?: string }) {
  const [value, setValue] = useState<SelectedDiagnosis[]>([]);
  return <DiagnosisField value={value} onChange={setValue} error={error} />;
}

describe("DiagnosisField", () => {
  beforeEach(() => {
    jest.mocked(useDiagnosisSearch).mockImplementation((query) => ({
      diagnoses: query ? [
        {
          uuid: "malaria",
          name: { name: "Malaria" },
          mappings: [{
            conceptMapType: { uuid: "type", display: "Same as" },
            conceptReferenceTerm: { code: "B50", conceptSource: { uuid: "configured-source" } },
          }],
        },
        { uuid: "fever", name: { name: "Fever" } },
      ] : [],
      error: undefined,
      isLoading: false,
    }));
  });

  it("supports repeated selections, source codes, and removal", async () => {
    const user = userEvent.setup();
    render(<TestField />);
    const search = screen.getByRole("searchbox", { name: "Primary diagnosis" });
    await user.type(search, "malaria");
    await user.click(screen.getByRole("button", { name: "Malaria" }));
    expect(screen.getByText("Malaria (B50)")).toBeInTheDocument();
    expect(search).toHaveValue("");
    await user.type(search, "fever");
    expect(screen.queryByRole("button", { name: "Malaria" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Fever" }));
    expect(screen.getByText("Fever")).toBeInTheDocument();
    await user.click(within(screen.getByText("Malaria (B50)").closest("li")!).getByRole("button"));
    expect(screen.queryByText("Malaria (B50)")).not.toBeInTheDocument();
    expect(screen.getByText("Fever")).toBeInTheDocument();
  });

  it("displays an accessible required-field error", () => {
    render(<TestField error="At least one primary diagnosis is required" />);
    expect(screen.getByRole("searchbox")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("At least one primary diagnosis is required");
  });
});