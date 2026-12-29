/**
 * Agent 接口均走 SSE，不走 axios，这里只留占位说明。
 * 实际调用在 utils/sse.js 中通过 EventSource 发起。
 *
 * GET /agent/sse?message=xxx → text/event-stream
 * 事件：step | tool | loop | error | done
 */
export {}
