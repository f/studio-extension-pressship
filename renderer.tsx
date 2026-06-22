import { useSiteDetails } from 'src/hooks/use-site-details';
import { DevelopmentProjectContent } from './components/development-project-content';
import { DevelopmentProjectsMenu } from './components/development-projects-menu';
import { DevelopmentTab } from './components/development-tab';
import { WordPressOrgAccountSection } from './components/wordpress-org-account-section';
import {
	DevelopmentProjectsProvider,
	useDevelopmentProjects,
} from './hooks/use-development-projects';
import { pressshipPluginDevelopmentManifest } from './manifest';
import type { StudioRendererExtension } from 'src/extensions/types';

function usePressshipMainContentActive() {
	const { sites: localSites, loadingSites } = useSiteDetails();
	const { selectedProjectId, selectedRemotePluginSlug } = useDevelopmentProjects();

	return (
		Boolean( selectedProjectId ) ||
		Boolean( selectedRemotePluginSlug ) ||
		( ! loadingSites && localSites.length === 0 )
	);
}

export const pressshipPluginDevelopmentRendererExtension: StudioRendererExtension = {
	manifest: pressshipPluginDevelopmentManifest,
	providers: [ DevelopmentProjectsProvider ],
	sidebarSections: [
		{
			id: 'pressship-plugin-development-sidebar',
			component: DevelopmentProjectsMenu,
		},
	],
	mainContentPanels: [
		{
			id: 'pressship-plugin-development-content',
			component: DevelopmentProjectContent,
			useIsActive: usePressshipMainContentActive,
		},
	],
	settingsTabs: [
		{
			name: 'development',
			title: 'Development',
			component: DevelopmentTab,
		},
	],
	accountSections: [
		{
			id: 'pressship-wordpress-org-account',
			title: 'WordPress.org',
			description: 'Used separately for plugin and theme publishing workflows.',
			component: WordPressOrgAccountSection,
		},
	],
};

export default pressshipPluginDevelopmentRendererExtension;
