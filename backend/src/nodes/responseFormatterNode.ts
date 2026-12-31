import { FORMATTER_SYSTEM } from "../constants/systemMessages";
import { humanMessage, systemMessage } from "../helpers";
import { extractJson } from "../helpers/jsonhelper";
import model from "../model";
import { NodeResult } from "../types";
import { AgentResponseSchema } from "../types/output-schema";
import { AgentState } from "../types/state";

export async function responseFormatterNode(state: AgentState): Promise<NodeResult> {
  const resp = await model.invoke([
    systemMessage(FORMATTER_SYSTEM),
    humanMessage(
      JSON.stringify({
        question: state.question,
        sql: state.sql,
        rows: state.rows,
        execError: state.execError,
        humanIntervention: state.validation?.intent === 'unclear' || !state.validation?.valid,
        clarification: state.validation?.clarification ?? state.error,
      })
    ),
  ]);
  const text = typeof resp.content === 'string' ? resp.content : String(resp.content);
  let parsed = AgentResponseSchema.parse(JSON.parse(extractJson(text)));

  // If the agent asked for a chart but didn't specify columns, infer them from the rows:
  // first column as x, first numeric column as y.
  if (
    parsed.type === 'chart' &&
    parsed.chart &&
    parsed.data &&
    parsed.data.length > 0 &&
    (!parsed.chart.xColumn || !parsed.chart.yColumn)
  ) {
    const firstRow = parsed.data[0];
    const keys = Object.keys(firstRow);
    const xCol = parsed.chart.xColumn || keys[0];
    // find first numeric column for y
    let yCol = parsed.chart.yColumn;
    if (!yCol) {
      for (const k of keys) {
        const v = firstRow[k];
        if (typeof v === 'number' || (typeof v === 'string' && !isNaN(Number(v)))) {
          yCol = k;
          break;
        }
      }
    }
    if (xCol && yCol) {
      parsed = {
        ...parsed,
        chart: { ...parsed.chart, xColumn: xCol, yColumn: yCol, title: parsed.chart.title || `${yCol} by ${xCol}` },
      };
    }
  }

  return { step: 'done', response: parsed };
}