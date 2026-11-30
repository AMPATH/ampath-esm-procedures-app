import useSWR from "swr";
import { openmrsFetch, restBaseUrl } from "@openmrs/esm-framework";
import { useDiagnosisSearch } from "./post-procedure.resource";

jest.mock("swr", () => ({ __esModule: true, default: jest.fn() }));

describe("useDiagnosisSearch", () => {
  beforeEach(() => {
    jest.mocked(useSWR).mockReturnValue({ data: undefined, error: undefined, isLoading: false } as never);
  });

  it("searches the concept endpoint with an encoded query and requested representation", () => {
    useDiagnosisSearch("  malar & fever  ");
    expect(useSWR).toHaveBeenCalledWith(
      `${restBaseUrl}/concept?q=malar%20%26%20fever&v=custom:(uuid,name,conceptClass,mappings:(conceptMapType:(uuid,display),conceptReferenceTerm:(code,conceptSource:(uuid))))`,
      openmrsFetch,
    );
  });

  it("does not search for an empty query", () => {
    useDiagnosisSearch("  ");
    expect(useSWR).toHaveBeenCalledWith(null, openmrsFetch);
  });
});