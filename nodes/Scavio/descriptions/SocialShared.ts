// Parameters of the social operations that the current version (/api/v2/) does not take. They stay so saved
// workflows load. One that changes which results come back makes the operation call the previous version
// (/api/v1/), which answers in its own format; a page size is loaded and not sent.
// After the previous version is switched off, remove PREVIOUS_VERSION and BY_ID parameters and the /api/v1/ URLs.
export const PREVIOUS_VERSION =
	'For workflows saved before 0.136.0. Setting it calls the previous version of the endpoint, with its old response format, until March 22, 2027.';
export const BY_ID =
	'For workflows saved before 0.136.0. Used only when Username is empty: calls the previous version of the endpoint, with its old response format, until March 22, 2027.';
export const NOT_USED =
	'Not sent. The page size is fixed, and the option stays so older workflows load.';
