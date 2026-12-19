export const ResearchLoop = async () => ({
  tool: {
    research_loop_ping: {
      description: "골격 검증용. 플러그인 tool 등록 동작 확인.",
      args: {},
      execute: async () => "research-loop plugin alive",
    },
  },
})
export default ResearchLoop
