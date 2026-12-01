// Kỹ năng được tính là "đã xong" khi ở trạng thái Hoàn thành hoặc Đã biết (labels.js: PROGRESS_STATES trừ "learning").
const DONE_STATES = new Set(['completed', 'known']);

// 01/12: trước đây đếm kỹ năng ĐÍCH (is_target) là đã xong nên % không phản ánh tiến độ thật.
// `states`: { "<skill_id>": trạng thái } — trang chi tiết truyền trạng thái đang tính trực tiếp từ hồ sơ;
// không truyền thì dùng trạng thái lưu lúc tạo (generated_graph.node_states). Không có trạng thái nào → 0%.
export function getLearningPathSummary(learningPath, states) {
  const nodes = learningPath.nodes ?? [];
  const nodeStates = states ?? learningPath.generated_graph?.node_states ?? {};
  const completedSkills = nodes.filter((node) => DONE_STATES.has(nodeStates[String(node.skill_id)])).length;
  // Prerequisites are included in the total.
  const totalSkills = nodes.length;
  const progressPercentage= totalSkills > 0?
                            Math.round((completedSkills / totalSkills) * 100):0;
  // Completed and abandoned paths keep their backend status.
  let displayStatus;
  if (learningPath.status === 'completed') {
    displayStatus = 'completed';
  } 
  else if (learningPath.status === 'abandoned') {
    displayStatus = 'abandoned';
  } 
  else if (completedSkills > 0) {
    displayStatus = 'ongoing';
  } 
  else {
    displayStatus = 'not_started';
  }

  return {
    completedSkills,
    totalSkills,
    progressPercentage,
    displayStatus,
  };
}
