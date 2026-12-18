import type { JsonTableData } from "./json-table";

export const identityTransform = "function transform(source) {\n  return source;\n}";

export interface TransformState {
  draft: string;
  appliedCode: string;
  result: string;
  data: JsonTableData;
  originalResult: string;
  originalData: JsonTableData;
  tableVersion: number;
  running: { id: number; code: string } | null;
  error: string;
}

export type TransformAction =
  | { type: "edit"; code: string }
  | { type: "start"; id: number; code: string }
  | { type: "success"; id: number; result: string; data: JsonTableData }
  | { type: "failure"; id: number; error: string }
  | { type: "cancel" }
  | { type: "reset" };

export function createTransformState(result: string, data: JsonTableData): TransformState {
  return {
    draft: identityTransform,
    appliedCode: identityTransform,
    result,
    data,
    originalResult: result,
    originalData: data,
    tableVersion: 0,
    running: null,
    error: "",
  };
}

export function updateTransform(state: TransformState, action: TransformAction): TransformState {
  switch (action.type) {
    case "edit":
      return { ...state, draft: action.code };
    case "start":
      return { ...state, running: { id: action.id, code: action.code }, error: "" };
    case "success":
      if (state.running?.id !== action.id) return state;
      return {
        ...state,
        appliedCode: state.running.code,
        result: action.result,
        data: action.data,
        tableVersion: state.tableVersion + 1,
        running: null,
        error: "",
      };
    case "failure":
      if (state.running?.id !== action.id) return state;
      return { ...state, running: null, error: action.error };
    case "cancel":
      return state.running ? { ...state, running: null, error: "Transformation cancelled." } : state;
    case "reset":
      return {
        ...state,
        draft: identityTransform,
        appliedCode: identityTransform,
        result: state.originalResult,
        data: state.originalData,
        tableVersion: state.tableVersion + 1,
        running: null,
        error: "",
      };
  }
}
