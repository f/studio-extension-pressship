import os from 'os';
import path from 'path';
import { getConfigDirectory } from '@studio/common/lib/well-known-paths';

export function getPressshipPublishingConfigPath(): string {
	return path.join( getConfigDirectory(), 'pressship-plugin-development.json' );
}

export function getPressshipPublishingConfigLockFilePath(): string {
	return path.join( getConfigDirectory(), 'pressship-plugin-development.json.lock' );
}

export function getDevelopmentProjectsDirectory(): string {
	return path.join( os.homedir(), 'Studio', 'Plugins' );
}

export function getDevelopmentPlaygroundSitesDirectory(): string {
	return path.join( os.homedir(), 'Studio', 'Plugin Playgrounds' );
}

export function getWordPressOrgStorageStatePath(): string {
	return path.join( getConfigDirectory(), 'pressship-wordpress-org-storage.json' );
}

export function getWordPressOrgStorageStateLockFilePath(): string {
	return path.join( getConfigDirectory(), 'pressship-wordpress-org-storage.json.lock' );
}
