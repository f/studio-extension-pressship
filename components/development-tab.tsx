import { __ } from '@wordpress/i18n';

export const DevelopmentTab = () => {
	return (
		<div className="flex flex-col gap-4">
			<div className="rounded-sm border border-frame-border bg-frame-surface p-4">
				<h2 className="a8c-subtitle-small">{ __( 'Plugin development and publishing' ) }</h2>
				<p className="mt-2 max-w-[60ch] text-sm leading-5 text-frame-text-secondary">
					{ __(
						'Pressship adds plugin project tools to the Studio sidebar so you can manage local plugin folders, inspect WordPress.org release metadata, and launch Playground previews from Studio.'
					) }
				</p>
			</div>
			<p className="max-w-[60ch] text-sm leading-5 text-frame-text-secondary">
				{ __(
					'To hide these tools, disable or uninstall the Pressship Plugin Development extension from the Extensions settings pane.'
				) }
			</p>
		</div>
	);
};
