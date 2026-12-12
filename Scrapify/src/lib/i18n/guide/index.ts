import { guideCommon } from './common';
import { guideFlow } from './flow';
import { guideMask } from './mask';
import { guideNewProject } from './newProject';
import { guidePartGroupSettings } from './partGroupSettings';
import { guideQadIdentity } from './qadIdentity';
import type { GuideSection } from './guideLocale';

/**
 * Every section of the guide dictionary. Each chapter owns its section (one file per chapter),
 * so adding chapter content never touches the other chapters.
 */
export const GUIDE_SECTIONS: Record<string, GuideSection> = {
	common: guideCommon,
	flow: guideFlow,
	newProject: guideNewProject,
	mask: guideMask,
	partGroupSettings: guidePartGroupSettings,
	qadIdentity: guideQadIdentity
};
