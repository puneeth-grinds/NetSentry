// The only file that talks to the backend. See ../../README.md for the data shapes.
// To connect your API, replace the mock below with real requests and set IS_DEMO to false.
import { mockApi } from './mock';

export const IS_DEMO = true;

export const getSnapshot = () => mockApi.getSnapshot();
export const startScan = (options) => mockApi.startScan(options);
export const stopScan = () => mockApi.stopScan();
export const subscribeStatus = (listener) => mockApi.subscribe(listener);
