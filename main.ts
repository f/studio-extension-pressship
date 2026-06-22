import { session } from 'electron';
import { WORDPRESS_ORG_AUTH_SESSION_PARTITION } from './constants';
import * as handlers from './main-handlers';
import { pressshipPluginDevelopmentManifest } from './manifest';
import type { StudioExtensionMainHandler, StudioMainExtension } from 'src/extensions/types';

function isWordPressOrgNavigation( navigationUrl: string ) {
	try {
		const { hostname } = new URL( navigationUrl );
		return hostname === 'wordpress.org' || hostname.endsWith( '.wordpress.org' );
	} catch {
		return false;
	}
}

export const pressshipPluginDevelopmentMainExtension: StudioMainExtension = {
	manifest: pressshipPluginDevelopmentManifest,
	handlers: handlers as unknown as Record< string, StudioExtensionMainHandler >,
	isNavigationAllowed: ( { session: webContentsSession }, navigationUrl ) =>
		webContentsSession === session.fromPartition( WORDPRESS_ORG_AUTH_SESSION_PARTITION ) &&
		isWordPressOrgNavigation( navigationUrl ),
};

export default pressshipPluginDevelopmentMainExtension;
