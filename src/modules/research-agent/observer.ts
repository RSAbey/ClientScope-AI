import { getResearchAgentStore } from "@/modules/research-agent/store";
import type {
  ResearchAgentRun,
  ResearchAgentThought,
  ResearchStepKey,
} from "@/types/research-agent";

/** Research Observer — records agent thoughts / observations. */
export class ResearchObserver {
  static think(
    run: ResearchAgentRun,
    message: string,
    stepKey: ResearchStepKey | null = null
  ): ResearchAgentThought {
    const store = getResearchAgentStore();
    const thought: ResearchAgentThought = {
      id: store.createId("thought"),
      stepKey,
      message,
      createdAt: store.stamp(),
    };
    run.thoughts.push(thought);
    run.updatedAt = store.stamp();
    return thought;
  }

  static observePage(
    run: ResearchAgentRun,
    info: { url: string; title: string }
  ): void {
    ResearchObserver.think(
      run,
      `Observed page at ${info.url} with title "${info.title || "(none)"}".`,
      "observe"
    );
    run.currentUrl = info.url;
    run.currentTitle = info.title || null;
    run.updatedAt = getResearchAgentStore().stamp();
  }
}
