import type { AdminTool } from '../mcp-tool-types';
import { ACCOUNT_TOOLS } from './account.tools';
import { CONTENT_READ_TOOLS } from './content-read.tools';
import { CONTENT_WRITE_TOOLS } from './content-write.tools';
import { CONTENTS_TOOLS } from './contents.tools';
import { DELETION_TOOLS } from './deletion.tools';
import { LIBRARY_TOOLS } from './library.tools';
import { LISTEN_TOOLS } from './listen.tools';
import { MEDIA_TOOLS } from './media.tools';
import { NUDGE_TOOLS } from './nudges.tools';
import { PACK_TOOLS } from './pack.tools';
import { PLAN_GRANT_TOOLS } from './plan-grant.tools';
import { PLAN_TOOLS } from './plan.tools';
import { PUBLISH_MANY_TOOLS } from './publish-many.tools';
import { SEARCH_TOOLS } from './search.tools';
import { TRY_TOOLS } from './try.tools';
import { UPDATE_TOOLS } from './updates.tools';

/** Every connector tool. Reads first, then writes; `confirm_change` is added by the toolbox. */
export const ADMIN_TOOLS: readonly AdminTool[] = [...ACCOUNT_TOOLS.filter((t) => t.tier === 'read'), ...CONTENT_READ_TOOLS, ...CONTENTS_TOOLS.filter((t) => t.tier === 'read'), ...MEDIA_TOOLS.filter((t) => t.tier === 'read'), ...SEARCH_TOOLS.filter((t) => t.tier === 'read'), ...LISTEN_TOOLS.filter((t) => t.tier === 'read'), ...DELETION_TOOLS.filter((t) => t.tier === 'read'), ...PLAN_GRANT_TOOLS.filter((t) => t.tier === 'read'), ...NUDGE_TOOLS, ...TRY_TOOLS, ...PLAN_TOOLS, ...LIBRARY_TOOLS, ...UPDATE_TOOLS.filter((t) => t.tier === 'read'), ...CONTENT_WRITE_TOOLS, ...PACK_TOOLS, ...PUBLISH_MANY_TOOLS, ...CONTENTS_TOOLS.filter((t) => t.tier !== 'read'), ...MEDIA_TOOLS.filter((t) => t.tier !== 'read'), ...SEARCH_TOOLS.filter((t) => t.tier !== 'read'), ...LISTEN_TOOLS.filter((t) => t.tier !== 'read'), ...ACCOUNT_TOOLS.filter((t) => t.tier !== 'read'), ...DELETION_TOOLS.filter((t) => t.tier !== 'read'), ...PLAN_GRANT_TOOLS.filter((t) => t.tier !== 'read'), ...UPDATE_TOOLS.filter((t) => t.tier !== 'read')];
