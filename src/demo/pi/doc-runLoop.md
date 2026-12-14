---
node: 1J9YWXGYT1N1V0JJ00D0NKDJ4N
hint: packages/agent/src/agent-loop.ts::runLoop
---
# Why a cut-off reply fails its tool calls

When the model stops because it hit the token limit (`stopReason === "length"`), every tool call in that reply may have truncated arguments. `runLoop` does not run them: it hands them to `failToolCallsFromTruncatedMessage`, which answers each one with an error result.

The model sees those errors on the next turn and can ask again with complete arguments.

**Before changing this:** a call run with half its arguments can write the wrong thing. Keep failing them unless the arguments can be validated first.
