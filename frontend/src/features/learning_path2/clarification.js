// Clarification answers -> a fresh, complete G1 request.
//
// The backend is stateless: /generate_ai_2 never remembers an earlier call. So after the learner
// answers the AI's questions, the frontend rebuilds the WHOLE request from the learner's original
// input (baseRequest, exactly as first submitted) plus every answer given so far, and sends it as a
// brand-new request. Nothing from the previous preview (LLM output, links, graph) is sent back,
// which keeps the prompt small.
//
// Each answer becomes one plain sentence appended to original_query, written the way the G1
// training data states a goal, so the parser extracts it like any other goal statement.

const VI_CHARS = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹ]/i;
const MAX_QUERY = 2000;   // G1Input.original_query limit

export const isVietnamese = (text) => VI_CHARS.test(text ?? '');

// A question the learner can answer by picking an option. Questions with options = null are
// "open" questions: shown to the learner, but answered by rewriting the goal (no text box here).
export const isChoiceQuestion = (q) => Array.isArray(q?.options) && q.options.length > 0;

function sentence({ field, question, answer }, vi) {
  if (field === 'goal.target_role') {
    return vi ? `Mục tiêu của mình là trở thành ${answer}.` : `My goal is to become a ${answer}.`;
  }
  if (field === 'goal.target_technologies') {
    return vi ? `Mình muốn học ${answer}.` : `I want to learn ${answer}.`;
  }
  return `${question} ${answer}`;
}

// Merge new answers into earlier ones: one answer per field+question, the latest wins.
export function mergeAnswers(previous, next) {
  const key = (a) => `${a.field}::${a.field.startsWith('goal.') ? '' : a.question}`;
  const map = new Map(previous.map((a) => [key(a), a]));
  next.forEach((a) => map.set(key(a), a));
  return [...map.values()];
}

// baseRequest: G1Input exactly as the learner first submitted it (CreatePathModal.toG1Input).
// answers:     [{ field, question, answer }] collected over every clarification round.
export function buildClarifiedRequest(baseRequest, answers) {
  const vi = isVietnamese(baseRequest.original_query);
  const extra = answers.map((a) => sentence(a, vi)).join(' ');
  if (!extra) return baseRequest;
  // keep the answers whole; shorten the learner's own text if the total is too long
  const room = Math.max(0, MAX_QUERY - extra.length - 1);
  const query = `${baseRequest.original_query.slice(0, room).trim()}\n${extra}`.slice(0, MAX_QUERY);
  return { ...baseRequest, original_query: query };
}
