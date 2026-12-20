// Set VITE_MANAGEMENT_DATA_SOURCE=api when both management endpoints are ready.
// This switch never changes the authentication, contest or AI data sources.
export const isManagementDemo = import.meta.env?.VITE_MANAGEMENT_DATA_SOURCE !== "api";
