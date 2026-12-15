import { createBootstrapHook } from "./voice.js";

export default {
  id: "voicemd",
  name: "VOICE.md",
  description: "Loads VOICE.md from the workspace in your own chats, so messages your agent sends as you sound like you.",
  register(api) {
    api.registerHook("agent:bootstrap", createBootstrapHook(() => api.pluginConfig), {
      name: "voicemd-workspace-file",
      description: "Adds VOICE.md to the agent's context in the user's own chats.",
    });
  },
};
