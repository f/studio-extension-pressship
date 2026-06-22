import { PRESSSHIP_EXTENSION_ID } from './constants';
import type { StudioExtensionManifest } from 'src/extensions/types';

export const pressshipPluginDevelopmentManifest: StudioExtensionManifest = {
	id: PRESSSHIP_EXTENSION_ID,
	name: 'Pressship Plugin Development',
	description:
		'Build, test, version, and prepare WordPress.org plugin publishing workflows from Studio.',
	version: '0.1.0',
	kind: 'built-in',
	studioExtensionApiVersion: 1,
};
