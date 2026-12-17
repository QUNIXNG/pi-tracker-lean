// Tracker 的预算和页脚都关闭时，延迟一次历史重建；记录写入仍走原插件。
import { getAgentDir, type ExtensionAPI } from '@earendil-works/pi-coding-agent';
import tracker from './node_modules/pi-tracker/pi-tracker.ts';
import { JsonlUsageStore } from './node_modules/pi-tracker/src/storage/jsonl-store.ts';

export default function (pi: ExtensionAPI) {
  const store = new JsonlUsageStore(getAgentDir());
  const read = store.readAll.bind(store);
  let deferred = false;
  let skipBuild = false;
  // 以原插件本次实际读到的配置为准，避免二次读取时配置已变化。
  let idle = false;
  const budgets = store.loadBudgets.bind(store);
  const footer = store.loadFooterPreset.bind(store);
  store.loadBudgets = () => {
    const config = budgets();
    idle = config.limits.length === 0;
    return config;
  };
  store.loadFooterPreset = () => {
    const preset = footer();
    idle = idle && preset === 'off';
    return preset;
  };
  store.readAll = () => {
    if (!skipBuild || !idle) return read();
    skipBuild = false;
    deferred = true;
    return [];
  };
  let refresh: (() => Promise<void>) | undefined;
  tracker({ ...pi,
    on(type, handler) {
      if (type !== 'session_start') return pi.on(type, handler);
      return pi.on(type, async (event, ctx) => {
        deferred = false;
        idle = false;
        skipBuild = true;
        refresh = async () => {
          await handler(event, ctx);
          deferred = false;
        };
        try { await handler(event, ctx); } finally { skipBuild = false; }
      });
    },
    registerCommand(name, command) {
      pi.registerCommand(name, { ...command, async handler(args, ctx) {
        // /budget 或 /analytics 可在会话中启用预算、页脚。先从日志重建，含刚写入的轮次。
        if (deferred) await refresh?.();
        return command.handler(args, ctx);
      }});
    },
  } as ExtensionAPI, { store });
}