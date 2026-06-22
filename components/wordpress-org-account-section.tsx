import { useI18n } from '@wordpress/react-i18n';
import { useEffect, useState } from 'react';
import Button from 'src/components/button';
import { invokePressshipHandler } from '../lib/renderer-rpc';
import type { WordPressOrgAccount } from '../types';

function getWordPressOrgErrorMessage(
	unknownError: unknown,
	fallback: string,
	__: ( text: string ) => string
) {
	const message = unknownError instanceof Error ? unknownError.message : String( unknownError );

	if ( message.includes( 'WordPress.org login was closed before it completed.' ) ) {
		return __( 'WordPress.org login was closed before it completed.' );
	}

	if ( message.includes( 'Timed out waiting for WordPress.org login.' ) ) {
		return __( 'Timed out waiting for WordPress.org login.' );
	}

	return fallback;
}

export function WordPressOrgAccountSection() {
	const { __ } = useI18n();
	const [ account, setAccount ] = useState< WordPressOrgAccount | undefined >();
	const [ isLoading, setIsLoading ] = useState( true );
	const [ isLoggingIn, setIsLoggingIn ] = useState( false );
	const [ isLoggingOut, setIsLoggingOut ] = useState( false );
	const [ error, setError ] = useState< string | undefined >();

	useEffect( () => {
		let isMounted = true;

		void invokePressshipHandler< WordPressOrgAccount | undefined >( 'getWordPressOrgAccount' )
			.then( ( savedAccount ) => {
				if ( isMounted ) {
					setAccount( savedAccount );
				}
			} )
			.catch( () => {
				if ( isMounted ) {
					setAccount( undefined );
				}
			} )
			.finally( () => {
				if ( isMounted ) {
					setIsLoading( false );
				}
			} );

		return () => {
			isMounted = false;
		};
	}, [] );

	const onLogin = async () => {
		setError( undefined );
		setIsLoggingIn( true );
		try {
			setAccount( await invokePressshipHandler< WordPressOrgAccount >( 'loginToWordPressOrg' ) );
		} catch ( loginError ) {
			setError(
				getWordPressOrgErrorMessage( loginError, __( 'WordPress.org login did not complete.' ), __ )
			);
		} finally {
			setIsLoggingIn( false );
			setIsLoading( false );
		}
	};

	const onLogout = async () => {
		setError( undefined );
		setIsLoggingOut( true );
		try {
			await invokePressshipHandler< void >( 'logoutFromWordPressOrg' );
			setAccount( undefined );
		} catch ( logoutError ) {
			setError(
				getWordPressOrgErrorMessage(
					logoutError,
					__( 'WordPress.org logout did not complete.' ),
					__
				)
			);
		} finally {
			setIsLoggingOut( false );
		}
	};

	const actionLabel = account ? __( 'Log out' ) : __( 'Log in' );

	return (
		<div className="flex w-full items-start justify-between gap-5 py-1">
			<div className="flex min-w-0 flex-col gap-1">
				<span className="text-sm font-medium text-frame-text">
					{ isLoading && __( 'Checking connection' ) }
					{ ! isLoading && isLoggingIn && __( 'Waiting for WordPress.org login' ) }
					{ ! isLoading && ! isLoggingIn && account && (
						<>
							{ __( 'Connected as' ) } <span>{ account.username }</span>
						</>
					) }
					{ ! isLoading && ! isLoggingIn && ! account && __( 'Not connected' ) }
				</span>
				<span className="text-sm text-frame-text-secondary">
					{ __(
						'WordPress.org uses a separate account for plugin and theme submissions, review state, and SVN releases.'
					) }
				</span>
				{ isLoggingIn && (
					<span className="text-sm text-frame-text-secondary">
						{ __(
							'Complete the WordPress.org login window. If the pineapple checkbox appears, check it before pressing Log In.'
						) }
					</span>
				) }
				{ error && <span className="text-sm text-frame-error">{ error }</span> }
			</div>
			<Button
				variant="secondary"
				className="shrink-0 !gap-3"
				disabled={ isLoading || isLoggingIn || isLoggingOut }
				onClick={ account ? onLogout : onLogin }
			>
				{ isLoggingIn ? __( 'Waiting...' ) : actionLabel }
			</Button>
		</div>
	);
}
