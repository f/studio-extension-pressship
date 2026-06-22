import { getIpcApi } from 'src/lib/get-ipc-api';
import { PRESSSHIP_EXTENSION_ID } from '../constants';

export function invokePressshipHandler< T >( handlerName: string, ...args: unknown[] ) {
	return getIpcApi().invokeStudioExtensionHandler(
		PRESSSHIP_EXTENSION_ID,
		handlerName,
		...args
	) as Promise< T >;
}
