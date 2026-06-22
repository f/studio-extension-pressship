import {
	createContext,
	ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from 'react';
import {
	STUDIO_MAIN_CONTENT_SELECTION_EVENT,
	type StudioMainContentSelectionEventDetail,
} from 'src/extensions/types';
import { invokePressshipHandler } from '../lib/renderer-rpc';
import type {
	DevelopmentProject,
	DevelopmentProjectPlaygroundOptions,
	DevelopmentProjectPlaygroundResult,
	DevelopmentProjectVersionBump,
	DevelopmentProjectVersionState,
	RemoteDevelopmentPlugin,
	RemoteDevelopmentPluginsResult,
} from '../types';

interface DevelopmentProjectsContext {
	projects: DevelopmentProject[];
	remotePlugins: RemoteDevelopmentPlugin[];
	loadingProjects: boolean;
	loadingRemotePlugins: boolean;
	isPluginDevelopmentEnabled: boolean;
	loadingPluginDevelopmentEnabled: boolean;
	selectedProject: DevelopmentProject | null;
	selectedProjectId: string | null;
	selectedRemotePlugin: RemoteDevelopmentPlugin | null;
	selectedRemotePluginSlug: string | null;
	remotePluginsError: string | null;
	remotePluginsUsername: string | null;
	cloningRemotePluginSlug: string | null;
	startingPlaygroundProjectId: string | null;
	selectProject: ( projectId: string | null ) => void;
	selectRemotePlugin: ( slug: string | null ) => void;
	reloadProjects: () => Promise< void >;
	reloadRemotePlugins: () => Promise< void >;
	addProject: ( projectPath: string ) => Promise< DevelopmentProject >;
	removeProject: ( projectId: string ) => Promise< void >;
	refreshProject: ( projectId: string ) => Promise< DevelopmentProject >;
	cloneRemotePlugin: ( slug: string ) => Promise< DevelopmentProject >;
	getProjectVersionState: ( projectId: string ) => Promise< DevelopmentProjectVersionState >;
	bumpProjectVersion: (
		projectId: string,
		bump: DevelopmentProjectVersionBump
	) => Promise< DevelopmentProjectVersionState >;
	startProjectPlayground: (
		projectId: string,
		options?: DevelopmentProjectPlaygroundOptions
	) => Promise< DevelopmentProjectPlaygroundResult >;
}

const defaultContext: DevelopmentProjectsContext = {
	projects: [],
	remotePlugins: [],
	loadingProjects: true,
	loadingRemotePlugins: true,
	isPluginDevelopmentEnabled: false,
	loadingPluginDevelopmentEnabled: true,
	selectedProject: null,
	selectedProjectId: null,
	selectedRemotePlugin: null,
	selectedRemotePluginSlug: null,
	remotePluginsError: null,
	remotePluginsUsername: null,
	cloningRemotePluginSlug: null,
	startingPlaygroundProjectId: null,
	selectProject: () => undefined,
	selectRemotePlugin: () => undefined,
	reloadProjects: async () => undefined,
	reloadRemotePlugins: async () => undefined,
	addProject: async () => {
		throw new Error( 'DevelopmentProjectsProvider is not mounted.' );
	},
	removeProject: async () => undefined,
	refreshProject: async () => {
		throw new Error( 'DevelopmentProjectsProvider is not mounted.' );
	},
	cloneRemotePlugin: async () => {
		throw new Error( 'DevelopmentProjectsProvider is not mounted.' );
	},
	getProjectVersionState: async () => {
		throw new Error( 'DevelopmentProjectsProvider is not mounted.' );
	},
	bumpProjectVersion: async () => {
		throw new Error( 'DevelopmentProjectsProvider is not mounted.' );
	},
	startProjectPlayground: async () => {
		throw new Error( 'DevelopmentProjectsProvider is not mounted.' );
	},
};

const SELECTED_PROJECT_ID_KEY = 'selectedDevelopmentProjectId';
const SELECTED_REMOTE_PLUGIN_SLUG_KEY = 'selectedRemoteDevelopmentPluginSlug';
const developmentProjectsContext = createContext< DevelopmentProjectsContext >( defaultContext );

export function useDevelopmentProjects() {
	const context = useContext( developmentProjectsContext );
	if ( ! context ) {
		throw new Error( 'useDevelopmentProjects must be used within a DevelopmentProjectsProvider' );
	}
	return context;
}

export function DevelopmentProjectsProvider( { children }: { children?: ReactNode } ) {
	const { Provider } = developmentProjectsContext;
	const [ projects, setProjects ] = useState< DevelopmentProject[] >( [] );
	const [ remotePlugins, setRemotePlugins ] = useState< RemoteDevelopmentPlugin[] >( [] );
	const [ loadingProjects, setLoadingProjects ] = useState( true );
	const [ loadingRemotePlugins, setLoadingRemotePlugins ] = useState( true );
	const [ remotePluginsError, setRemotePluginsError ] = useState< string | null >( null );
	const [ remotePluginsUsername, setRemotePluginsUsername ] = useState< string | null >( null );
	const [ cloningRemotePluginSlug, setCloningRemotePluginSlug ] = useState< string | null >( null );
	const [ startingPlaygroundProjectId, setStartingPlaygroundProjectId ] = useState< string | null >(
		null
	);
	const [ selectedProjectId, setSelectedProjectId ] = useState< string | null >(
		localStorage.getItem( SELECTED_PROJECT_ID_KEY )
	);
	const [ selectedRemotePluginSlug, setSelectedRemotePluginSlug ] = useState< string | null >(
		localStorage.getItem( SELECTED_REMOTE_PLUGIN_SLUG_KEY )
	);

	const selectProject = useCallback( ( projectId: string | null ) => {
		setSelectedProjectId( projectId );
		setSelectedRemotePluginSlug( null );
		if ( projectId ) {
			localStorage.setItem( SELECTED_PROJECT_ID_KEY, projectId );
		} else {
			localStorage.removeItem( SELECTED_PROJECT_ID_KEY );
		}
		localStorage.removeItem( SELECTED_REMOTE_PLUGIN_SLUG_KEY );
	}, [] );

	const selectRemotePlugin = useCallback( ( slug: string | null ) => {
		setSelectedRemotePluginSlug( slug );
		setSelectedProjectId( null );
		if ( slug ) {
			localStorage.setItem( SELECTED_REMOTE_PLUGIN_SLUG_KEY, slug );
		} else {
			localStorage.removeItem( SELECTED_REMOTE_PLUGIN_SLUG_KEY );
		}
		localStorage.removeItem( SELECTED_PROJECT_ID_KEY );
	}, [] );

	useEffect( () => {
		const resetSelection = ( event: Event ) => {
			const selectionEvent = event as CustomEvent< StudioMainContentSelectionEventDetail >;
			if ( selectionEvent.detail.source === 'site' ) {
				selectProject( null );
			}
		};

		window.addEventListener( STUDIO_MAIN_CONTENT_SELECTION_EVENT, resetSelection );
		return () => {
			window.removeEventListener( STUDIO_MAIN_CONTENT_SELECTION_EVENT, resetSelection );
		};
	}, [ selectProject ] );

	const reloadRemotePlugins = useCallback( async () => {
		setLoadingRemotePlugins( true );
		setRemotePluginsError( null );
		try {
			const result = await invokePressshipHandler< RemoteDevelopmentPluginsResult >(
				'listRemoteDevelopmentPlugins'
			);
			setRemotePlugins( result.plugins );
			setRemotePluginsUsername( result.username ?? null );
		} catch ( error ) {
			setRemotePlugins( [] );
			setRemotePluginsUsername( null );
			setRemotePluginsError( error instanceof Error ? error.message : String( error ) );
		} finally {
			setLoadingRemotePlugins( false );
		}
	}, [] );

	const reloadProjects = useCallback( async () => {
		setLoadingProjects( true );
		try {
			setProjects(
				await invokePressshipHandler< DevelopmentProject[] >( 'listDevelopmentProjects' )
			);
		} finally {
			setLoadingProjects( false );
		}
		await reloadRemotePlugins();
	}, [ reloadRemotePlugins ] );

	useEffect( () => {
		void reloadProjects();
	}, [ reloadProjects ] );

	useEffect( () => {
		if ( selectedProjectId && ! projects.some( ( project ) => project.id === selectedProjectId ) ) {
			selectProject( null );
		}
	}, [ projects, selectProject, selectedProjectId ] );

	useEffect( () => {
		if ( ! selectedRemotePluginSlug || loadingRemotePlugins ) {
			return;
		}

		const remotePlugin = remotePlugins.find(
			( plugin ) => plugin.slug === selectedRemotePluginSlug
		);
		if ( ! remotePlugin ) {
			selectRemotePlugin( null );
			return;
		}

		if ( remotePlugin.localProjectId ) {
			selectProject( remotePlugin.localProjectId );
		}
	}, [
		loadingRemotePlugins,
		remotePlugins,
		selectProject,
		selectRemotePlugin,
		selectedRemotePluginSlug,
	] );

	const addProject = useCallback(
		async ( projectPath: string ) => {
			const project = await invokePressshipHandler< DevelopmentProject >(
				'addDevelopmentProject',
				projectPath
			);
			setProjects(
				await invokePressshipHandler< DevelopmentProject[] >( 'listDevelopmentProjects' )
			);
			await reloadRemotePlugins();
			selectProject( project.id );
			return project;
		},
		[ reloadRemotePlugins, selectProject ]
	);

	const removeProject = useCallback(
		async ( projectId: string ) => {
			const updatedProjects = await invokePressshipHandler< DevelopmentProject[] >(
				'removeDevelopmentProject',
				projectId
			);
			setProjects( updatedProjects );
			await reloadRemotePlugins();
			if ( selectedProjectId === projectId ) {
				selectProject( null );
			}
		},
		[ reloadRemotePlugins, selectProject, selectedProjectId ]
	);

	const refreshProject = useCallback(
		async ( projectId: string ) => {
			const refreshedProject = await invokePressshipHandler< DevelopmentProject >(
				'refreshDevelopmentProject',
				projectId
			);
			setProjects( ( currentProjects ) =>
				currentProjects.map( ( project ) =>
					project.id === refreshedProject.id ? refreshedProject : project
				)
			);
			await reloadRemotePlugins();
			return refreshedProject;
		},
		[ reloadRemotePlugins ]
	);

	const cloneRemotePlugin = useCallback(
		async ( slug: string ) => {
			setCloningRemotePluginSlug( slug );
			try {
				const project = await invokePressshipHandler< DevelopmentProject >(
					'cloneRemoteDevelopmentPlugin',
					slug
				);
				setProjects(
					await invokePressshipHandler< DevelopmentProject[] >( 'listDevelopmentProjects' )
				);
				await reloadRemotePlugins();
				selectProject( project.id );
				return project;
			} finally {
				setCloningRemotePluginSlug( null );
			}
		},
		[ reloadRemotePlugins, selectProject ]
	);

	const getProjectVersionState = useCallback( async ( projectId: string ) => {
		return invokePressshipHandler< DevelopmentProjectVersionState >(
			'getDevelopmentProjectVersionState',
			projectId
		);
	}, [] );

	const bumpProjectVersion = useCallback(
		async ( projectId: string, bump: DevelopmentProjectVersionBump ) => {
			const result = await invokePressshipHandler< {
				project: DevelopmentProject;
				versionState: DevelopmentProjectVersionState;
			} >( 'bumpDevelopmentProjectVersion', projectId, bump );
			setProjects( ( currentProjects ) =>
				currentProjects.map( ( project ) =>
					project.id === result.project.id ? result.project : project
				)
			);
			await reloadRemotePlugins();
			return result.versionState;
		},
		[ reloadRemotePlugins ]
	);

	const startProjectPlayground = useCallback(
		async ( projectId: string, options: DevelopmentProjectPlaygroundOptions = {} ) => {
			setStartingPlaygroundProjectId( projectId );
			try {
				const result = await invokePressshipHandler< DevelopmentProjectPlaygroundResult >(
					'startDevelopmentProjectPlayground',
					projectId,
					options
				);
				setProjects( ( currentProjects ) =>
					currentProjects.map( ( project ) =>
						project.id === result.project.id ? result.project : project
					)
				);
				return result;
			} finally {
				setStartingPlaygroundProjectId( null );
			}
		},
		[]
	);

	const selectedProject = projects.find( ( project ) => project.id === selectedProjectId ) || null;
	const selectedRemotePlugin =
		remotePlugins.find( ( plugin ) => plugin.slug === selectedRemotePluginSlug ) || null;

	const context = useMemo(
		() => ( {
			projects,
			remotePlugins,
			loadingProjects,
			loadingRemotePlugins,
			isPluginDevelopmentEnabled: true,
			loadingPluginDevelopmentEnabled: false,
			selectedProject,
			selectedProjectId,
			selectedRemotePlugin,
			selectedRemotePluginSlug,
			remotePluginsError,
			remotePluginsUsername,
			cloningRemotePluginSlug,
			startingPlaygroundProjectId,
			selectProject,
			selectRemotePlugin,
			reloadProjects,
			reloadRemotePlugins,
			addProject,
			removeProject,
			refreshProject,
			cloneRemotePlugin,
			getProjectVersionState,
			bumpProjectVersion,
			startProjectPlayground,
		} ),
		[
			projects,
			remotePlugins,
			loadingProjects,
			loadingRemotePlugins,
			selectedProject,
			selectedProjectId,
			selectedRemotePlugin,
			selectedRemotePluginSlug,
			remotePluginsError,
			remotePluginsUsername,
			cloningRemotePluginSlug,
			startingPlaygroundProjectId,
			selectProject,
			selectRemotePlugin,
			reloadProjects,
			reloadRemotePlugins,
			addProject,
			removeProject,
			refreshProject,
			cloneRemotePlugin,
			getProjectVersionState,
			bumpProjectVersion,
			startProjectPlayground,
		]
	);

	return <Provider value={ context }>{ children }</Provider>;
}
